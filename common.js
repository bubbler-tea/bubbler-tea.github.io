// Gemeinsame Logik: Supabase, Sprache, Login/Registrierung
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

export const configured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const sb = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

export const t = (de, en) => `<span lang="de">${de}</span><span lang="en">${en}</span>`;
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const lang = () => document.documentElement.dataset.lang;

export const PERMS = [
  { id: "comps_view",   de: "Comps ansehen",   en: "View comps" },
  { id: "comps_upload", de: "Comps hochladen", en: "Upload comps" },
  { id: "chat_gegner",  de: "Chat Gegner",     en: "Opponents chat" },
  { id: "chat_team",    de: "Chat Team",       en: "Team chat" },
  { id: "chat_support", de: "Chat Support",    en: "Support chat" },
];

// Alle Rollen als { id: {name_de, name_en, ...rechte} }
export let ROLES = {};
export const roleName = (id) => ROLES[id] ? t(esc(ROLES[id].name_de), esc(ROLES[id].name_en)) : esc(id || "?");

export function effectiveRole(p) {
  return p.temp_role && p.temp_until && new Date(p.temp_until) > new Date() ? p.temp_role : p.role;
}

// ---------- Sprache ----------
function setLang(l) {
  document.documentElement.dataset.lang = l;
  document.documentElement.lang = l;
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.set === l));
  try { localStorage.setItem("bt-lang", l); } catch (e) {}
}
document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.set)));
let saved = null;
try { saved = localStorage.getItem("bt-lang"); } catch (e) {}
setLang(saved || ((navigator.language || "de").toLowerCase().startsWith("de") ? "de" : "en"));

// ---------- Meldungen ----------
export function msg(el, type, html) {
  el.className = "msg " + type;
  el.innerHTML = html;
  el.hidden = false;
}

const ERRORS = [
  [/invalid login credentials/i, "E-Mail oder Passwort falsch.", "Wrong email or password."],
  [/already registered|already exists/i, "Diese E-Mail ist schon registriert. Bitte anmelden.", "This email is already registered. Please log in."],
  [/password should be at least/i, "Das Passwort muss mindestens 6 Zeichen haben.", "Password must be at least 6 characters."],
  [/email not confirmed/i, "Bitte bestätige zuerst deine E-Mail (Link im Postfach).", "Please confirm your email first (check your inbox)."],
  [/rate limit/i, "Zu viele Versuche. Bitte kurz warten.", "Too many attempts. Please wait a moment."],
];
export function errText(e) {
  const m = String(e?.message || e);
  for (const [re, de, en] of ERRORS) if (re.test(m)) return t(de, en);
  return t("Fehler: ", "Error: ") + esc(m);
}

// ---------- Profil ----------
export async function currentProfile() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return null;
  const [{ data, error }, { data: roles, error: rErr }] = await Promise.all([
    sb.from("profiles").select("*").eq("id", session.user.id).maybeSingle(),
    sb.from("roles").select("*").order("sort"),
  ]);
  if (error) throw error;
  if (rErr) throw rErr;
  ROLES = Object.fromEntries(roles.map((r) => [r.id, r]));
  const p = data || { id: session.user.id, email: session.user.email, display_name: session.user.email, role: "visitor", is_admin: false };
  p.eff = effectiveRole(p);
  p.can_manage = Boolean(p.is_admin || p.can_assign);
  const r = ROLES[p.eff] || {};
  p.perms = Object.fromEntries(PERMS.map((x) => [x.id, Boolean(p.is_admin || r[x.id])]));
  if (p.perms.comps_upload) p.perms.comps_view = true;
  return p;
}

export function renderUserbar(el, profile) {
  const temp = profile.eff !== profile.role;
  const until = temp ? new Date(profile.temp_until).toLocaleTimeString(lang() === "de" ? "de-DE" : "en-GB", { hour: "2-digit", minute: "2-digit" }) : "";
  el.innerHTML = `
    <span>${esc(profile.display_name)}</span>
    <span class="role-pill" ${temp ? `title="bis/until ${until}"` : ""}>${temp ? "⏱ " : ""}${roleName(profile.eff)}${profile.is_admin ? " · Admin" : ""}</span>
    <button class="btn ghost small" type="button" id="logout">${t("Abmelden", "Log out")}</button>`;
  el.hidden = false;
  el.querySelector("#logout").addEventListener("click", async () => {
    await sb.auth.signOut();
    location.reload();
  });
}

// ---------- Login / Registrierung ----------
export function renderAuth(container) {
  container.innerHTML = `
    <div class="card center-card">
      <h2 id="auth-title">${t("Anmelden", "Log in")}</h2>
      <form id="auth-form">
        <div id="name-wrap" hidden>
          <label for="a-name">${t("IGN (Name im Spiel)", "IGN (in-game name)")}</label>
          <input id="a-name" maxlength="30" autocomplete="nickname">
        </div>
        <label for="a-email">${t("E-Mail", "Email")}</label>
        <input id="a-email" type="email" required autocomplete="email">
        <label for="a-pass">${t("Passwort", "Password")}</label>
        <input id="a-pass" type="password" required minlength="6" autocomplete="current-password">
        <div class="row mt"><button class="btn" id="a-submit" type="submit">${t("Anmelden", "Log in")}</button></div>
      </form>
      <div id="a-msg" hidden></div>
      <p class="switch" id="a-switch"></p>
    </div>`;

  let mode = "login";
  const $ = (id) => container.querySelector("#" + id);
  const update = () => {
    const reg = mode === "register";
    $("name-wrap").hidden = !reg;
    $("a-name").required = reg;
    $("a-pass").autocomplete = reg ? "new-password" : "current-password";
    $("auth-title").innerHTML = reg ? t("Registrieren", "Sign up") : t("Anmelden", "Log in");
    $("a-submit").innerHTML = reg ? t("Konto erstellen", "Create account") : t("Anmelden", "Log in");
    $("a-switch").innerHTML = reg
      ? `${t("Schon ein Konto?", "Already have an account?")} <a id="a-toggle">${t("Anmelden", "Log in")}</a>`
      : `${t("Noch kein Konto?", "No account yet?")} <a id="a-toggle">${t("Registrieren", "Sign up")}</a>`;
    $("a-toggle").addEventListener("click", () => { mode = reg ? "login" : "register"; $("a-msg").hidden = true; update(); });
  };
  update();

  $("auth-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const email = $("a-email").value.trim();
    const password = $("a-pass").value;
    $("a-submit").disabled = true;
    try {
      if (mode === "register") {
        const name = $("a-name").value.trim();
        const { data, error } = await sb.auth.signUp({
          email, password,
          options: { data: { name }, emailRedirectTo: location.href.split("#")[0] },
        });
        if (error) throw error;
        if (!data.session) {
          msg($("a-msg"), "ok", t("Fast geschafft! Bestätige deine E-Mail über den Link im Postfach und melde dich dann an.",
                                  "Almost done! Confirm your email via the link in your inbox, then log in."));
          mode = "login"; update();
          return;
        }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      location.reload();
    } catch (e) {
      msg($("a-msg"), "err", errText(e));
    } finally {
      $("a-submit").disabled = false;
    }
  });
}

export function renderNotConfigured(container) {
  container.innerHTML = `
    <div class="card center-card">
      <h2>${t("Noch nicht eingerichtet", "Not set up yet")}</h2>
      <p>${t("Die Datenbank ist noch nicht verbunden. Trage die Supabase-Daten in <code>config.js</code> ein (siehe ANLEITUNG.md).",
             "The database is not connected yet. Add the Supabase details to <code>config.js</code> (see ANLEITUNG.md).")}</p>
    </div>`;
}

export function renderNoAccess(container, profile) {
  const n = esc(profile.display_name);
  container.innerHTML = `
    <div class="card center-card" style="text-align:center">
      <div style="font-size:3rem">🧋🔒</div>
      <h2>${t("Nur fürs Team", "Team only")}</h2>
      <p>${t(`Hi ${n}! Du bist als <b>${esc(ROLES[profile.eff]?.name_de || profile.eff)}</b> dabei. Diesen Bereich sieht nur das Team. Im Chat kannst du trotzdem mitmachen.`,
             `Hi ${n}! You're here as <b>${esc(ROLES[profile.eff]?.name_en || profile.eff)}</b>. Only the team can see this area, but you can still join the chat.`)}</p>
      <div class="row" style="justify-content:center">
        <a class="btn" href="chat.html">💬 Chat</a>
      </div>
    </div>`;
}

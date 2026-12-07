// Gemeinsame Logik: Supabase, Sprache, Login/Registrierung
// Texte kommen aus i18n.js (muss vor diesem Modul geladen sein).
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

export const configured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const sb = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const I = window.I18N;
export const t = I.th;      // HTML-sicherer Text: t("schluessel", { variablen })
export const tr = I.tr;     // einfacher Text (confirm, placeholder, title)
export const esc = I.esc;
export const locale = I.locale;

export const PERMS = ["comps_view", "comps_upload", "chat_gegner", "chat_team", "chat_support"];

// Alle Rollen als { id: {name_de, name_en, ...rechte} }
export let ROLES = {};
export const roleText = (id) => (I.has("role." + id) ? tr("role." + id) : (ROLES[id] && (I.lang === "de" ? ROLES[id].name_de : ROLES[id].name_en)) || id || "?");
export const roleName = (id) => esc(roleText(id));

export function effectiveRole(p) {
  return p.temp_role && p.temp_until && new Date(p.temp_until) > new Date() ? p.temp_role : p.role;
}

// ---------- Meldungen ----------
export function msg(el, type, html) {
  el.className = "msg " + type;
  el.innerHTML = html;
  el.hidden = false;
}

const ERRORS = [
  [/invalid login credentials/i, "err.credentials"],
  [/already registered|already exists/i, "err.registered"],
  [/password should be at least/i, "err.pwshort"],
  [/email not confirmed/i, "err.notconfirmed"],
  [/rate limit/i, "err.rate"],
];
export function errText(e) {
  const m = String(e?.message || e);
  for (const [re, key] of ERRORS) if (re.test(m)) return t(key);
  return t("err.prefix") + esc(m);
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
  p.perms = Object.fromEntries(PERMS.map((x) => [x, Boolean(p.is_admin || r[x])]));
  if (p.perms.comps_upload) p.perms.comps_view = true;
  return p;
}

export function renderUserbar(el, profile) {
  const temp = profile.eff !== profile.role;
  const until = temp ? new Date(profile.temp_until).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }) : "";
  el.innerHTML = `
    <span>${esc(profile.display_name)}</span>
    <span class="role-pill" ${temp ? `title="${esc(tr("until", { time: until }))}"` : ""}>${temp ? "⏱ " : ""}${roleName(profile.eff)}${profile.is_admin ? " · Admin" : ""}</span>
    <button class="btn ghost small" type="button" id="logout">${t("auth.logout")}</button>`;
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
      <h2 id="auth-title"></h2>
      <form id="auth-form">
        <div id="name-wrap" hidden>
          <label for="a-name">${t("auth.ign")}</label>
          <input id="a-name" maxlength="30" autocomplete="nickname">
        </div>
        <label for="a-email">${t("auth.email")}</label>
        <input id="a-email" type="email" required autocomplete="email">
        <label for="a-pass">${t("auth.password")}</label>
        <input id="a-pass" type="password" required minlength="6" autocomplete="current-password">
        <div class="row mt"><button class="btn" id="a-submit" type="submit"></button></div>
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
    $("auth-title").innerHTML = reg ? t("auth.signup") : t("auth.login");
    $("a-submit").innerHTML = reg ? t("auth.create") : t("auth.login");
    $("a-switch").innerHTML = reg
      ? `${t("auth.haveAccount")} <a id="a-toggle">${t("auth.login")}</a>`
      : `${t("auth.noAccount")} <a id="a-toggle">${t("auth.signup")}</a>`;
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
          msg($("a-msg"), "ok", t("auth.confirmMail"));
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
      <h2>${t("nc.title")}</h2>
      <p>${t("nc.body")}</p>
    </div>`;
}

export function renderNoAccess(container, profile) {
  container.innerHTML = `
    <div class="card center-card" style="text-align:center">
      <div style="font-size:3rem">🧋🔒</div>
      <h2>${t("na.title")}</h2>
      <p>${t("na.body", { name: profile.display_name, role: roleText(profile.eff) })}</p>
      <div class="row" style="justify-content:center">
        <a class="btn" href="chat.html">💬 ${t("nav.chat")}</a>
      </div>
    </div>`;
}

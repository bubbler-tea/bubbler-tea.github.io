# Bubbler Tea Webseite: Anleitung

## Dateien

| Datei | Was sie ist |
|---|---|
| `index.html` | Öffentliche Startseite. Inhalte (Spieler, Erfolge, Termine) stehen unten im `<script>`-Teil und sind leicht änderbar. |
| `comps.html` | Comps-Seite: Bilder ansehen und hochladen, nur mit Login und Rechten. |
| `admin.html` | Rechte vergeben (nur für Admins). |
| `chat.html` | Chat mit den Kanälen Gegner, Team und Support (live). |
| `i18n.js` | Alle festen Texte in 6 Sprachen (Deutsch, English, Suomi, Italiano, Español, 日本語). |
| `config.js` | Supabase-Adresse und öffentlicher Schlüssel. |
| `supabase-setup.sql` | Datenbank, Rechte und Bildspeicher. Einmal in Supabase ausführen. |

## Supabase einrichten (einmalig, ca. 10 Minuten)

1. Auf https://supabase.com ein kostenloses Konto anlegen und **New project** erstellen
   (Name z. B. `bubbler-tea`, Region **Frankfurt / eu-central-1**).
2. Links **SQL Editor** → **New query** → den ganzen Inhalt von `supabase-setup.sql` einfügen → **Run**.
3. Links **Authentication** → **Sign In / Providers** → **Email**:
   - **Confirm email** ausschalten (empfohlen; Supabase verschickt kostenlos nur sehr wenige Mails pro Stunde.
     Ohne Freischaltung durch einen Admin sieht ein neues Konto sowieso nichts.)
4. **Authentication** → **URL Configuration**:
   - Site URL: `https://b0rke.github.io/bubbler-tea/`
5. **Project Settings** → **API** (bzw. **Data API** und **API Keys**):
   Project URL und den **anon / publishable** Key kopieren und in `config.js` eintragen.
   Den **service_role / secret** Key niemals in die Webseite schreiben!
6. Auf der Webseite unter **Comps** registrieren.
7. Zurück im SQL Editor, dich selbst zum Admin machen:
   ```sql
   update public.profiles set is_admin = true, role = 'manager' where email = 'DEINE@EMAIL.de';
   ```
8. Fertig. Ab jetzt vergibst du Rechte auf der Seite **Rechte** (`admin.html`).

## Rollen und Rechte

Wer sich registriert (IGN, E-Mail, Passwort), ist sofort angemeldet und erst **Besucher**.
Auf der Seite **Rechte** siehst du alle IGNs und ordnest die Leute einer Rolle zu:

| Rolle | Comps ansehen | Comps hochladen | Chat Gegner | Chat Team | Chat Support |
|---|---|---|---|---|---|
| Team, Sub, Coach, Manager | ✓ | ✓ | ✓ | ✓ | ✓ |
| Ex-Manager | ✓ | – | ✓ | ✓ | ✓ |
| Scrim-Partner | – | – | ✓ | – | ✓ |
| Besucher | – | – | – | – | ✓ |

Das sind die Startwerte. Die Häkchen kannst du unten auf der Seite **Rechte** jederzeit ändern.

- **Temporär**: Jemand bekommt für 1, 3, 6, 12 oder 24 Stunden eine andere Rolle (höchstens 24 h).
  Danach gilt automatisch wieder die normale Rolle.
- **Admin** ist ein Häkchen zusätzlich zur Rolle: Admins dürfen alles und Rechte vergeben.
  Die eigenen Admin-Rechte kann man sich nicht selbst nehmen.
- **Rechte vergeben** ist ein kleineres Häkchen: Diese Leute dürfen Rollen und 24-h-Rollen verteilen,
  aber keine Admins ändern, niemanden zum Admin machen, sich selbst keine Rolle geben,
  die Rechte-Tabelle nicht ändern und keine E-Mail-Adressen sehen.
- Im Chat kann jeder seine eigenen Nachrichten löschen, Admins alle.

Die Rechte werden in der Datenbank geprüft (Row Level Security), nicht nur auf der Webseite.
Die Bilder liegen in einem privaten Speicher und sind ohne Login nicht abrufbar.

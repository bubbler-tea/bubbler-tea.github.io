/* =====================================================================
   Übersetzungen für alle Seiten.
   Reihenfolge in jeder Zeile: Deutsch, English, Suomi, Italiano, Español, 日本語
   Fehlt eine Übersetzung, wird Englisch angezeigt.
   ===================================================================== */
(function () {
  const ORDER = ["de", "en", "fi", "it", "es", "ja"];
  const LANGS = {
    de: { name: "Deutsch",  locale: "de-DE" },
    en: { name: "English",  locale: "en-GB" },
    fi: { name: "Suomi",    locale: "fi-FI" },
    it: { name: "Italiano", locale: "it-IT" },
    es: { name: "Español",  locale: "es-ES" },
    ja: { name: "日本語",    locale: "ja-JP" },
  };

  const D = {
    // ---------- Menü ----------
    "nav.about":    ["Über uns", "About", "Meistä", "Chi siamo", "Sobre nosotros", "私たちについて"],
    "nav.team":     ["Team", "Team", "Tiimi", "Team", "Equipo", "チーム"],
    "nav.results":  ["Erfolge", "Results", "Tulokset", "Risultati", "Resultados", "戦績"],
    "nav.schedule": ["Termine", "Schedule", "Aikataulu", "Calendario", "Calendario", "スケジュール"],
    "nav.contact":  ["Kontakt", "Contact", "Yhteystiedot", "Contatti", "Contacto", "お問い合わせ"],
    "nav.home":     ["Startseite", "Home", "Etusivu", "Home", "Inicio", "ホーム"],
    "nav.chat":     ["Chat", "Chat", "Chat", "Chat", "Chat", "チャット"],
    "nav.perms":    ["Rechte", "Permissions", "Oikeudet", "Permessi", "Permisos", "権限"],
    "nav.language": ["Sprache", "Language", "Kieli", "Lingua", "Idioma", "言語"],

    // ---------- Startseite ----------
    "hero.tagline": [
      "Süß im Becher, gefährlich auf der Karte. Wir sind ein Splatoon-Team, das mit Tinte und Tapioka gewinnt.",
      "Sweet in the cup, dangerous on the map. We're a Splatoon team winning with ink and tapioca.",
      "Makea mukissa, vaarallinen kartalla. Olemme Splatoon-tiimi, joka voittaa musteella ja tapiokalla.",
      "Dolci nel bicchiere, pericolosi sulla mappa. Siamo un team di Splatoon che vince con inchiostro e tapioca.",
      "Dulces en el vaso, peligrosos en el mapa. Somos un equipo de Splatoon que gana con tinta y tapioca.",
      "カップの中は甘く、ステージでは危険。インクとタピオカで勝つスプラトゥーンチームです。"],
    "hero.meet":  ["Lerne das Team kennen", "Meet the team", "Tutustu tiimiin", "Conosci il team", "Conoce al equipo", "チームを見る"],
    "hero.scrim": ["Scrim anfragen", "Request a scrim", "Pyydä scrimiä", "Richiedi uno scrim", "Pide un scrim", "スクリムを申し込む"],
    "about.title": ["Über uns", "About us", "Meistä", "Chi siamo", "Sobre nosotros", "私たちについて"],
    "about.lead": [
      "Bubbler Tea ist ein internationales Splatoon-Team aus ganz Europa. Wir spielen Turniere, Scrims und vor allem zusammen, mit viel Spaß und noch mehr Tinte.",
      "Bubbler Tea is an international Splatoon team from all over Europe. We play tournaments, scrims and, above all, together, with lots of fun and even more ink.",
      "Bubbler Tea on kansainvälinen Splatoon-tiimi eri puolilta Eurooppaa. Pelaamme turnauksia, scrimejä ja ennen kaikkea yhdessä – paljon hauskaa ja vielä enemmän mustetta.",
      "Bubbler Tea è un team internazionale di Splatoon da tutta Europa. Giochiamo tornei, scrim e soprattutto insieme, con tanto divertimento e ancora più inchiostro.",
      "Bubbler Tea es un equipo internacional de Splatoon de toda Europa. Jugamos torneos, scrims y, sobre todo, juntos, con mucha diversión y aún más tinta.",
      "Bubbler Teaはヨーロッパ各地から集まった国際的なスプラトゥーンチームです。大会やスクリムに参加しながら、何よりみんなで楽しくインクを塗っています。"],
    "about.founded":     ["gegründet", "founded", "perustettu", "fondato", "fundado", "結成"],
    "about.players":     ["Spieler im Kader", "players on the roster", "pelaajaa kokoonpanossa", "giocatori in squadra", "jugadores en la plantilla", "人のメンバー"],
    "about.tournaments": ["Turniere gespielt", "tournaments played", "pelattua turnausta", "tornei giocati", "torneos jugados", "大会に出場"],
    "about.countries":   ["Länder, ein Team", "countries, one team", "maata, yksi tiimi", "paesi, un solo team", "países, un equipo", "か国、ひとつのチーム"],
    "team.lead":    ["Fünf Perlen, ein Becher.", "Five pearls, one cup.", "Viisi helmeä, yksi muki.", "Cinque perle, un solo bicchiere.", "Cinco perlas, un vaso.", "5つのタピオカ、ひとつのカップ。"],
    "team.others":  ["Others", "Others", "Muut", "Altri", "Otros", "その他"],
    "team.weapons": ["Waffen", "Weapons", "Aseet", "Armi", "Armas", "ブキ"],
    "results.title": ["Turniere & Erfolge", "Tournaments & results", "Turnaukset & tulokset", "Tornei & risultati", "Torneos y resultados", "大会と戦績"],
    "results.lead":  ["Unsere bisherigen Platzierungen.", "Our placements so far.", "Tähänastiset sijoituksemme.", "I nostri piazzamenti finora.", "Nuestras posiciones hasta ahora.", "これまでの成績です。"],
    "results.place": ["{n}. Platz", "Place {n}", "{n}. sija", "{n}° posto", "{n}.º puesto", "{n}位"],
    "results.teams": ["Teams", "teams", "joukkuetta", "team", "equipos", "チーム"],
    "results.all":   ["Alle Ergebnisse auf sendou.ink", "All results on sendou.ink", "Kaikki tulokset sendou.inkissä", "Tutti i risultati su sendou.ink", "Todos los resultados en sendou.ink", "sendou.inkで全成績を見る"],
    "results.badge": ["Season 9 SBA Valedictorians", "Season 9 SBA Valedictorians", "Season 9 SBA Valedictorians", "Season 9 SBA Valedictorians", "Season 9 SBA Valedictorians", "Season 9 SBA Valedictorians"],
    "sched.title": ["Termine", "Schedule", "Aikataulu", "Calendario", "Calendario", "スケジュール"],
    "sched.lead": [
      "Wann ihr uns spielen seht. Alle Zeiten in mitteleuropäischer Zeit (MEZ/MESZ).",
      "When you can catch us playing. All times in Central European Time (CET/CEST).",
      "Milloin näet meidät pelaamassa. Kaikki ajat Keski-Euroopan aikaa (CET/CEST).",
      "Quando puoi vederci giocare. Tutti gli orari sono in ora dell'Europa centrale (CET/CEST).",
      "Cuándo puedes vernos jugar. Todas las horas son de Europa Central (CET/CEST).",
      "試合の予定です。時間はすべて中央ヨーロッパ時間（CET/CEST）です。"],
    "sched.upcoming": ["Kommende Matches", "Upcoming matches", "Tulevat ottelut", "Prossime partite", "Próximos partidos", "今後の試合"],
    "sched.weekly":   ["Feste Trainings", "Weekly practice", "Viikoittaiset harjoitukset", "Allenamenti settimanali", "Entrenamientos semanales", "定期練習"],
    "train.practice": ["Team-Training", "Team practice", "Tiimiharjoitus", "Allenamento di squadra", "Entrenamiento de equipo", "チーム練習"],
    "train.scrims":   ["Scrims", "Scrims", "Scrimit", "Scrim", "Scrims", "スクリム"],
    "train.vod":      ["VOD-Analyse", "VOD review", "VOD-analyysi", "Analisi VOD", "Análisis de VOD", "録画の振り返り"],
    "contact.title": ["Kontakt & Join us", "Contact & join us", "Ota yhteyttä & liity", "Contatti & unisciti", "Contacto y únete", "お問い合わせ・メンバー募集"],
    "contact.lead": [
      "Lust auf einen Scrim oder willst du mitspielen? Schreib uns auf Discord!",
      "Up for a scrim or want to join? Hit us up on Discord!",
      "Haluatko scrimin tai liittyä mukaan? Laita viestiä Discordissa!",
      "Vuoi fare uno scrim o unirti a noi? Scrivici su Discord!",
      "¿Te apetece un scrim o quieres unirte? ¡Escríbenos en Discord!",
      "スクリムや加入に興味がある方は、Discordで気軽に声をかけてください！"],
    "contact.looking": ["Wir suchen gerade:", "Currently looking for:", "Etsimme nyt:", "Al momento cerchiamo:", "Ahora buscamos:", "現在募集中："],
    "recruit.scrim":    ["Scrim-Partner", "Scrim partners", "Scrim-kumppaneita", "Avversari per scrim", "Rivales para scrims", "スクリム相手"],
    "recruit.backline": ["Backline-Spieler", "Backline player", "Takalinjan pelaaja", "Giocatore backline", "Jugador de backline", "後衛プレイヤー"],
    "recruit.subs":     ["Ersatzspieler", "Substitutes", "Varapelaajia", "Riserve", "Suplentes", "控えメンバー"],
    "footer.fan": [
      "Fan-Team. Nicht mit Nintendo verbunden. Splatoon ist eine Marke von Nintendo.",
      "Fan team. Not affiliated with Nintendo. Splatoon is a trademark of Nintendo.",
      "Fanitiimi. Ei yhteydessä Nintendoon. Splatoon on Nintendon tavaramerkki.",
      "Team di fan. Non affiliato a Nintendo. Splatoon è un marchio di Nintendo.",
      "Equipo de fans. Sin relación con Nintendo. Splatoon es una marca de Nintendo.",
      "ファンチームです。任天堂とは関係ありません。スプラトゥーンは任天堂の商標です。"],

    // ---------- Login ----------
    "auth.login":       ["Anmelden", "Log in", "Kirjaudu sisään", "Accedi", "Iniciar sesión", "ログイン"],
    "auth.signup":      ["Registrieren", "Sign up", "Rekisteröidy", "Registrati", "Registrarse", "新規登録"],
    "auth.ign":         ["IGN (Name im Spiel)", "IGN (in-game name)", "IGN (pelinimi)", "IGN (nome in gioco)", "IGN (nombre en el juego)", "IGN（ゲーム内の名前）"],
    "auth.email":       ["E-Mail", "Email", "Sähköposti", "Email", "Correo electrónico", "メールアドレス"],
    "auth.password":    ["Passwort", "Password", "Salasana", "Password", "Contraseña", "パスワード"],
    "auth.create":      ["Konto erstellen", "Create account", "Luo tili", "Crea account", "Crear cuenta", "アカウント作成"],
    "auth.haveAccount": ["Schon ein Konto?", "Already have an account?", "Onko sinulla jo tili?", "Hai già un account?", "¿Ya tienes cuenta?", "アカウントをお持ちの方は"],
    "auth.noAccount":   ["Noch kein Konto?", "No account yet?", "Eikö sinulla ole tiliä?", "Non hai un account?", "¿Aún no tienes cuenta?", "アカウントをお持ちでない方は"],
    "auth.logout":      ["Abmelden", "Log out", "Kirjaudu ulos", "Esci", "Cerrar sesión", "ログアウト"],
    "auth.confirmMail": [
      "Fast geschafft! Bestätige deine E-Mail über den Link im Postfach und melde dich dann an.",
      "Almost done! Confirm your email via the link in your inbox, then log in.",
      "Melkein valmista! Vahvista sähköpostisi postilaatikon linkistä ja kirjaudu sitten sisään.",
      "Quasi fatto! Conferma la tua email con il link nella casella di posta, poi accedi.",
      "¡Casi listo! Confirma tu correo con el enlace de tu bandeja de entrada y luego inicia sesión.",
      "もう少しです！受信トレイのリンクでメールアドレスを確認してから、ログインしてください。"],
    "err.credentials":  ["E-Mail oder Passwort falsch.", "Wrong email or password.", "Väärä sähköposti tai salasana.", "Email o password errata.", "Correo o contraseña incorrectos.", "メールアドレスまたはパスワードが違います。"],
    "err.registered":   ["Diese E-Mail ist schon registriert. Bitte anmelden.", "This email is already registered. Please log in.", "Tämä sähköposti on jo rekisteröity. Kirjaudu sisään.", "Questa email è già registrata. Accedi.", "Este correo ya está registrado. Inicia sesión.", "このメールアドレスは登録済みです。ログインしてください。"],
    "err.pwshort":      ["Das Passwort muss mindestens 6 Zeichen haben.", "Password must be at least 6 characters.", "Salasanan on oltava vähintään 6 merkkiä.", "La password deve avere almeno 6 caratteri.", "La contraseña debe tener al menos 6 caracteres.", "パスワードは6文字以上にしてください。"],
    "err.notconfirmed": ["Bitte bestätige zuerst deine E-Mail (Link im Postfach).", "Please confirm your email first (check your inbox).", "Vahvista ensin sähköpostisi (katso postilaatikko).", "Conferma prima la tua email (controlla la posta).", "Confirma primero tu correo (revisa tu bandeja de entrada).", "先にメールアドレスを確認してください（受信トレイを確認）。"],
    "err.rate":         ["Zu viele Versuche. Bitte kurz warten.", "Too many attempts. Please wait a moment.", "Liian monta yritystä. Odota hetki.", "Troppi tentativi. Attendi un momento.", "Demasiados intentos. Espera un momento.", "試行回数が多すぎます。少し待ってください。"],
    "err.prefix":       ["Fehler: ", "Error: ", "Virhe: ", "Errore: ", "Error: ", "エラー："],
    "nc.title": ["Noch nicht eingerichtet", "Not set up yet", "Ei vielä käytössä", "Non ancora configurato", "Aún no configurado", "まだ設定されていません"],
    "nc.body":  ["Die Datenbank ist noch nicht verbunden.", "The database is not connected yet.", "Tietokantaa ei ole vielä yhdistetty.", "Il database non è ancora collegato.", "La base de datos aún no está conectada.", "データベースがまだ接続されていません。"],
    "na.title": ["Nur fürs Team", "Team only", "Vain tiimille", "Solo per il team", "Solo para el equipo", "チーム専用"],
    "na.body": [
      "Hi {name}! Du bist als {role} dabei. Diesen Bereich sieht nur das Team. Im Chat kannst du trotzdem mitmachen.",
      "Hi {name}! You're here as {role}. Only the team can see this area, but you can still join the chat.",
      "Hei {name}! Roolisi on {role}. Vain tiimi näkee tämän osion, mutta voit silti osallistua chattiin.",
      "Ciao {name}! Sei qui come {role}. Solo il team può vedere quest'area, ma puoi comunque partecipare alla chat.",
      "¡Hola, {name}! Estás aquí como {role}. Solo el equipo puede ver esta sección, pero puedes unirte al chat.",
      "こんにちは、{name}さん！あなたのロールは「{role}」です。このページはチーム専用ですが、チャットには参加できます。"],
    "loading": ["Lade…", "Loading…", "Ladataan…", "Caricamento…", "Cargando…", "読み込み中…"],
    "until":   ["bis {time}", "until {time}", "{time} asti", "fino alle {time}", "hasta las {time}", "{time}まで"],
    "delete":  ["Löschen", "Delete", "Poista", "Elimina", "Eliminar", "削除"],

    // ---------- Comps ----------
    "comps.lead": [
      "Unsere Team-Aufstellungen, Strategien und Screenshots. Nur für freigeschaltete Mitglieder.",
      "Our team compositions, strategies and screenshots. Approved members only.",
      "Tiimin kokoonpanot, strategiat ja kuvakaappaukset. Vain hyväksytyille jäsenille.",
      "Le nostre composizioni, strategie e screenshot. Solo per membri approvati.",
      "Nuestras composiciones, estrategias y capturas. Solo para miembros autorizados.",
      "チーム編成、作戦、スクリーンショット。許可されたメンバー専用です。"],
    "comps.new":    ["Neue Comp hochladen", "Upload a new comp", "Lataa uusi comp", "Carica una nuova comp", "Subir una nueva comp", "新しい編成をアップロード"],
    "comps.images": ["Bilder", "Images", "Kuvat", "Immagini", "Imágenes", "画像"],
    "comps.drop": [
      "Bilder hierher ziehen oder klicken (PNG, JPG, WEBP, GIF, max. 10 MB)",
      "Drop images here or click (PNG, JPG, WEBP, GIF, max 10 MB)",
      "Vedä kuvat tähän tai klikkaa (PNG, JPG, WEBP, GIF, enint. 10 Mt)",
      "Trascina qui le immagini o clicca (PNG, JPG, WEBP, GIF, max 10 MB)",
      "Arrastra imágenes aquí o haz clic (PNG, JPG, WEBP, GIF, máx. 10 MB)",
      "ここに画像をドロップ、またはクリック（PNG・JPG・WEBP・GIF、最大10MB）"],
    "comps.title":     ["Titel", "Title", "Otsikko", "Titolo", "Título", "タイトル"],
    "comps.mode":      ["Modus", "Mode", "Pelimuoto", "Modalità", "Modo", "ルール"],
    "comps.notes":     ["Notizen (optional)", "Notes (optional)", "Muistiinpanot (valinnainen)", "Note (facoltative)", "Notas (opcional)", "メモ（任意）"],
    "comps.uploadBtn": ["Hochladen", "Upload", "Lataa", "Carica", "Subir", "アップロード"],
    "comps.choose":    ["Bitte mindestens ein Bild auswählen.", "Please choose at least one image.", "Valitse vähintään yksi kuva.", "Scegli almeno un'immagine.", "Elige al menos una imagen.", "画像を1枚以上選んでください。"],
    "comps.tooBig":    ["{name} ist größer als 10 MB.", "{name} is larger than 10 MB.", "{name} on yli 10 Mt.", "{name} supera i 10 MB.", "{name} supera los 10 MB.", "{name} は10MBを超えています。"],
    "comps.uploading": ["Lade hoch… {i} von {n}", "Uploading… {i} of {n}", "Ladataan… {i}/{n}", "Caricamento… {i} di {n}", "Subiendo… {i} de {n}", "アップロード中… {i}/{n}"],
    "comps.done":      ["Hochgeladen! 🧋", "Uploaded! 🧋", "Ladattu! 🧋", "Caricato! 🧋", "¡Subido! 🧋", "アップロード完了！🧋"],
    "comps.empty":     ["Noch keine Comps hier.", "No comps here yet.", "Täällä ei ole vielä compeja.", "Ancora nessuna comp.", "Aún no hay comps.", "まだ編成がありません。"],
    "comps.all":       ["Alle", "All", "Kaikki", "Tutte", "Todas", "すべて"],
    "comps.confirmDel": ["„{title}“ wirklich löschen?", "Really delete \"{title}\"?", "Poistetaanko \"{title}\"?", "Eliminare davvero \"{title}\"?", "¿Eliminar \"{title}\"?", "「{title}」を削除しますか？"],
    "mode.turf":  ["Revierkampf", "Turf War", "Turf War", "Mischie mollusche", "Combate territorial", "ナワバリバトル"],
    "mode.zones": ["Herrschaft", "Splat Zones", "Splat Zones", "Zona splat", "Pintazonas", "ガチエリア"],
    "mode.tower": ["Turmkommando", "Tower Control", "Tower Control", "Torre mobile", "Torre", "ガチヤグラ"],
    "mode.rain":  ["Operation Goldfisch", "Rainmaker", "Rainmaker", "Bazookarp", "Pez dorado", "ガチホコバトル"],
    "mode.clams": ["Muschelchaos", "Clam Blitz", "Clam Blitz", "Vongol gol", "Asalto almeja", "ガチアサリ"],
    "mode.other": ["Sonstiges", "Other", "Muu", "Altro", "Otro", "その他"],

    // ---------- Chat ----------
    "chat.gegner":      ["Gegner", "Opponents", "Vastustajat", "Avversari", "Rivales", "対戦相手"],
    "chat.gegnerDesc":  ["Mit gegnerischen Teams reden", "Talk to opposing teams", "Juttele vastustajatiimien kanssa", "Parla con i team avversari", "Habla con equipos rivales", "対戦チームと話す"],
    "chat.team":        ["Team", "Team", "Tiimi", "Team", "Equipo", "チーム"],
    "chat.teamDesc":    ["Nur für Bubbler Tea", "Bubbler Tea only", "Vain Bubbler Tealle", "Solo per Bubbler Tea", "Solo para Bubbler Tea", "Bubbler Tea専用"],
    "chat.support":     ["Support", "Support", "Tuki", "Supporto", "Soporte", "サポート"],
    "chat.supportDesc": ["Fragen, Hilfe, Freischaltung", "Questions, help, access", "Kysymykset, apu, käyttöoikeudet", "Domande, aiuto, accesso", "Preguntas, ayuda, acceso", "質問・ヘルプ・権限"],
    "chat.placeholder": ["Nachricht schreiben… (Enter = senden)", "Write a message… (Enter = send)", "Kirjoita viesti… (Enter = lähetä)", "Scrivi un messaggio… (Invio = invia)", "Escribe un mensaje… (Intro = enviar)", "メッセージを入力…（Enterで送信）"],
    "chat.empty":       ["Noch keine Nachrichten. Schreib die erste!", "No messages yet. Write the first one!", "Ei vielä viestejä. Kirjoita ensimmäinen!", "Ancora nessun messaggio. Scrivi il primo!", "Aún no hay mensajes. ¡Escribe el primero!", "まだメッセージはありません。最初のメッセージを送ろう！"],
    "chat.noChannel":   ["Für deine Rolle ist gerade kein Chat-Kanal freigeschaltet.", "No chat channel is enabled for your role right now.", "Roolillesi ei ole tällä hetkellä avattu yhtään chat-kanavaa.", "Al momento nessun canale chat è attivo per il tuo ruolo.", "Ahora mismo no hay ningún canal de chat activado para tu rol.", "現在、あなたのロールで使えるチャットチャンネルはありません。"],
    "chat.confirmDel":  ["Nachricht löschen?", "Delete message?", "Poistetaanko viesti?", "Eliminare il messaggio?", "¿Eliminar el mensaje?", "メッセージを削除しますか？"],

    // ---------- Rechte ----------
    "admin.lead": [
      "Jeder, der sich registriert, ist erst Besucher. Hier siehst du die IGNs und ordnest die Leute zu.",
      "Everyone who signs up starts as a visitor. See their IGNs here and assign them.",
      "Jokainen rekisteröitynyt on aluksi vierailija. Täällä näet IGN:t ja annat rooleja.",
      "Chi si registra parte come visitatore. Qui vedi gli IGN e assegni i ruoli.",
      "Quien se registra empieza como visitante. Aquí ves los IGN y asignas los roles.",
      "登録した人は最初「ビジター」になります。ここでIGNを確認してロールを割り当てます。"],
    "admin.noAccess":     ["Kein Zugriff", "No access", "Ei käyttöoikeutta", "Nessun accesso", "Sin acceso", "アクセス権がありません"],
    "admin.noAccessBody": ["Diese Seite können nur Admins und Leute mit „Rechte vergeben“ öffnen.", "Only admins and people with “Assign roles” can open this page.", "Vain ylläpitäjät ja käyttäjät, joilla on ”Roolien jako” -oikeus, voivat avata tämän sivun.", "Solo gli admin e chi ha “Assegna ruoli” può aprire questa pagina.", "Solo los admins y quienes tienen «Asignar roles» pueden abrir esta página.", "このページは管理者と「ロール割り当て」権限を持つ人だけが開けます。"],
    "admin.players":  ["Spieler", "Players", "Pelaajat", "Giocatori", "Jugadores", "プレイヤー"],
    "admin.since":    ["Seit", "Since", "Alkaen", "Dal", "Desde", "登録日"],
    "admin.role":     ["Rolle", "Role", "Rooli", "Ruolo", "Rol", "ロール"],
    "admin.temp":     ["Temporär (max. 24 h)", "Temporary (max 24 h)", "Väliaikainen (enint. 24 h)", "Temporaneo (max 24 h)", "Temporal (máx. 24 h)", "一時的（最大24時間）"],
    "admin.assign":   ["Rechte vergeben", "Assign roles", "Roolien jako", "Assegna ruoli", "Asignar roles", "ロール割り当て"],
    "admin.assignTip": ["Darf Rollen verteilen, aber keine Admins ändern", "Can assign roles, but not change admins", "Voi jakaa rooleja, mutta ei muuttaa ylläpitäjiä", "Può assegnare ruoli, ma non modificare gli admin", "Puede asignar roles, pero no cambiar a los admins", "ロールを割り当てられるが、管理者は変更できない"],
    "admin.new":      ["neu?", "new?", "uusi?", "nuovo?", "¿nuevo?", "新規？"],
    "admin.you":      ["du", "you", "sinä", "tu", "tú", "あなた"],
    "admin.end":      ["Beenden", "End", "Lopeta", "Termina", "Terminar", "終了"],
    "admin.grant":    ["Geben", "Grant", "Anna", "Assegna", "Dar", "付与"],
    "admin.nobody":   ["Niemand gefunden.", "Nobody found.", "Ketään ei löytynyt.", "Nessuno trovato.", "No se encontró a nadie.", "見つかりませんでした。"],
    "admin.all":      ["Alle", "All", "Kaikki", "Tutti", "Todos", "すべて"],
    "admin.selfRole": ["Eigene Rolle kann nur ein Admin ändern", "Only an admin can change your own role", "Vain ylläpitäjä voi muuttaa omaa rooliasi", "Solo un admin può cambiare il tuo ruolo", "Solo un admin puede cambiar tu propio rol", "自分のロールは管理者だけが変更できます"],
    "admin.adminOnly": ["Admins kann nur ein Admin ändern", "Only an admin can change admins", "Vain ylläpitäjä voi muuttaa ylläpitäjiä", "Solo un admin può modificare gli admin", "Solo un admin puede cambiar a otros admins", "管理者を変更できるのは管理者だけです"],
    "admin.selfAdmin": ["Eigene Admin-Rechte kann man nicht entfernen", "You can't remove your own admin rights", "Et voi poistaa omia ylläpitäjäoikeuksiasi", "Non puoi rimuovere i tuoi permessi di admin", "No puedes quitarte tus propios permisos de admin", "自分の管理者権限は外せません"],
    "admin.confirmAdmin": ["{name} zum Admin machen? Admins können alle Rechte ändern.", "Make {name} an admin? Admins can change all permissions.", "Tehdäänkö käyttäjästä {name} ylläpitäjä? Ylläpitäjät voivat muuttaa kaikkia oikeuksia.", "Rendere {name} admin? Gli admin possono modificare tutti i permessi.", "¿Hacer admin a {name}? Los admins pueden cambiar todos los permisos.", "{name}さんを管理者にしますか？管理者はすべての権限を変更できます。"],
    "admin.matrixTitle": ["Was darf welche Rolle?", "What can each role do?", "Mitä kukin rooli saa tehdä?", "Cosa può fare ogni ruolo?", "¿Qué puede hacer cada rol?", "各ロールでできること"],
    "admin.matrixLead": ["Häkchen setzen oder entfernen, es wird sofort gespeichert. Admins dürfen immer alles.", "Tick or untick, it saves right away. Admins can always do everything.", "Valitse tai poista valinta, muutos tallentuu heti. Ylläpitäjät saavat aina tehdä kaiken.", "Spunta o togli la spunta, si salva subito. Gli admin possono sempre fare tutto.", "Marca o desmarca, se guarda al instante. Los admins siempre pueden hacerlo todo.", "チェックを付け外しするとすぐ保存されます。管理者は常にすべての操作ができます。"],
    "perm.comps_view":   ["Comps ansehen", "View comps", "Näe compit", "Vedere le comp", "Ver comps", "編成を見る"],
    "perm.comps_upload": ["Comps hochladen", "Upload comps", "Lataa compeja", "Caricare comp", "Subir comps", "編成をアップロード"],
    "perm.chat_gegner":  ["Chat Gegner", "Opponents chat", "Vastustajachat", "Chat avversari", "Chat de rivales", "対戦相手チャット"],
    "perm.chat_team":    ["Chat Team", "Team chat", "Tiimichat", "Chat del team", "Chat del equipo", "チームチャット"],
    "perm.chat_support": ["Chat Support", "Support chat", "Tukichat", "Chat di supporto", "Chat de soporte", "サポートチャット"],

    // ---------- Rollen ----------
    "role.team":      ["Team", "Team", "Tiimi", "Team", "Equipo", "チーム"],
    "role.sub":       ["Sub", "Sub", "Varapelaaja", "Riserva", "Suplente", "控え"],
    "role.coach":     ["Coach", "Coach", "Valmentaja", "Coach", "Entrenador", "コーチ"],
    "role.manager":   ["Manager", "Manager", "Manageri", "Manager", "Mánager", "マネージャー"],
    "role.exmanager": ["Ex-Manager", "Ex-manager", "Entinen manageri", "Ex manager", "Exmánager", "元マネージャー"],
    "role.scrim":     ["Scrim-Partner", "Scrim partner", "Scrim-kumppani", "Avversario scrim", "Rival de scrims", "スクリム相手"],
    "role.visitor":   ["Besucher", "Visitor", "Vierailija", "Visitatore", "Visitante", "ビジター"],
  };

  // ---------- Sprache bestimmen ----------
  let saved = null;
  try { saved = localStorage.getItem("bt-lang"); } catch (e) {}
  const browser = (navigator.languages || [navigator.language || "en"]).map((l) => l.slice(0, 2).toLowerCase());
  const lang = LANGS[saved] ? saved : browser.find((l) => LANGS[l]) || "en";
  const idx = ORDER.indexOf(lang);
  document.documentElement.lang = lang;

  const escHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Text als einfacher String (für textContent, confirm, placeholder)
  function tr(key, vars) {
    const row = D[key];
    let s = row ? (row[idx] ?? row[1]) : key;
    if (vars) for (const k in vars) s = s.split("{" + k + "}").join(String(vars[k]));
    return s;
  }
  // Text HTML-sicher (für innerHTML); Variablen werden ebenfalls escaped
  function th(key, vars) {
    const safe = {};
    if (vars) for (const k in vars) safe[k] = escHtml(vars[k]);
    return escHtml(tr(key, null)).replace(/\{(\w+)\}/g, (m, k) => (k in safe ? safe[k] : m));
  }
  const has = (key) => key in D;
  // Inhalte mit eigenen Übersetzungen: { de: "...", en: "..." }
  const pick = (obj) => (obj && typeof obj === "object" ? obj[lang] ?? obj.en ?? obj.de ?? "" : obj ?? "");

  function apply(root) {
    (root || document).querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = tr(el.dataset.i18n); });
    (root || document).querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = tr(el.dataset.i18nPh); });
    (root || document).querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = tr(el.dataset.i18nTitle); });
  }

  function setLang(l) {
    try { localStorage.setItem("bt-lang", l); } catch (e) {}
    location.reload();
  }

  function mountPickers() {
    document.querySelectorAll("select.langsel").forEach((sel) => {
      sel.innerHTML = ORDER.map((l) => `<option value="${l}" ${l === lang ? "selected" : ""}>${LANGS[l].name}</option>`).join("");
      sel.setAttribute("aria-label", tr("nav.language"));
      sel.addEventListener("change", () => setLang(sel.value));
    });
  }

  window.I18N = { lang, locale: LANGS[lang].locale, LANGS, tr, th, has, pick, apply, setLang, esc: escHtml };
  const init = () => { apply(); mountPickers(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

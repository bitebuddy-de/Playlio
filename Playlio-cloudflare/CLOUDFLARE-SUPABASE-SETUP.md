# Playlio kostenlos veröffentlichen und Konten aktivieren

Diese Anleitung passt zum aktuellen Projekt: **Cloudflare Pages** veröffentlicht die Website, **Supabase** verwaltet Anmeldung und Cloud-Spielstände. Du brauchst keine Kreditkarte für den ersten Start. Google und E-Mail können nach der Konfiguration funktionieren. Apple ist optional und braucht eigene Apple-Zugangsdaten.

## Links

- [Cloudflare Dashboard](https://dash.cloudflare.com/sign-up)
- [GitHub](https://github.com/signup)
- [GitHub Desktop für Windows](https://desktop.github.com/download/)
- [Supabase Dashboard](https://supabase.com/dashboard/sign-up)
- [Google Cloud Console – OAuth-Zugangsdaten](https://console.cloud.google.com/apis/credentials)
- [Resend – E-Mailversand](https://resend.com/signup)
- [Cloudflare Pages Build-Einstellungen](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- [Supabase Google-Anmeldung](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
- [Supabase erlaubte Redirect-URLs](https://supabase.com/docs/guides/auth/redirect-urls)
- [Supabase SMTP-Einrichtung](https://supabase.com/docs/guides/auth/auth-smtp)

## A. Erst lokal testen

1. Öffne den Ordner `playlio` in VS Code oder einem Terminal.
2. Erstelle dort eine Datei `.env.local` mit diesem Inhalt. Die Werte kommen aus Abschnitt B:

   ```env
   VITE_SUPABASE_URL=https://DEIN-PROJEKT.supabase.co
   VITE_SUPABASE_ANON_KEY=DEIN_PUBLISHABLE_ODER_ANON_KEY
   ```

3. Im Terminal im Projektordner:

   ```powershell
   pnpm install
   pnpm dev
   ```

4. Öffne die angezeigte lokale Adresse, normalerweise `http://localhost:5173`.

`.env.local` ist in `.gitignore` ausgeschlossen. Lade diese Datei und geheime Schlüssel niemals zu GitHub hoch. Im Browser-Code darf nur der öffentliche Supabase **publishable/anon key** stehen, niemals der `service_role`-Schlüssel.

## B. Supabase einrichten

1. Melde dich im [Supabase Dashboard](https://supabase.com/dashboard/sign-up) an und erstelle ein Projekt. Notiere das Datenbank-Passwort sicher.
2. Öffne im Projekt **SQL Editor → New query**. Öffne diese Projektdatei `supabase/schema.sql`, kopiere den ganzen Inhalt in den Editor und klicke **Run**. Damit wird die Tabelle für Favoriten, zuletzt gespielte Titel und Bid-Boss-Spielstände mit Zugriffsschutz pro Nutzer angelegt.
3. Öffne **Project Settings → API**. Kopiere **Project URL** sowie den öffentlichen **Publishable key** (oder bei älteren Projekten den **anon public** key) in `.env.local`.
4. Öffne **Authentication → URL Configuration**. Für den lokalen Test trage ein:
   - **Site URL:** `http://localhost:5173`
   - **Redirect URLs:** `http://localhost:5173/**`

## C. Google-Anmeldung einschalten

1. In Supabase unter **Authentication → Sign In / Providers → Google** den Google-Provider öffnen und die dort angezeigte Callback-URL kopieren. Sie sieht so aus: `https://DEIN-PROJEKT.supabase.co/auth/v1/callback`.
2. Öffne die [Google Cloud Console](https://console.cloud.google.com/apis/credentials). Erstelle ein Projekt, richte bei Bedarf den OAuth-Zustimmungsbildschirm ein und erstelle unter **Credentials → Create credentials → OAuth client ID** einen Client vom Typ **Web application**.
3. Trage bei **Authorized JavaScript origins** `http://localhost:5173` ein. Trage die kopierte Supabase-Callback-URL unter **Authorized redirect URIs** ein.
4. Kopiere Google **Client ID** und **Client secret** in den Google-Provider bei Supabase und aktiviere den Provider.
5. Teste auf localhost den Button **Mit Google anmelden**.

Google kann für die OAuth-App abhängig vom gewählten Veröffentlichungsstatus einen Zustimmungsbildschirm bzw. Testnutzer verlangen. Die Supabase-Rücksprungadresse ist die Callback-URL aus Supabase; nicht die Website-Adresse.

## D. E-Mail-Anmeldung einschalten

Die Website nutzt E-Mail-Magic-Links: Nutzer geben ihre E-Mail ein und klicken auf den Link im Postfach. Der Supabase-Standardversand ist nur zum Ausprobieren geeignet: Er verschickt nur an vorab autorisierte Adressen und derzeit höchstens zwei Nachrichten pro Stunde. Für echte Nutzer brauchst du einen SMTP-Anbieter.

1. Erstelle bei [Resend](https://resend.com/signup) ein Konto und verifiziere eine Domain, die dir gehört. Ohne eigene Domain kannst du keine zuverlässige öffentliche Absenderadresse einrichten.
2. Öffne in Resend die SMTP-Einstellungen und kopiere Host, Port, Benutzername und Passwort.
3. Trage diese Werte im Supabase-Projekt unter **Authentication → Emails/SMTP Settings** ein. Verwende als Absender eine Adresse deiner verifizierten Domain.
4. Lasse E-Mail-Bestätigung eingeschaltet und sende einen Test-Magic-Link an deine eigene Adresse.

Der kostenlose Resend-Tarif kann sich ändern; prüfe vor dem Start die [aktuellen Tarife](https://resend.com/pricing). Die Website und das Supabase-Konto selbst bleiben voneinander getrennt.

## E. Website kostenlos auf Cloudflare Pages veröffentlichen

### Empfohlener Weg: GitHub verbinden

1. Erstelle ein GitHub-Konto und installiere [GitHub Desktop](https://desktop.github.com/download/).
2. In GitHub Desktop: **File → Add Local Repository → Choose…** und den Ordner `playlio` auswählen. Falls GitHub Desktop meldet, dass dort noch kein Repository liegt, **create a repository** wählen und den `playlio`-Ordner als lokalen Pfad verwenden.
3. Klicke **Publish repository**, lasse **Keep this code private** aktiviert und veröffentliche das Repository. `.env.local`, `node_modules` und `dist` gehören nicht hinein; `.gitignore` schließt sie aus.
4. Melde dich im [Cloudflare Dashboard](https://dash.cloudflare.com/) an. Öffne **Workers & Pages → Create application → Pages → Connect to Git** und wähle das eben veröffentlichte Repository.
5. Setze die Build-Einstellungen:
   - Framework preset: **Vite** (falls abgefragt)
   - Build command: `pnpm run build`
   - Build output directory: `dist`
   - Root directory: `/` (leer lassen, falls Cloudflare das als Standard behandelt)
6. Füge bei den Build-Umgebungsvariablen beide Werte aus `.env.local` hinzu:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. Klicke **Save and Deploy**. Cloudflare zeigt dir danach eine Adresse wie `https://DEIN-PROJEKT.pages.dev`.

Bei jedem Push auf den verbundenen Branch baut Cloudflare die Website neu. Vite liest `VITE_`-Variablen beim Build ein; nach jeder Änderung an diesen Variablen muss ein neuer Build laufen.

## F. Authentifizierung für die veröffentlichte Adresse freischalten

Nachdem du deine `pages.dev`-Adresse kennst:

1. Supabase **Authentication → URL Configuration** öffnen.
2. **Site URL** auf deine echte Cloudflare-Adresse setzen, z. B. `https://DEIN-PROJEKT.pages.dev`.
3. Bei **Redirect URLs** zusätzlich `https://DEIN-PROJEKT.pages.dev/**` eintragen. Den lokalen Eintrag `http://localhost:5173/**` für Entwicklung behalten.
4. In Google Cloud unter **Authorized JavaScript origins** zusätzlich `https://DEIN-PROJEKT.pages.dev` eintragen. Die **Authorized redirect URI** bleibt die Supabase-Callback-URL aus Abschnitt C.
5. In Cloudflare Pages eine neue Bereitstellung auslösen. Öffne die Website und teste Google-Login, E-Mail-Link, Favoriten und Bid-Boss-Speichern.

Wenn du später eine eigene Domain verbindest, trage auch diese Domain in Supabase **Site URL/Redirect URLs** und Google **Authorized JavaScript origins** ein und löse einen neuen Cloudflare-Build aus, falls Umgebungsvariablen geändert wurden.

## Was im aktuellen Code gespeichert wird

- Ohne Supabase: Favoriten, Verlauf und Bid-Boss-Fortschritt bleiben nur lokal auf diesem Browsergerät.
- Mit Supabase und angemeldetem Konto: Favoriten, Verlauf und Bid-Boss-Fortschritt werden zusätzlich im Supabase-Konto synchronisiert.
- Google und E-Mail-Magic-Link sind im Projekt vorbereitet. Beide benötigen die oben beschriebenen Einstellungen.
- Apple ist nicht automatisch aktiviert. Dafür musst du Apple als Provider in Supabase sowie die nötigen Apple-Developer-OAuth-Daten einrichten.

Der Supabase Free-Tarif umfasst aktuell bis zu 50.000 monatlich aktive Nutzer und 500 MB Datenbank. Free-Projekte mit wenig Aktivität können nach einer Woche pausiert werden. Cloudflare Pages Free erlaubt derzeit 500 Builds pro Monat und bis zu 20.000 Dateien je Website. Limits und Tarife können sich ändern; bitte prüfe die verlinkten offiziellen Seiten vor dem öffentlichen Start.

## Wenn Anmeldung nicht klappt

- **Demo-Modus-Meldung:** Cloudflare-Umgebungsvariablen fehlen oder der Build wurde nach dem Eintragen nicht erneut ausgeführt.
- **Google sagt `redirect_uri_mismatch`:** In Google Cloud muss exakt die Callback-URL aus dem Supabase-Google-Provider unter **Authorized redirect URIs** stehen.
- **Nach Login zurück zu localhost oder Fehlerseite:** Cloudflare-Adresse fehlt in Supabase **Redirect URLs** oder **Site URL**.
- **E-Mail kommt nicht an:** Für öffentliche E-Mail-Adressen muss SMTP eingerichtet sein; prüfe Spamordner, Resend-Domainverifizierung und Supabase SMTP-Einstellungen.
- **Spielstände werden nicht synchronisiert:** Prüfe, ob `supabase/schema.sql` ohne Fehler ausgeführt wurde und ob die Browser-Konsole Supabase-Fehler anzeigt.

## Wichtiger Hinweis zu Vercel und Werbung

Vercel Hobby ist laut den aktuellen Vercel-Bedingungen auf persönliche, nicht kommerzielle Nutzung beschränkt. Für eine Website mit Werbeeinnahmen ist dieser kostenlose Tarif nicht vorgesehen. Cloudflare Pages ist hier die gewählte Hosting-Option; prüfe vor Werbeschaltung trotzdem die aktuellen Bedingungen, Anzeigenregeln und Datenschutzpflichten für deine konkrete Website.

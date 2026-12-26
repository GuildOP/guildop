# GitHub in Discord

GuildOP kann die Aktivität deines Repositorys in Discord posten: Commits auf einem Branch, gemergte Pull Requests und veröffentlichte Releases. Das ist freiwillig und bleibt aus, bis du ein Secret setzt.

## Einrichten

1. Erstelle zwei Textkanäle, zum Beispiel `#changelog` und `#patch-notes`. Gib dem Bot das Recht, dort zu lesen und zu schreiben.
2. Kopiere ihre IDs (Entwicklermodus in Discord, Rechtsklick auf den Kanal, Kanal-ID kopieren).
3. Füge diese Zeilen in `.env` ein und starte GuildOP neu:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` ist optional. Ohne sie gehen Releases in den Changelog-Kanal.
4. Öffne in deinem GitHub-Repository oder deiner Organisation Settings, Webhooks, Add webhook:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: derselbe Text wie `GITHUB_WEBHOOK_SECRET`
   - Events: Pushes, Pull requests, Releases

GitHub sendet beim Speichern einen Ping. Ein grüner Haken heißt, dass das Secret stimmt.

## Was gepostet wird

| GitHub-Ereignis | Kanal | Nachricht |
| --- | --- | --- |
| Push auf einen Branch | Changelog | Ein Abschnitt pro Commit: kurzer Hash, Titel, Text, Autor und Anzahl der Dateien |
| Pull Request gemergt | Changelog | Titel, Beschreibung, geänderte Zeilen |
| Release veröffentlicht | Releases | Name und Notizen des Releases |

Entwürfe, gelöschte Branches und geschlossene Pull Requests ohne Merge werden ignoriert. Die Nachrichten pingen nie jemanden an.

## Fehlersuche

- **Rotes Kreuz in GitHub, 401.** Das Secret ist anders. Kopier es noch einmal, ohne Leerzeichen und ohne das Präfix `GITHUB_WEBHOOK_SECRET=`.
- **Rotes Kreuz, 404.** `GITHUB_WEBHOOK_SECRET` ist in `.env` leer, oder der Dienst wurde nicht neu gestartet.
- **Grün, aber nichts in Discord.** Prüf die Kanal-IDs und ob der Bot in diesen Kanälen schreiben darf.

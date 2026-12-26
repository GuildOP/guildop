# Einstellungen in .env

Die Datei `.env` im GuildOP-Ordner enthält die Einstellungen. Starte nach einer Änderung neu: `sudo systemctl restart guildop`. Das Einrichtungsskript schreibt sie für dich.

## Erforderlich

| Name | Was es ist |
| --- | --- |
| `PUBLIC_URL` | Die Adresse deiner Website, zum Beispiel `https://bot.example.com` |
| `DISCORD_TOKEN` | Das Bot-Token. Halte es geheim |
| `DISCORD_CLIENT_ID` | Die ID der Anwendung |
| `DISCORD_CLIENT_SECRET` | Das OAuth2-Client-Secret. Halte es geheim |
| `GUILD_ID` | Die ID deines Discord-Servers |

## Optional

| Name | Standard | Was er macht |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | leer | Bis zu zwei weitere Server (zum Beispiel ein Team-Server), durch Kommas getrennt. Jeder hat seine eigenen Moduleinstellungen. Die Website gehört zum Hauptserver |
| `ADMIN_USER_IDS` | leer | Discord-IDs von Personen, die auch ohne die Berechtigung Administrator Admins sind |
| `DEFAULT_LOCALE` | `en` | Die Sprache der Website und der Nachrichten, die alle lesen: `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id` oder [eine, die du hinzufügst](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). Besucher können für sich wechseln |
| `MESSAGE_CONTENT` | `0` | Setz es auf `1`, um Nachrichten von Menschen in Feeds und Protokollen zu zeigen. Schalte zuerst im Developer Portal den **Message Content Intent** ein |
| `LOCAL_HOSTS` | leer | Adressen auf deinem eigenen Rechner oder Netzwerk, die Module aufrufen dürfen, durch Kommas getrennt (ein AMP-Panel, ein Spielserver). Alles andere Private wird abgelehnt |
| `BACKUP_KEEP` | `14` | Wie viele tägliche Kopien der Datenbank bleiben. `0` schaltet sie ab |
| `HOSTED_BY` | leer | Wenn du GuildOP für jemand anderen hostest: dein Name und der Standort der Server, angezeigt in der Datenschutzerklärung |
| `ANNOUNCE_INSTANCE` | `1` | Setz es auf `0`, um die einmalige Hallo-Nachricht zu überspringen. Siehe unten |
| `GITHUB_WEBHOOK_SECRET` | leer | Das Secret des GitHub-Webhooks. Siehe [GitHub in Discord](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | leer | Der Kanal für die Änderungen am Code |
| `GITHUB_RELEASES_CHANNEL_ID` | leer | Der Kanal für die neuen Versionen |

## Erweitert

| Name | Standard | Was er macht |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Die Adresse, auf der die App lauscht. Dein Webserver leitet deine Domain dorthin weiter |
| `PORT` | `3000` | Der Port, auf dem sie lauscht |
| `DATA_DIR` | `data` | Wo die SQLite-Datenbank und die installierten Module liegen. Sichere diesen Ordner |
| `NODE_ENV` | `production` | `development` schaltet die lokale Testanmeldung ein |

## Backups

GuildOP kopiert seine Datenbank jeden Tag nach `data/backups/` und behält die letzten 14 (`BACKUP_KEEP`). `npm run backup` macht sofort eine Kopie, und der Eigentümer des Discord-Servers kann eine unter **Dashboard, Datenschutz** herunterladen. Die Kopien liegen auf demselben Rechner: Bring ab und zu eine woanders hin, zusammen mit `data/secret.key`, das die Schlüssel aus den Moduleinstellungen öffnet.

## Die Hallo-Nachricht

Wenn eine neue Installation zum ersten Mal online geht, sendet sie eine Nachricht an die GuildOP-Community: eine zufällige Installations-ID, die Version, den Namen deines Servers und seine Mitgliederzahl. Sonst nichts. Setz vor dem ersten Start `ANNOUNCE_INSTANCE=0`, um sie zu überspringen. Der Code steht in `server/hello.js`.

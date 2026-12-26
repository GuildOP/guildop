# Instellingen in .env

Het bestand `.env` in de map van GuildOP bevat de instellingen. Herstart na een wijziging: `sudo systemctl restart guildop`. Het installatiescript schrijft het voor je.

## Verplicht

| Naam | Wat het is |
| --- | --- |
| `PUBLIC_URL` | Het adres van je site, bijvoorbeeld `https://bot.example.com` |
| `DISCORD_TOKEN` | De bot-token. Houd hem geheim |
| `DISCORD_CLIENT_ID` | De ID van de applicatie |
| `DISCORD_CLIENT_SECRET` | Het OAuth2-client secret. Houd het geheim |
| `GUILD_ID` | De ID van je Discord-server |

## Optioneel

| Naam | Standaard | Wat hij doet |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | leeg | Tot twee extra servers (bijvoorbeeld een teamserver), gescheiden door komma's. Elke server heeft eigen module-instellingen. De website hoort bij de hoofdserver |
| `ADMIN_USER_IDS` | leeg | ID's van Discord-gebruikers die admin zijn, ook zonder het recht Beheerder |
| `DEFAULT_LOCALE` | `en` | De taal van de site en van de berichten die iedereen leest: `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id`, of [een die je toevoegt](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). Bezoekers kunnen voor zichzelf wisselen |
| `MESSAGE_CONTENT` | `0` | Zet op `1` om berichten van mensen te tonen op de site en in de logs. Zet eerst **Message Content Intent** aan in de Developer Portal |
| `LOCAL_HOSTS` | leeg | Adressen op je eigen machine of netwerk die modules mogen aanroepen, gescheiden door komma's (een AMP-paneel, een gameserver). Al het andere dat privé is wordt geweigerd |
| `BACKUP_KEEP` | `14` | Hoeveel dagelijkse kopieën van de database je bewaart. `0` zet ze uit |
| `HOSTED_BY` | leeg | Als je GuildOP voor iemand anders host: je naam en waar de servers staan, zichtbaar in het privacybeleid |
| `ANNOUNCE_INSTANCE` | `1` | Zet op `0` om het eenmalige hallo-bericht over te slaan. Zie hieronder |
| `GITHUB_WEBHOOK_SECRET` | leeg | Het secret van de GitHub-webhook. Zie [GitHub in Discord](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | leeg | Het kanaal dat de codewijzigingen krijgt |
| `GITHUB_RELEASES_CHANNEL_ID` | leeg | Het kanaal dat de nieuwe versies krijgt |

## Geavanceerd

| Naam | Standaard | Wat hij doet |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Het adres waarop de app luistert. Je webserver stuurt je domein ernaartoe |
| `PORT` | `3000` | De poort waarop hij luistert |
| `DATA_DIR` | `data` | Waar de SQLite-database en de geïnstalleerde modules staan. Maak een back-up van deze map |
| `NODE_ENV` | `production` | `development` zet de lokale testlogin aan |

## Back-ups

GuildOP kopieert zijn database elke dag naar `data/backups/` en bewaart de laatste 14 (`BACKUP_KEEP`). `npm run backup` maakt er nu een, en de eigenaar van de Discord-server kan er een downloaden bij **Dashboard, Privacy**. De kopieën staan op dezelfde machine: neem er af en toe een mee, samen met `data/secret.key`, dat de sleutels opent die je in module-instellingen typte.

## Het hallo-bericht

De eerste keer dat een nieuwe installatie online komt, stuurt hij één bericht naar de GuildOP-community: een willekeurige installatie-ID, de versie, de naam van je server en het aantal leden. Verder niets. Zet `ANNOUNCE_INSTANCE=0` voor de eerste start om het over te slaan. De code staat in `server/hello.js`.

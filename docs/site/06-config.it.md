# Impostazioni in .env

Il file `.env` nella cartella di GuildOP contiene le impostazioni. Riavvia dopo averlo cambiato: `sudo systemctl restart guildop`. Lo script di installazione lo scrive per te.

## Obbligatorio

| Nome | Che cos'è |
| --- | --- |
| `PUBLIC_URL` | L'indirizzo del tuo sito, per esempio `https://bot.example.com` |
| `DISCORD_TOKEN` | Il token del bot. Tienilo segreto |
| `DISCORD_CLIENT_ID` | L'ID dell'applicazione |
| `DISCORD_CLIENT_SECRET` | Il segreto client OAuth2. Tienilo segreto |
| `GUILD_ID` | L'ID del tuo server Discord |

## Facoltativo

| Nome | Predefinito | Cosa fa |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | vuoto | Fino a due server in più (per esempio uno per lo staff), separati da virgole. Ognuno ha le sue impostazioni dei moduli. Il sito appartiene al server principale |
| `ADMIN_USER_IDS` | vuoto | ID di utenti Discord che sono admin anche senza il permesso Amministratore |
| `DEFAULT_LOCALE` | `en` | La lingua del sito e dei messaggi letti da tutti: `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id`, o [una che aggiungi tu](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). Ogni visitatore può cambiarla per sé |
| `MESSAGE_CONTENT` | `0` | Mettilo a `1` per mostrare i messaggi scritti dalle persone sul sito e nei registri. Attiva prima **Message Content Intent** nel Developer Portal |
| `LOCAL_HOSTS` | vuoto | Indirizzi sulla tua macchina o rete che i moduli possono chiamare, separati da virgole (un pannello AMP, un server di gioco). Tutto il resto che è privato viene rifiutato |
| `BACKUP_KEEP` | `14` | Quante copie giornaliere del database tenere. `0` le disattiva |
| `HOSTED_BY` | vuoto | Se ospiti GuildOP per qualcun altro: il tuo nome e dove sono i server, mostrati nell'informativa sulla privacy |
| `ANNOUNCE_INSTANCE` | `1` | Mettilo a `0` per saltare il messaggio di saluto, inviato una sola volta. Vedi sotto |
| `GITHUB_WEBHOOK_SECRET` | vuoto | Il segreto del webhook GitHub. Vedi [GitHub in Discord](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | vuoto | Il canale che riceve le modifiche al codice |
| `GITHUB_RELEASES_CHANNEL_ID` | vuoto | Il canale che riceve le nuove versioni |

## Avanzate

| Nome | Predefinito | Cosa fa |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | L'indirizzo su cui ascolta l'app. Il tuo server web inoltra lì il tuo dominio |
| `PORT` | `3000` | La porta su cui ascolta |
| `DATA_DIR` | `data` | Dove stanno il database SQLite e i moduli installati. Fai una copia di questa cartella |
| `NODE_ENV` | `production` | `development` attiva l'accesso di prova locale |

## Backup

GuildOP copia il suo database in `data/backups/` ogni giorno e tiene le ultime 14 copie (`BACKUP_KEEP`). `npm run backup` ne fa una subito, e il proprietario del server Discord può scaricarne una in **Pannello di controllo, Privacy**. Le copie sono sulla stessa macchina: portane via una ogni tanto, insieme a `data/secret.key`, che apre le chiavi scritte nelle impostazioni dei moduli.

## Il messaggio di saluto

La prima volta che una nuova installazione va online, invia un messaggio alla comunità di GuildOP: un ID di installazione casuale, la versione, il nome del tuo server e il numero di membri. Nient'altro. Metti `ANNOUNCE_INSTANCE=0` prima del primo avvio per saltarlo. Il codice è in `server/hello.js`.

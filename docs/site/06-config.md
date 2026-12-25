# Settings in .env

The file `.env` in the GuildOP folder holds the settings. Restart after changing it: `sudo systemctl restart guildop`. The setup script writes it for you.

## Required

| Name | What it is |
| --- | --- |
| `PUBLIC_URL` | The address of your site, for example `https://bot.example.com` |
| `DISCORD_TOKEN` | The bot token. Keep it secret |
| `DISCORD_CLIENT_ID` | The application ID |
| `DISCORD_CLIENT_SECRET` | The OAuth2 client secret. Keep it secret |
| `GUILD_ID` | The ID of your Discord server |

## Optional

| Name | Default | What it does |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | empty | Up to two more servers (for example a staff server), comma separated. Each gets its own module settings. The website belongs to the main server |
| `ADMIN_USER_IDS` | empty | Discord user IDs that are admins even without the Administrator permission |
| `DEFAULT_LOCALE` | `en` | The language of the site and of the messages everyone reads: `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id`, or [one you add](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). Visitors can switch for themselves |
| `MESSAGE_CONTENT` | `0` | Set to `1` to show messages written by people in feeds and logs. Turn on **Message Content Intent** in the Developer Portal first |
| `LOCAL_HOSTS` | empty | Addresses on your own machine or network that modules may call, comma separated (an AMP panel, a game server). Everything private is refused otherwise |
| `BACKUP_KEEP` | `14` | How many daily copies of the database to keep. `0` turns them off |
| `HOSTED_BY` | empty | If you host GuildOP for someone else: your name and where the servers are, shown in the privacy policy |
| `ANNOUNCE_INSTANCE` | `1` | Set to `0` to skip the one-time hello message. See below |
| `GITHUB_WEBHOOK_SECRET` | empty | The secret of the GitHub webhook. See [GitHub in Discord](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | empty | The channel that gets the code changes |
| `GITHUB_RELEASES_CHANNEL_ID` | empty | The channel that gets the new versions |

## Advanced

| Name | Default | What it does |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | The address the app listens on. Your web server forwards your domain to it |
| `PORT` | `3000` | The port it listens on |
| `DATA_DIR` | `data` | Where the SQLite database and installed modules live. Back this folder up |
| `NODE_ENV` | `production` | `development` enables the local test sign-in |

## Backups

GuildOP copies its database into `data/backups/` every day and keeps the last 14 (`BACKUP_KEEP`). `npm run backup` makes one now, and the owner of the Discord server can download one in **Dashboard, Privacy**. The copies are on the same machine: take one away now and then, together with `data/secret.key`, which opens the keys you typed in module settings.

## The hello message

The first time a new install comes online, it sends one message to the GuildOP community: a random install id, the version, your server's name and its member count. Nothing else. Set `ANNOUNCE_INSTANCE=0` before the first start to skip it. The code is in `server/hello.js`.

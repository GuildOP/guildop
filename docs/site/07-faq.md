# Troubleshooting and FAQ

## The bot is offline and the log says "disallowed intents"

Developer Portal, your application, Bot: turn on **Server Members Intent**, save, then restart.

## "Invalid redirect_uri" when signing in

The redirect URL in the Developer Portal must match `https://YOUR-DOMAIN/api/auth/callback` exactly, with no slash at the end.

## "You must be a member of our Discord server"

You must be in the server whose ID is `GUILD_ID`.

## The site does not load over HTTPS

Wait a minute after setup. If you use Cloudflare, check the record points to your server's IP. Then look at the proxy logs.

## A role shows a lock in the dashboard

The role is above the bot's own role. In Discord, Server Settings, Roles, drag the **GuildOP** role above it.

## Feeds are empty or show no text

Feeds only show channels everyone can read. To show messages from people, set `MESSAGE_CONTENT=1` and turn on **Message Content Intent** in the Developer Portal.

## A slash command is missing

Turn the module on in **Dashboard, Modules**, wait a minute and reload Discord. See [Commands](/docs/commands).

## Does it work on more than one server?

One install serves one main server by design, plus up to two extra servers for modules. The website belongs to the main server.

## What does it store about members?

The privacy page of your site lists it exactly, from the modules you turned on. Members can download or erase their data with `/privacy` or from their profile. There are no trackers, and the only cookies are for signing in. See [Privacy and Law 25](/docs/privacy).

## Where do I report a bug or ask for help?

Open an [issue on GitHub](https://github.com/GuildOP/guildop/issues) or join the Discord from the home page. Want to help build it? See [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md).

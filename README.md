<p align="center"><img src="brand/export/hero.png" alt="GuildOP" width="100%"></p>

<p align="center">
  <b>The bot, the website and the staff page of your Discord guild. One install, your name, your colors.</b>
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-5865f2?style=flat-square"></a>
  <img alt="Node 24" src="https://img.shields.io/badge/node-%E2%89%A5%2024-3ee6b0?style=flat-square">
  <img alt="discord.js 14" src="https://img.shields.io/badge/discord.js-14-8b5cf6?style=flat-square">
  <img alt="SQLite" src="https://img.shields.io/badge/database-SQLite-0b0d12?style=flat-square">
  <img alt="Self-hosted" src="https://img.shields.io/badge/self--hosted-yes-23a559?style=flat-square">
</p>

<p align="center"><img src="docs/screenshots/home.png" alt="GuildOP home page" width="92%"></p>

## What you get

| | |
| --- | --- |
| **Sign in with Discord** | Members log in and get their own profile: bio, links, color, level and rank. Only people in your server get in. |
| **A real website** | Home, news, staff page, member list, leaderboard and your own pages, made with blocks and kits. Dark, semi-dark and light modes, color presets, layouts and fonts. Phone friendly. |
| **Channel feeds** | Pick a Discord channel and its latest messages appear on your home page, news page or on their own page. |
| **Embed editor** | Build, send and edit embeds with a live preview, templates, fields, link buttons and import. Edit an old bot message by right-clicking it. |
| **A bot that works** | Welcome and goodbye, auto roles, levels with role rewards, and moderation (warn, timeout, kick, temporary bans, clean, lock, slow down) with a history and automatic sanctions. Turn each one on or off. |
| **Module store** | 45 more modules install from the dashboard in one click: tickets, forms, giveaways, polls, suggestions, anti-raid, anti-nuke, automod, temporary voice, invites, Twitch and Kick alerts, FiveM and RedM status, free games, mini-games and [more](https://github.com/GuildOP/guildop-modules) |
| **Easy settings** | A live Discord preview while you type, ready-made settings, emoji picker, drag and drop, and starter packs for roleplay, gaming, support and streamers. |
| **Made for everyone** | The bot answers each member in their own language, 15 of them so far. High contrast, bigger text, letters for dyslexia, image descriptions and simple text for screen readers. |
| **GitHub in Discord** | Commits, merged pull requests and releases posted in your channels. See [docs](docs/github.md). |
| **Simple to run** | One Node process, SQLite, no other services. Free HTTPS. About **5 $/month** for the server. |
| **Yours** | One guild, plus up to 2 extra (like a staff server). 15 languages. MIT license, no subscription, no tracking. |

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/docs.png" alt="Guides"><br><sub><b>Guides</b> on guildop.xyz, in 15 languages</sub></td>
    <td width="50%"><img src="docs/screenshots/admin-store.png" alt="Module store"><br><sub><b>Module store</b> with one-click install</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/appearance.png" alt="Appearance settings"><br><sub><b>Appearance</b>: modes, colors, layout, fonts</sub></td>
    <td><img src="docs/screenshots/mobile.png" alt="On a phone" height="260"><br><sub><b>On a phone</b></sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/ticket.png" alt="A ticket in the dashboard"><br><sub><b>Tickets</b> answered from the dashboard</sub></td>
    <td width="50%"><img src="docs/screenshots/module-sheet.png" alt="Settings of a module"><br><sub><b>Settings</b> with a live Discord preview</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/embed-editor.png" alt="Embed editor"><br><sub><b>Embed editor</b> with live preview</sub></td>
    <td width="50%"><img src="docs/screenshots/profile.png" alt="Member profile"><br><sub><b>Member profile</b> with level and links</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/staff.png" alt="Staff page"><br><sub><b>Staff page</b> built from the roles you pick</sub></td>
    <td><img src="docs/screenshots/admin-modules.png" alt="Dashboard"><br><sub><b>Dashboard</b> for the bot modules</sub></td>
  </tr>
</table>

## Documentation

Read them at https://guildop.xyz/docs, in 15 languages. The same pages are in [docs/site](docs/site): getting started, the dashboard, commands, modules, GitHub in Discord, settings and troubleshooting.

## Install

You need an **Ubuntu 24.04 VPS** (1 GB RAM is enough), a **domain**, and a **Discord account**.

### 1. Get a server
Any VPS works (AWS Lightsail, Hetzner, DigitalOcean…). Choose Ubuntu 24.04. Open ports **22, 80, 443** in the provider's firewall. Note the server's IP address.

### 2. Point your domain to it (free, Cloudflare)
1. Create a free account on cloudflare.com, click **Add a site**, enter your domain, pick the **Free** plan.
2. At your domain registrar, replace the nameservers with the two Cloudflare gives you.
3. In Cloudflare > **DNS**, add a record: type `A`, name `@` (or `guild` for `guild.yourdomain.com`), value = your server IP, **Proxy status: DNS only** (grey cloud).

### 3. Create the Discord bot
1. Go to https://discord.com/developers/applications > **New Application**. Use `brand/export/avatar.png` and `banner.png` if you like.
2. **General Information**: copy the **Application ID**.
3. **Bot**: click **Reset Token**, copy the **token**. Turn on **Server Members Intent**. Save.
4. **OAuth2**: copy the **Client Secret**. Under **Redirects**, add `https://YOUR-DOMAIN/api/auth/callback`.
5. Invite the bot to your server (replace `YOUR_APP_ID`):
   `https://discord.com/oauth2/authorize?client_id=YOUR_APP_ID&scope=bot+applications.commands&permissions=582046415449335`
6. In Discord: Settings > Advanced > turn on **Developer Mode**. Right-click your server icon > **Copy Server ID**.

### 4. Install on the server
Log in as root (`ssh root@YOUR_IP`) and create a user called `bot`:
```bash
adduser bot
usermod -aG sudo bot
su - bot
```
Then, as `bot`:
```bash
git clone https://github.com/GuildOP/guildop.git
cd guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```
`setup.sh` asks for your domain and the Discord values from step 3, builds the site, turns on HTTPS and starts the bot.

### 5. Done
Open `https://YOUR-DOMAIN`, click **Sign in with Discord**. Server owners and anyone with the Administrator or Manage Server permission see a green **Dashboard** button. Turn on modules, pick your staff roles, send your first embed.

## Everyday

| What | Command (as `bot`, in `~/guildop`) |
| --- | --- |
| Update to the latest version | `bash scripts/update.sh` |
| Update the modules by themselves | `AUTO_UPDATE=1` in `.env`, then restart |
| See the logs | `journalctl -u guildop -f` |
| Restart | `sudo systemctl restart guildop` |
| Check your Discord settings | `node scripts/check.mjs` |
| Back up the database now | `npm run backup` |

A backup is made every day in `data/backups/` (the last 14 are kept). Copy that folder and `data/secret.key` somewhere safe now and then.

## Good to know
- **Roles with a 🔒 in the dashboard** are above the bot's role. In Discord: Server Settings > Roles, drag the **GuildOP** role above every role it must give.
- **Channel feeds** only show channels that everyone can read, so a private channel never leaks. To show messages written by people, turn on **Message Content Intent** in the Developer Portal, add `MESSAGE_CONTENT=1` to `.env` and restart.
- **Rename things**: the news section, the staff page, the site name, the colors and the language are in Dashboard > Site. Defaults for a fresh install are in `brand.config.json`.
- **Extra servers** (like a staff server): invite the bot there too and put the IDs in `.env` as `EXTRA_GUILD_IDS=ID1,ID2`, then `sudo systemctl restart guildop`. Each server gets its own module settings. The website belongs to the main server.
- **Privacy** (Quebec Law 25): a privacy page is written for you from the modules that are on, members can download or erase their data with `/privacy` or from their profile, and old data goes away by itself. Fill in **Admin > Privacy**, and read [Privacy and Law 25](docs/site/09-privacy.md) for what stays your job.
- **More modules** (games and more) are separate repos in https://github.com/GuildOP. See [docs/modules.md](docs/modules.md) to write your own.
- **Run on your own computer** to hack on it: `cp dev.env.example .env`, `npm ci`, `npm run dev`, then open http://localhost:5173/api/dev/login?as=admin (sign-in without Discord, development only).

## Where the money goes

GuildOP is free. The only thing we sell is the optional hosting (5 $ CAD a month), and it helps cover the costs of the servers we run for different projects, bots and game servers, many of them free to use. There has never been a profit: this is mostly for fun. If there is one some day, it goes back into hosting and into paid tools to build better open-source software.

## Say hello

The first time a new install comes online, it sends one message to the GuildOP community so we can see who is running it. It shows up in a read-only channel of our Discord server.

What is sent, once: a random install id, the GuildOP version, your Discord server's name and its member count. Nothing else: no token, no IDs of your members, no messages, no domain. The code is [server/hello.js](server/hello.js) and it sends to `https://guildop.xyz/host/api/hello`.

Do not want it? Put `ANNOUNCE_INSTANCE=0` in `.env` before the first start. It is off in development mode. If it fails (offline, blocked), nothing else is affected.

## Problems?
- *Bot is offline, log says "disallowed intents"*: Developer Portal > Bot > turn on **Server Members Intent**.
- *"Invalid redirect_uri" when signing in*: the redirect in step 3 must match `https://YOUR-DOMAIN/api/auth/callback` exactly.
- *Site does not load over HTTPS*: wait a minute after setup, and check the Cloudflare record is **DNS only** and points to your IP. `sudo journalctl -u caddy -n 50`.
- *"You must be a member of our Discord server"*: you must be in the server whose ID is `GUILD_ID`.

## Let Claude or ChatGPT do it
A more complete prompt, covering the server check, DNS, the Discord application, dependencies, backups and verification, is in the docs: **Docs, Let Claude or ChatGPT set it up for you!** ([docs/site/08-ai-setup.md](docs/site/08-ai-setup.md)). The short version:

Do you use Claude Code (or another AI assistant with a terminal)? Open it on the server and paste this:

```text
Install GuildOP on this Ubuntu server by following https://github.com/GuildOP/guildop (README.md, section "Install"), exactly as written.
I am the "bot" user with sudo. Do steps 4 and 5 for me: clone the repo, run scripts/install.sh, then scripts/setup.sh.
Ask me for these values, one at a time, and never print the secret ones back: my domain, Discord Application ID, Client Secret, Bot Token, Server ID.
If a step fails, read the error, fix the cause, and continue. Do not change anything outside the guildop folder, /etc/caddy and the guildop service.
When it is done, run `node scripts/check.mjs` and `systemctl status guildop`, and tell me what to click next.
```

## Contributing
Ideas, bugs and modules are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). Security issues: see [SECURITY.md](SECURITY.md).

<p align="center"><img src="brand/export/mark.png" width="56" alt=""><br><sub>MIT license. Made for communities that want to own their home.</sub></p>

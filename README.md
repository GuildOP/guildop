<p align="center"><img src="brand/export/hero.png" alt="GuildOP" width="100%"></p>

**GuildOP is a Discord bot and a website for your guild, in one install.**
Members sign in with Discord and get a profile page. You get a blog, a forum, custom pages and a bot with moderation, levels, welcome messages and auto roles. Everything is managed from a Discord-style admin panel. One guild (plus up to 2 extra, like a staff server), your name, your colors, dark mode.

Cost: about **5 $/month** for the server + a domain (1 to 20 $/year). No subscription to us, ever. MIT license.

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
   `https://discord.com/oauth2/authorize?client_id=YOUR_APP_ID&scope=bot+applications.commands&permissions=1099780148230`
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
Open `https://YOUR-DOMAIN`, click **Sign in with Discord**. Server owners and anyone with the Administrator or Manage Server permission see a green ⚙ button: that is your admin panel. Turn on modules, write your first blog post, set your name and color.

## Everyday

| What | Command (as `bot`, in `~/guildop`) |
| --- | --- |
| Update to the latest version | `bash scripts/update.sh` |
| See the logs | `journalctl -u guildop -f` |
| Restart | `sudo systemctl restart guildop` |
| Check your Discord settings | `node scripts/check.mjs` |
| Back up the database now | `npm run backup` |

Backup every night (run `crontab -e`, add the line): `0 4 * * * cd ~/guildop && node scripts/backup.mjs`
Backups go to `data/backups/`. Copy that folder somewhere safe now and then.

## Good to know
- **Roles with a 🔒 in the admin panel** are above the bot's role. In Discord: Server Settings > Roles, drag the **GuildOP** role above every role it must give.
- **Extra servers** (like a staff server): invite the bot there too and put the ID in `.env` as `EXTRA_GUILD_IDS=ID1,ID2`, then `sudo systemctl restart guildop`. Each server gets its own module settings in the admin panel. The website belongs to the main server.
- **Your look**: name, tagline, accent color, language and footer are in Admin > Site. Defaults for a fresh install are in `brand.config.json`.
- **Privacy** (Quebec Law 25 / GDPR): a privacy page is created for you (edit it in Admin > Pages). Members can download or delete their own data from their profile. No trackers, one login cookie.
- **More modules** (games and more) are separate repos in https://github.com/GuildOP. See [docs/modules.md](docs/modules.md) to write your own.
- **Run on your own computer** to hack on it: `cp dev.env.example .env`, `npm ci`, `npm run dev`, then open http://localhost:5173/api/dev/login?as=admin (sign-in without Discord, development only).

## Problems?
- *Bot is offline, log says "disallowed intents"*: Developer Portal > Bot > turn on **Server Members Intent**.
- *"Invalid redirect_uri" when signing in*: the redirect in step 3 must match `https://YOUR-DOMAIN/api/auth/callback` exactly.
- *Site does not load over HTTPS*: wait a minute after setup, and check the Cloudflare record is **DNS only** and points to your IP. `sudo journalctl -u caddy -n 50`.
- *"You must be a member of our Discord server"*: you must be in the server whose ID is `GUILD_ID`.

## Let Claude do it
Do you use Claude Code (or another AI assistant with a terminal)? Open it on the server and paste this:

```text
Install GuildOP on this Ubuntu server by following https://github.com/GuildOP/guildop (README.md, section "Install"), exactly as written.
I am the "bot" user with sudo. Do steps 4 and 5 for me: clone the repo, run scripts/install.sh, then scripts/setup.sh.
Ask me for these values, one at a time, and never print the secret ones back: my domain, Discord Application ID, Client Secret, Bot Token, Server ID.
If a step fails, read the error, fix the cause, and continue. Do not change anything outside the guildop folder, /etc/caddy and the guildop service.
When it is done, run `node scripts/check.mjs` and `systemctl status guildop`, and tell me what to click next.
```

## License
MIT. Made for communities that want to own their home.

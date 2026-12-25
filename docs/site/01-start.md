# Getting started

GuildOP is a Discord bot with a website, built for **one server**. It is free and open source (MIT). This page takes you from nothing to a working bot.

## What you need

- A Discord server where you are the owner or an admin.
- A small Linux server (Ubuntu) and a domain name, or a [hosted instance](https://guildop.xyz/host) if you would rather not run one.
- About ten minutes.

## 1. Create the Discord application

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and create an application.
2. In **Bot**, turn on **Server Members Intent**. Copy the bot token.
3. In **OAuth2**, copy the client ID and the client secret. Add this redirect URL: `https://YOUR-DOMAIN/api/auth/callback`.
4. Invite the bot to your server with the `bot` and `applications.commands` scopes and the **Administrator** permission, or the permissions your modules list.

## 2. Install

On the server, as a normal user with sudo:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

The setup asks for your domain and the Discord values, writes `.env`, builds the website and starts the service. HTTPS is set up for you.

## 3. First steps

1. Open your site and sign in with Discord. You must be a member of the server.
2. Open **Dashboard**. Admins are people with the Administrator or Manage Server permission in your Discord server, plus any IDs in `ADMIN_USER_IDS`.
3. Go to **Modules** and turn on what you want: welcome messages, auto roles, levels, moderation.
4. Go to **Site** to set the name, tagline and language, and **Appearance** for colors and layout.
5. Write your home page text in **Site**, and add pages and news.

## Keeping it up to date

```bash
cd ~/guildop && bash scripts/update.sh
```

It backs up the database, pulls the latest version, rebuilds and restarts. Read the [changelog](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md) first if you want to know what changes.

## Where to go next

- [The dashboard](/docs/admin)
- [Commands](/docs/commands)
- [Modules](/docs/modules)
- [Settings in .env](/docs/config)

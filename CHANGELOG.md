# Changelog

## 1.8.0

Everyone has to sign in to the website once more after this update: the session cookie changed name.

- **31 new modules** in the store: anti-nuke, anti-raid, word filter, honeypot, ban appeals, role backup, role actions, forms, voice support, temporary voice, invites, activity, confessions, custom commands, word triggers, counter channels, server builder, cross-server roles, Twitch, Kick, GitHub, free games, patch notes, FiveM, RedM, AMP, esport teams, mini-games, Bastion, Farm and Mechanic. The store shows when an update is available and can erase a module's data when you remove it.
- **Privacy (Quebec Law 25)**: `/privacy`, a policy written from the modules that are on, automatic erasure after a delay, export and erasure that cover every module, an incident register and an Admin, Privacy page.
- **Security**: API keys are encrypted at rest and masked in the panel, modules can no longer reach private addresses, an admin cannot hand out a role above their own, moderation commands respect the role order, stricter protection against requests from other sites, visitor addresses cannot be forged, HSTS and `__Host-` cookies.
- **Speed**: settings and module states stay in memory, one listener per Discord event, commands are sent to Discord only when they change, prepared statements are reused, and the admin and docs pages load on demand.
- **Backups**: the database is copied every day, and the owner of the Discord server can download it from Admin, Privacy. A cron job for `scripts/backup.mjs` is no longer needed.
- The panel warns when the bot lacks a permission a module needs, with a link to fix it. New field types: `secret`, `voice`, `voices`.
- A new home page, a skip link, keyboard access to module settings and reduced motion.
- Module API: `http`, `posts`, `send`, `dynamicCommands`, `userData`, `tables`, `thirdParties`, `onErase`. Older modules keep working.
- `npm test` runs every module on a pretend Discord and checks the website's security.


## 1.7.0

- Restart now restarts only the bot: modules are reloaded from disk and the website keeps answering.
- Modules are managed from the panel, not with slash commands. A module can list panel actions (post a panel, start a giveaway, create a poll) and the panel shows them at the top of its settings.
- Components V2 for modules: a small helper (v2) gives modules cards, sections, galleries and buttons.
- New field types in module settings: dropdown, color, single role, repeatable lists, and tabs.
- The Modules page uses compact tiles with search.
- Welcome, Levels and Auto roles got more options (card style, banner, role ping, boosts, delay, leaderboard post).

## 1.6.0

- New built-in Logging module: every entry of Discord's audit log is posted in the right one of seven log channels, plus message edits and deletes with their text, joins, leaves and voice activity. One click in Admin, Modules creates the private LOGS category and the channels. The bot now also uses the Guild Moderation and Guild Voice States intents (neither needs approval).
- The Modules page has a new look with colored tags, clear collapsibles, filters and expand all.

## 1.5.0

- Docs: "Let Claude or ChatGPT set it up for you!", a complete prompt that walks an AI assistant through the whole install. Code blocks in the docs now have a Copy button.
- Built-in documentation: a Docs page on every site with seven guides in English and French (getting started, admin panel, commands, modules, GitHub in Discord, settings, troubleshooting). The pages are markdown files in docs/site.
- New README screenshots.

## 1.4.0

- Say hello: a new install sends one message (random id, version, server name, member count) to the GuildOP community the first time it is online. Documented in the README, off with ANNOUNCE_INSTANCE=0.

## 1.3.0

- GitHub in Discord: commits, merged pull requests and releases are posted as embeds through a signed webhook. Setup is in docs/github.md.

## 1.2.0

- New website design with dark, semi-dark and light modes, color presets, layouts, corners and fonts. Owners choose the default, visitors pick their own.
- Admin turned into a dashboard with an Appearance page.
- Module store: install official add-ons from the admin, with clear setup steps.
- Modules can now handle buttons, menus and forms, and run background jobs.
- Editable home page content.

## 1.1.0
- Replaced the forum with a **staff page** built from the roles you pick.
- The blog is now **News**, and you can rename it. Rename the staff page too.
- **Channel feeds**: show a Discord channel's latest messages on the home page, the news page or their own page.
- **Embed editor**: live preview, templates, fields, link buttons, several embeds, JSON, import and edit of messages the bot sent. `/embed` and a right-click action open it.
- Fixed a blank page on Linux (static file headers).

## 1.0.0
- First release: bot modules (welcome, auto roles, levels, moderation), website, member profiles, blog, pages, admin panel, install scripts.

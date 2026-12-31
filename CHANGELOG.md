# Changelog

## 1.10.0

- **Bot language**: a page of the dashboard to pick what the bot speaks, apart from the website. Its messages, menus and commands change, with the panels already posted and the ready-made texts you did not edit.
- It can stay in that language for everyone, or follow the Discord of each person like before.

## 1.9.5

- Fixed: the module store could not install anything on a hosted bot.
- When an installation fails, the store says why.

## 1.9.4

- Fixed: Dashboard, Modules went blank on a Discord server that has its own emojis.
- A page that fails now shows a message and a button to reload it, not a blank screen.

## 1.9.3

- **Move your settings**: Admin, Modules has a file with the settings of every module and your embeds. Open it on another GuildOP of the same Discord server, and it starts the same way. The missing modules are installed. Passwords and API keys are not in the file.
- **Trial mode**: with `TRIAL_DAYS=7` in `.env`, anyone can invite the bot to their server for 7 days. It says when it leaves, then erases everything about that server. guildop.xyz uses it.
- An admin of a second server only sees the parts of the dashboard they can use.

## 1.9.2

- **Hosted bots update themselves**: GuildOP and its modules, a few minutes after each release, with a copy of the database first and a way back when something fails.
- **Modules can update themselves** on your own server too: set `AUTO_UPDATE=1` in `.env`.
- **Pages have a builder**: banner, cards with prices, buttons, pictures, questions and answers, video, highlighted note and Discord invite, with a preview. **Kits** give a whole page to start from: merch store, all our links, partners, join the team, event, support us. Pages you already wrote stay as they are.
- **A menu entry can open another website**, like your store.
- **The guides of GuildOP are no longer on your site**: it is the site of your server. Read them at https://guildop.xyz/docs. To keep them, set `SHOW_DOCS=1` in `.env`.
- **GitHub in Discord**: a commit pushed to two branches is posted once.
- `/api/health` says if the site and the bot are online, and which version runs.

## 1.9.1

After the update, run `npm install` and `npm run build`, then update your modules from the store.

- **The guides are in all 15 languages**, and so are the 45 modules of the store: names, settings, commands, buttons and answers.
- **AI setup**: the prompt asks the assistant to talk to you in your language.
- The **Suggestions** button next to a text field is now called **Text suggestions**: it had the same name as the Suggestions module, and some languages showed the wrong word.
- **Module API**: a module can bring its own languages in a `locales.json` file.

## 1.9.0

After the update, run `npm install` and `npm run build`. The bot asks for a few new permissions (polls, events, webhooks, nicknames, private threads): Dashboard, Modules shows a link when one is missing.

- **New settings form**, for every module: a live preview of the Discord message, ready-made settings, an emoji picker with your server's emojis, lengths of time in the unit you want, lists you can drag, copy and reorder, limits shown before you save, clear error messages, and a warning before you leave without saving. Help texts of checkboxes are now visible.
- **Look of the bot**: its own name, picture, banner and bio in each server, and one color for every module. **Starter packs** in the store.
- **Everyday commands** (new built-in module, off until you turn it on): `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report` (and right-click a message) and `/say` with a card, a picture and another name.
- **Moderation**: `/unban`, `/untimeout`, `/purge`, `/slowmode`, `/lock`, `/unlock`, `/note`, `/nick`, `/case`, right-click Warn and History, temporary bans, automatic sanctions after a number of warnings, and ready-made reasons. `/timeout` takes a length like `1h30` instead of minutes.
- `/xp` to give, remove or set XP.
- **Logging**: one channel for each of the 12 types of log. The setup asks for the category, who can read and which channels to make, and you can pick your own channels. Changed permissions are named, and a `/ban`, `/kick` or `/timeout` shows the moderator in place of the bot. Your settings stay as they are.
- **Tickets**: one button makes the category, the channel with its panel and a private log. **Dashboard, Tickets** lists the open tickets, the closed ones and the transcripts: read them live, answer, change the type, the priority or who handles them, write staff notes, close and restore. Staff who are not admins get this page too, and nothing else. Transcripts are kept 30, 60, 90 or 365 days or forever, and the member gets the link by private message. `/ticket` opens private threads under the panel, and the staff sees them without being pinged.
- **Verification**: one button makes the channel and the roles, and newcomers see nothing else until they verify. Members who are already here keep everything. New check: a random code to copy.
- **Anti-raid**: one alert that stays up to date, a button to ban a whole wave, points for suspicious accounts, and `/lockdown` to close the server and open it again with the same rules.
- **Ban appeals**: `/ban` can offer the appeal by private message, without a second server. Votes can have a time limit, a vote can be taken back, and one button lifts a ban made by mistake.
- The **Create** buttons put every log channel in the category of the logs, each with its own name.
- **Auto roles** can wait until the member accepts the rules of the server.
- Fixed: a temporary ban that could not end held back the next ones, and temporary bans did not end while Moderation was off. `/unlock` left the rule made for the bot in the channel.
- **Languages**: the bot answers each member in the language of their Discord, or the one they pick with `/settings`. Messages for everyone stay in the language of the site.
- **15 languages** for the bot, the website and the dashboard: English, French, Spanish, Brazilian Portuguese, German, Italian, Dutch, Polish, Turkish, Russian, Japanese, Korean, Simplified Chinese, Vietnamese and Indonesian. Each one is a single file in `locales/`: `npm run locales -- add sv Svenska` starts a new one and `npm run locales` shows what is missing. The guides and the modules of the store stay in English and French.
- **Your own texts in several languages**: the site settings, the pages and the news have a language menu. Each language you fill gets its own address (`/de/...`), its own title and description, and its place in the sitemap for search engines.
- **Create buttons**: a module can make the channels and roles it needs, one by one or all at once, from its settings.
- **Suggestions**: ready-made texts for the site, the pages, the news and the messages of the modules, in the language of the text.
- **Admin is now called Dashboard**, with a new icon.
- Fixed: tables in the guides were crushed on small screens, some pages were wider than a phone, and the menu now folds behind a button when its words do not fit.
- **Accessibility**: high contrast, bigger text, letters for dyslexia and no animation on the website; image descriptions and optional simple text (no bars made of symbols) in Discord.
- **Module API**: `shared`, `v2.form`, `v2.answers`, `v2.fold`, `v2.more`, `v2.bar`, image descriptions, `preview`, `previews`, `presets`, `memberLanguage`, field types `emoji` and `image`, `unit` and `suggest`, `can`, `logChannel`, `direct`, `beforeBan`, `desk` and `save` in actions. Older modules keep working.
- Fixed: a custom command with the name of a module's command disappeared without a word. Yours now wins and the panel tells you.
- Signing in brings you back to the page you came from.
- Fixed: the store offered an older version as an update when the installed module was ahead of it.
- **Look of the website**: buttons, switches, the admin menu and the save bar have the shape and colors of the ones in Discord.
- discord.js 14.29.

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

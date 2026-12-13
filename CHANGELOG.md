# Changelog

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

# The dashboard

Everything about your bot and website is managed from **Dashboard** in the top bar. Only admins of your Discord server see it.

## Modules

Each feature is a module you can turn on or off and configure with a form. Channels and roles are picked from lists. A lock next to a role means the role is above the bot's own role: in Discord, drag the **GuildOP** role above the roles it must give.

The channel or role does not exist yet? **Create** next to a list makes it on your server and picks it for you. **Create everything** at the top of a module makes all the channels and roles that module still needs, and shows you the list first. Channels meant for the staff are private.

**Text suggestions** under a message field gives you ready-made texts, in the language of your site. Pick one, then change what you want.

## Module store

Install more modules from the official catalog with one click. Each one shows its commands, the bot permissions it needs and its setup steps before you install. After installing, restart the bot (the store tells you when) and turn the module on in **Modules**. See [Modules](/docs/modules).

## Appearance

Pick the default mode (dark, semi-dark or light), a color preset or your own accent, the layout (top bar or side bar), corner roundness, font and hero style. Visitors can still switch mode for themselves.

## Site

The site name, tagline, description, footer, language, the Discord invite link, the staff page and member list settings. The **home page text** is written here in Markdown.

## Languages

The website and the bot speak 15 languages, and [adding one](https://github.com/GuildOP/guildop/blob/main/docs/translate.md) takes a single file. Your own texts (home page, pages, news, module messages) stay as you wrote them. To have them in another language too, pick that language at the top of **Site**, **Pages** or **News** and type the translation. What you leave empty shows your original text.

Every language has its own address (`/de/`, `/es/`…), so search engines can find your site in each of them.

## Embeds

A visual editor for rich Discord messages, with live preview, templates, fields, link buttons and several embeds per message. Post to a channel, or import a message the bot sent and edit it. In Discord, `/embed` or the right-click action **Edit in GuildOP** opens it too.

## Feeds

Show the latest messages of a public Discord channel on your home page, on the news page or on a page of its own. Only channels everyone can read are offered, so private channels never leak. To show messages written by people, turn on `MESSAGE_CONTENT` (see [Settings](/docs/config)).

## News and Pages

News posts and custom pages are written in Markdown, including tables and code blocks. You can rename the news section and the staff page.

## Members and privacy

Members sign in with Discord and get a profile. From their profile they can download or delete their own data. A privacy page is created for you; edit it in **Pages** if you change what you collect.

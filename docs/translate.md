# Translate GuildOP

Every language is one file in `locales/`. Nothing else has to change: the website, the bot, the slash commands and the search engine tags pick it up at the next start.

## Fix a translation

Open `locales/<code>.json`, change the text on the right, keep the part on the left. It is the English sentence, and the code looks it up.

```json
"Save": "Speichern",
"{n} members": "{n} Mitglieder",
```

- Keep what is between braces (`{n}`, `{user}`) and between backquotes exactly as it is.
- An empty text (`""`) shows English. You can translate a little at a time.
- Discord refuses names of buttons over 80 characters and descriptions of commands over 100.

## Add a language

```bash
npm run locales -- add sv Svenska
```

This writes `locales/sv.json` with every sentence, empty. Fill it, then restart. The code is the one of the [languages of Discord](https://discord.com/developers/docs/reference#locales) when it has one, so members get it by themselves.

## What is in a file

| Part | What it is |
| --- | --- |
| `language` | The name of the language, the Discord codes it answers to, and `"dir": "rtl"` when it is written from right to left |
| `site` | The words of the website |
| `text` | The sentences of the bot, of the dashboard and of the privacy page |
| `commands` | The names of slash commands and right-click actions (small letters, no spaces for slash commands) |
| `content` | The ready-made texts offered to admins: tagline, description, home page, pages and news |

## Check it

```bash
npm run locales            # adds new sentences to every file, shows how much is translated
npm run locales -- check   # changes nothing, fails when a file is out of step
npm test                   # also looks for lost {placeholders} and texts that are too long
```

Then open a pull request with your file. A partial translation is welcome.

## Documentation pages

The guides at https://guildop.xyz/docs are in `docs/site/`. `01-start.md` is English, `01-start.fr.md` is French: add `01-start.sv.md` for Swedish. A page that is not translated shows English, and `npm test` lists the ones that are missing.

## Modules of the store

The store has its own files, `locales/<code>.json` in [guildop-modules](https://github.com/GuildOP/guildop-modules), with the English sentence on the left. After a change, run `node scripts/build-index.mjs` there: it gives each module its share (`<module>/locales.json`), and GuildOP reads it when the module is installed. English shows when a sentence is missing.

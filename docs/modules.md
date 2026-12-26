# Writing a module

Needs GuildOP 1.8.0 or newer; what is marked **1.9** needs 1.9.0. The [official modules](https://github.com/GuildOP/guildop-modules) are all written this way: copy a small one such as `cashtags` and change it.

A module is a folder in `data/modules/` with two files.

## module.json

```json
{
  "name": "hello",
  "version": "1.0.0",
  "api": 1,
  "category": "community",
  "author": "You",
  "title": { "en": "Hello", "fr": "Bonjour" },
  "description": { "en": "…", "fr": "…" },
  "commands": ["/hello"],
  "botPermissions": ["Send Messages"],
  "intents": [],
  "setup": { "en": ["Step 1"], "fr": ["Étape 1"] }
}
```

`botPermissions` uses the names Discord shows. The panel warns the admin when the bot lacks one.

## index.js

```js
export default ({ z, discord, client, db, tr, fill, now, v2, http, posts, send, config }) => ({
  schema: z.object({ channel: z.string().nullable().default(null) }),
  fields: [{ key: 'channel', type: 'channel', label: { en: 'Channel', fr: 'Salon' } }],
  events: { async guildMemberAdd({ cfg, guildId }, member) { await send(guildId, cfg.channel, { content: tr({ en: 'Hello', fr: 'Bonjour' }) }); } },
});
```

Never import GuildOP files or packages: everything comes from the argument, so the module keeps working across updates.

| Given to you | What it is |
| --- | --- |
| `z`, `discord`, `client` | zod, discord.js and the connected client |
| `db` | `run`, `get`, `all`, `tx` on the SQLite database. Always pass values as parameters |
| `tr({ en, fr, de… })`, `fill(text, vars)` | The right language, English when a translation is missing, and `{placeholders}` |
| `now()` | Seconds since 1970 |
| `shared(fn)` | **1.9** Wraps a function that builds a message for a whole channel. See `memberLanguage` |
| `v2` | Cards: `card`, `text`, `section`, `row`, `button`, `sep`, `thumb(url, alt)`, `gallery(url or { url, alt, spoiler })`, `msg`, `hex`. **1.9**: `fold` (sections that open), `more` (the ⋯ menu), `bar` (hidden for people who want simple text: write the number too), `form` and `answers` |
| `http.json(url, options)`, `http.request(url, options)` | The only safe way to call the internet: no private addresses, no redirects, a time limit and a size limit |
| `posts.publish(guildId, slot, channel, payload)`, `posts.refresh(guildId, slot, payload)` | A message the module keeps up to date |
| `send(guildId, channelId, payload)` | Sends, or returns `null` when it cannot. Never throws |
| `can` | **1.9** What this GuildOP offers on top of 1.8: `'dm'`, `'save'`, `'beforeBan'`, `'desk'`. Look before you use one: `can = []`, then `if (can.includes('save'))` |
| `logChannel(guild, name, roles)` | **1.9** A private log channel in the category of the logs, found again by its name. `roles` read it, or every role that moderates |
| `config` | `publicUrl`, `guilds`, `mainGuild` |

| You can return | What it does |
| --- | --- |
| `schema`, `fields` | The settings (every key needs a default) and the form that edits them |
| `events` | discord.js events, run only where the module is on: `({ cfg, guildId }, ...args)` |
| `commands` | `[{ data, execute(interaction, { cfg }), autocomplete? }]`, slash or right-click |
| `dynamicCommands(cfg)` | Commands built from the settings |
| `interactions(interaction, { cfg, args })` | Buttons, menus and forms whose id starts with `<module>:` |
| `direct(interaction, { cfg, args, guildId })` | **1.9** The same in private messages, for ids that start with `<module>:dm:<server id>:` |
| `beforeBan({ cfg, guildId }, guild, user, reason)` | **1.9** Runs just before `/ban`, while the bot can still write to the person |
| `desk` | **1.9** Only for the module `tickets`: `guilds`, `list`, `get` and `act`, behind Dashboard, Tickets and the page `/t/tickets/<id>`. Each one gets `{ userId, adminOf }` and gives `null` when this person may not. **You check who may read and act** |
| `jobs` | `[{ every: 60_000, run({ cfg, guildId }) }]`. **1.9** `always: true` also runs with the module off |
| `actions` | Buttons in the panel: `{ key, label, help, channel, fields, run({ cfg, guild, guildId, channel, body, publish }) }`. Return `{ message }` to say something. **1.9** `preview: true` shows the message it publishes beside the form: only for actions that do nothing but call `publish()`. **1.9** `save(changes, on)` changes the settings, for a button that sets everything up, and `publish(payload, slot, channel)` posts where you want |
| `memberLanguage: true` | **1.9** `tr` uses the language of the person who pressed the button or typed the command. Messages that everyone reads must then be built inside `shared()` |
| `presets` | **1.9** `[{ key, label, help?, config }]`: ready-made settings, merged into the form. Nothing is saved until the admin saves |
| `previews({ cfg, guild, member })` | **1.9** `[{ label, payload }]`: messages drawn beside the form. Build them, never send or store anything |
| `migrations` | SQL, one entry per version of your tables. Never edit an entry that was published |
| `userData` | **Required if a table holds a member's ID.** See below |
| `tables` | Every table you create, so "Remove and erase its data" can drop them |
| `thirdParties` | `[{ en, fr }]`: services that receive personal information, shown on the privacy page |
| `onErase(userId, guildId)` | When erasing rows is not enough |

Field types: `text`, `textarea`, `number`, `bool`, `color`, `select`, `role`, `roles`, `channel`, `channels`, `voice`, `voices`, `category`, `rewards`, `list`, `group`, `secret`, and in **1.9** `emoji` and `image`. A `number` with `unit: 's'`, `'m'`, `'h'` or `'d'` becomes a length of time, `suggest: ['1h', '1d']` adds quick choices under a text, and `{variables}` written in `help` become buttons. Limits (`min`, `max`, length) are read from your schema. A `secret` is encrypted in the database and never sent back to the browser.

## Forms

```js
i.showModal(v2.form('hello:save', 'Tell us', [
  { id: 'name', label: 'Name', max: 60 },
  { id: 'side', type: 'choice', label: 'Your side', options: ['Police', 'Mechanic'] },
  { id: 'proof', type: 'file', label: 'Picture', types: ['image'], required: false },
]));
// then in interactions, when i.isModalSubmit():
const { name, side, proof } = v2.answers(i);
```

Types: `short`, `long`, `choice`, `choices`, `yesno`, `list`, `user`, `role`, `channel`, `file`, `color`. Five questions at most.

To keep a module working on 1.8, take new things with a fallback: `({ v2, shared = (f) => f })` and `if (v2.form) …`.

## Personal information

Quebec's Law 25 gives people the right to see and erase what you keep about them. GuildOP does it for you if you declare it:

```js
userData: [{ table: 'hello', column: 'user_id', onDelete: 'delete', label: { en: 'Your greetings', fr: 'Tes salutations' } }],
tables: ['hello'],
```

`onDelete` is `delete` (default), `anonymize` (the row stays, the ID becomes `0`) or `keep`. With `keep`, add `keep: { en: 'why', fr: 'pourquoi' }`. Use `hide: ['column']` for columns that name someone else. Give your tables a `guild_id` column, so that leaving one server only erases what belongs to it.

## Checks to keep in mind

- A button id can be sent by anyone who can see the message. Check the role or permission again in `interactions`.
- Discord refuses a message with more than 40 components or 4000 characters of text.
- `npm test` loads every module found in `../guildop-modules`, runs its commands, clicks its buttons and reports what breaks. Set `MODULES_REPO` to test another folder.

## Built-in modules

A module that ships with GuildOP is one file in `server/modules/`, listed in `server/modules/index.js`. It returns the same object, with `name`, `title` and `description` in it.

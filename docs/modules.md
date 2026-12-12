# Writing a module

A module is one file in `server/modules/`. Copy `welcome.js`, then list your file in `server/modules/index.js`.

```js
export default {
  name: 'hello',                                   // unique, lowercase
  title: { en: 'Hello', fr: 'Bonjour' },           // shown in the admin panel
  description: { en: '…', fr: '…' },
  schema: z.object({ channel: snowflake.nullable().default(null) }),   // validates and defaults the settings
  fields: [{ key: 'channel', type: 'channel', label: { en: 'Channel', fr: 'Salon' } }],  // builds the admin form
  events: { async guildMemberAdd({ cfg, guildId }, member) {} },       // discord.js events, run only when enabled
  commands: [{ data: new SlashCommandBuilder()…, async execute(interaction, { cfg }) {} }],
};
```

Field types: `bool`, `text`, `textarea`, `number`, `channel`, `channels`, `roles`, `rewards`.
The admin panel shows the module automatically. Slash commands are registered per guild when the module is turned on.
Bot messages use `tr({ en, fr })` from `server/i18n.js`.

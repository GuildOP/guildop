import { ActionRowBuilder, ApplicationCommandType, ButtonBuilder, ButtonStyle, ContextMenuCommandBuilder, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { z } from 'zod';
import { config } from '../config.js';
import { get, run } from '../db.js';
import { client } from '../discord.js';
import { fromMessage } from '../embeds.js';
import { tr } from '../i18n.js';
import { now } from '../util.js';

const link = (path, label) => new ActionRowBuilder().addComponents(new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel(label).setURL(`${config.PUBLIC_URL}${path}`));

export default {
  name: 'embeds',
  defaultEnabled: true,
  title: { en: 'Embed editor', fr: "Éditeur d'embeds" },
  description: { en: 'Adds /embed and a right-click action to open the visual embed editor. The editor itself is in the admin panel.', fr: "Ajoute /embed et une action clic droit pour ouvrir l'éditeur d'embeds. L'éditeur est dans le panneau admin." },
  schema: z.object({}),
  fields: [],
  commands: [
    {
      data: new SlashCommandBuilder().setName('embed').setDescription('Open the embed editor').setDescriptionLocalizations({ fr: "Ouvrir l'éditeur d'embeds" })
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).setContexts(0),
      async execute(i) {
        await i.reply({ content: tr({ en: 'Build, send and edit embeds here:', fr: 'Crée, envoie et modifie des embeds ici :' }), components: [link('/admin/embeds', tr({ en: 'Open the editor', fr: "Ouvrir l'éditeur" }))], flags: 64 });
      },
    },
    {
      data: new ContextMenuCommandBuilder().setName('Edit in GuildOP').setNameLocalizations({ fr: 'Modifier dans GuildOP' }).setType(ApplicationCommandType.Message)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).setContexts(0),
      async execute(i) {
        const msg = i.targetMessage;
        if (msg.author.id !== client.user.id) {
          return i.reply({ content: tr({ en: 'I can only edit my own messages.', fr: 'Je peux seulement modifier mes propres messages.' }), flags: 64 });
        }
        let row = get('SELECT id FROM embeds WHERE guild_id = ? AND message_id = ?', i.guildId, msg.id);
        if (!row) {
          const payload = fromMessage(msg);
          const id = run('INSERT INTO embeds (guild_id, name, channel_id, message_id, payload, created_by, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)', i.guildId, `Imported ${msg.id}`, msg.channelId, msg.id, JSON.stringify(payload), i.user.id, now()).lastInsertRowid;
          row = { id: Number(id) };
        }
        await i.reply({ content: tr({ en: 'Ready to edit:', fr: 'Prêt à modifier :' }), components: [link(`/admin/embeds/${row.id}`, tr({ en: 'Open in the editor', fr: "Ouvrir dans l'éditeur" }))], flags: 64 });
      },
    },
  ],
};

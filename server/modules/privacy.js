import { AttachmentBuilder, SlashCommandBuilder } from 'discord.js';
import { z } from 'zod';
import { config } from '../config.js';
import { tr } from '../i18n.js';
import { eraseUser, exportUser } from '../privacy.js';
import { siteSettings } from '../settings.js';
import { v2 } from '../v2.js';

// /privacy: anyone in the server can read the policy, get a copy of their data and erase it, without ever
// signing in on the website. Quebec Law 25 gives them these rights.
const card = (md, buttons) => v2.msg(v2.card({ parts: [v2.text(md), ...(buttons ? [v2.row(buttons)] : [])] }), { ephemeral: true });

export default {
  name: 'privacy',
  memberLanguage: true,
  title: { en: 'Privacy' },
  description: { en: 'Adds /privacy: members read the policy, download their data and erase it. Keep it on to respect Law 25.' },
  defaultEnabled: true,
  schema: z.object({}),
  fields: [],
  commands: [{
    data: new SlashCommandBuilder().setName('privacy').setDescription('See, download or erase what the bot knows about you').setContexts(0),
    async execute(i) {
      const s = siteSettings();
      const who = s.privacyOfficer ? `\n-# ${tr('Person in charge')} : ${s.privacyOfficer}${s.privacyEmail ? `, ${s.privacyEmail}` : ''}` : '';
      await i.reply(card(`## 🔒 ${tr('Your data')}\n${tr('Get a copy of everything our bot and website know about you, or erase it. Only you see this message.')}${who}`, [
        v2.button('privacy:export', tr('Download my data'), 'primary', '📦'),
        v2.button('privacy:ask', tr('Erase my data'), 'danger', '🗑️'),
        v2.button(`${config.PUBLIC_URL}/p/privacy`, tr('Read the policy')),
      ]));
    },
  }],
  async interactions(i, { args: [action] }) {
    if (action === 'export') {
      const file = new AttachmentBuilder(Buffer.from(JSON.stringify(exportUser(i.user.id), null, 2)), { name: 'my-data.json' });
      return i.reply({ files: [file], flags: 64 });
    }
    if (action === 'ask') {
      return i.update(card(`## 🗑️ ${tr('Erase my data?')}\n${tr('Your site account, profile, level and everything the modules keep about you are erased. This cannot be undone.')}`, [
        v2.button('privacy:erase', tr('Yes, erase everything'), 'danger'),
      ]));
    }
    if (action === 'erase') {
      const kept = eraseUser(i.user.id);
      const list = kept.map((k) => `- ${tr(k.about)}${k.why ? ` (${tr('for {why}', { why: tr(k.why) })})` : ''}`).join('\n');
      return i.update(card(`## ✅ ${tr('Erased')}\n${list ? `${tr('Kept, because we have a legitimate reason:')}\n${list}` : tr('We no longer hold anything about you.')}`));
    }
  },
};

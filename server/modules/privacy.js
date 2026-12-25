import { AttachmentBuilder, SlashCommandBuilder } from 'discord.js';
import { z } from 'zod';
import { config } from '../config.js';
import { tr } from '../i18n.js';
import { eraseUser, exportUser } from '../privacy.js';
import { siteSettings } from '../settings.js';
import { v2 } from '../v2.js';

// /privacy: anyone in the server can read the policy, get a copy of their data and erase it, without ever
// signing in on the website. Quebec Law 25 gives them these rights.
const T = (en, fr) => tr({ en, fr });
const card = (md, buttons) => v2.msg(v2.card({ parts: [v2.text(md), ...(buttons ? [v2.row(buttons)] : [])] }), { ephemeral: true });

export default {
  name: 'privacy',
  memberLanguage: true,
  title: { en: 'Privacy', fr: 'Confidentialité' },
  description: { en: 'Adds /privacy: members read the policy, download their data and erase it. Keep it on to respect Law 25.', fr: 'Ajoute /privacy : les membres lisent la politique, téléchargent leurs données et les effacent. À garder actif pour respecter la Loi 25.' },
  defaultEnabled: true,
  schema: z.object({}),
  fields: [],
  commands: [{
    data: new SlashCommandBuilder().setName('privacy').setNameLocalizations({ fr: 'confidentialité' }).setDescription('See, download or erase what the bot knows about you')
      .setDescriptionLocalizations({ fr: 'Voir, télécharger ou effacer ce que le bot sait de toi' }).setContexts(0),
    async execute(i) {
      const s = siteSettings();
      const who = s.privacyOfficer ? `\n-# ${T('Person in charge', 'Personne responsable')} : ${s.privacyOfficer}${s.privacyEmail ? `, ${s.privacyEmail}` : ''}` : '';
      await i.reply(card(`## 🔒 ${T('Your data', 'Tes données')}\n${T('Get a copy of everything our bot and website know about you, or erase it. Only you see this message.', 'Obtiens une copie de tout ce que notre bot et notre site savent de toi, ou efface-le. Toi seul vois ce message.')}${who}`, [
        v2.button('privacy:export', T('Download my data', 'Télécharger mes données'), 'primary', '📦'),
        v2.button('privacy:ask', T('Erase my data', 'Effacer mes données'), 'danger', '🗑️'),
        v2.button(`${config.PUBLIC_URL}/p/privacy`, T('Read the policy', 'Lire la politique')),
      ]));
    },
  }],
  async interactions(i, { args: [action] }) {
    if (action === 'export') {
      const file = new AttachmentBuilder(Buffer.from(JSON.stringify(exportUser(i.user.id), null, 2)), { name: 'my-data.json' });
      return i.reply({ files: [file], flags: 64 });
    }
    if (action === 'ask') {
      return i.update(card(`## 🗑️ ${T('Erase my data?', 'Effacer mes données ?')}\n${T('Your site account, profile, level and everything the modules keep about you are erased. This cannot be undone.', "Ton compte sur le site, ton profil, ton niveau et tout ce que les modules gardent sur toi sont effacés. C'est irréversible.")}`, [
        v2.button('privacy:erase', T('Yes, erase everything', 'Oui, tout effacer'), 'danger'),
      ]));
    }
    if (action === 'erase') {
      const kept = eraseUser(i.user.id);
      const list = kept.map((k) => `- ${tr(k.about)}${k.why ? ` (${T('for', 'pour')} ${tr(k.why)})` : ''}`).join('\n');
      return i.update(card(`## ✅ ${T('Erased', 'Effacé')}\n${list ? `${T('Kept, because we have a legitimate reason:', 'Conservé, pour une raison légitime :')}\n${list}` : T('We no longer hold anything about you.', 'Nous ne détenons plus rien sur toi.')}`));
    }
  },
};

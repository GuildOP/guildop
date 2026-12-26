import { PermissionFlagsBits as P } from 'discord.js';
import { all, get } from './db.js';
import { config } from './config.js';
import { BOT_PERMISSIONS, client } from './discord.js';
import { inLocale, speak, tr } from './i18n.js';
import { eraseGuild } from './privacy.js';
import { findModule, saveModule, syncCommands } from './modules/index.js';
import { getSetting, setSetting } from './settings.js';
import { v2 } from './v2.js';

// TRIAL_DAYS: anyone can invite this bot, for that many days. Then it says goodbye, leaves, and everything about that
// server is erased. The servers written in .env are not trials. The settings can be saved to a file first (transfer.js).

const HOUR = 3600_000;
const MAX = 50; // a bot that Discord has not verified stops at 100 servers, and this process has little memory
const HOSTING = 'https://guildop.xyz/host', GUIDE = 'https://guildop.xyz/docs/start';
// Useful at once, with no setup. The others wait for someone to choose a channel or a role.
const ON = ['essentials', 'moderation', 'levels', 'polls', 'giveaways', 'reminders', 'games'];

const { isTrial } = config;
const endOf = (guild) => guild.joinedTimestamp + config.TRIAL_DAYS * 24 * HOUR;
export const trialEnds = (guildId) => { const g = isTrial(guildId) && client.guilds.cache.get(guildId); return g ? Math.floor(endOf(g) / 1000) : null; };
export const trialInvite = () => `https://discord.com/oauth2/authorize?${new URLSearchParams({ client_id: config.DISCORD_CLIENT_ID, scope: 'bot applications.commands', permissions: BOT_PERMISSIONS })}`;

const inTheirs = (guild, fn) => inLocale(speak(guild.preferredLocale) ?? undefined, fn);

export const trialButtons = () => v2.row(
  v2.button(`${config.PUBLIC_URL}/admin/modules`, tr('Dashboard')),
  v2.button(HOSTING, tr('Get your own bot')),
  v2.button(GUIDE, tr('Host it yourself, free')));

// In the channel where Discord welcomes people, or the first one where the bot may write.
async function tell(guild, text) {
  const can = (c) => c?.isTextBased() && !c.isThread() && !c.isVoiceBased() && c.permissionsFor(guild.members.me)?.has([P.ViewChannel, P.SendMessages]);
  const channel = can(guild.systemChannel) ? guild.systemChannel : [...guild.channels.cache.filter(can).values()].sort((a, b) => a.rawPosition - b.rawPosition)[0];
  await channel?.send(inTheirs(guild, () => v2.msg(v2.card({ parts: [v2.text(text()), trialButtons()] })))).catch(() => {});
}

function forget(guildId) {
  const at = config.guilds.indexOf(guildId);
  if (at >= 0) config.guilds.splice(at, 1);
  setSetting('trialWarned', (getSetting('trialWarned') ?? []).filter((id) => id !== guildId));
  eraseGuild(guildId);
}

async function adopt(guild) {
  if (!config.guilds.includes(guild.id)) config.guilds.push(guild.id);
  inTheirs(guild, () => {
    for (const mod of ON.map(findModule)) if (mod && !get('SELECT 1 FROM module_config WHERE guild_id = ? AND module = ?', guild.id, mod.name)) saveModule(guild.id, mod, true, {});
  });
  // The member list of a very large server is left out, for the same reason.
  if (guild.memberCount <= 500) await guild.members.fetch().catch(() => {});
}

export async function onJoin(guild) {
  if (!isTrial(guild.id)) return;
  if (config.guilds.filter(isTrial).length >= MAX) {
    await tell(guild, () => `## ${tr('The trial is full')}\n${tr('Too many servers are trying GuildOP right now. Come back in a few days, or get your own bot.')}`);
    return void await guild.leave().catch(() => {});
  }
  await adopt(guild);
  await syncCommands(guild.id);
  await tell(guild, () => `## 👋 ${tr('Thanks for trying GuildOP!')}\n${tr('Type `/help` to see what I can do. Turn on tickets, anti-raid, verification and the rest in the dashboard.')}\n\n${tr('This is a trial: I leave {when} and erase everything about this server. Save your settings in the dashboard first, and your own bot starts with them.', { when: `<t:${trialEnds(guild.id)}:R>` })}`);
}

export async function checkTrials() {
  for (const guild of [...client.guilds.cache.values()].filter((g) => isTrial(g.id) && g.available)) {
    const left = endOf(guild) - Date.now();
    const warned = getSetting('trialWarned') ?? [];
    if (left <= 0) {
      await tell(guild, () => `## ${tr('The trial is over')}\n${tr('Thanks for trying GuildOP! I am leaving, and everything about this server is erased. You can invite me again, or get your own bot.')}`);
      // Discord did not answer: the next check tries again, and nothing is erased before the bot is out.
      if (await guild.leave().then(() => true, (e) => console.warn(`Trial ${guild.id}: ${e.message}`))) forget(guild.id);
    } else if (left <= 24 * HOUR && !warned.includes(guild.id)) {
      setSetting('trialWarned', [...warned, guild.id]);
      await tell(guild, () => `## ⏰ ${tr('The trial ends {when}', { when: `<t:${trialEnds(guild.id)}:R>` })}\n${tr('Save your settings now: dashboard, Modules, **Save my settings**. Your own bot starts with them.')}`);
    }
  }
}

// Called once, when the bot is online and before the commands are sent.
export async function startTrials() {
  if (!config.TRIAL_DAYS) return;
  // Removed while the bot was offline.
  for (const { guild_id: id } of all('SELECT DISTINCT guild_id FROM module_config')) if (isTrial(id) && !client.guilds.cache.has(id)) forget(id);
  for (const guild of client.guilds.cache.values()) if (isTrial(guild.id)) await adopt(guild);
  client.on('guildCreate', (g) => onJoin(g).catch((e) => console.warn(`Trial ${g.id}: ${e.message}`)));
  client.on('guildDelete', (g) => { if (isTrial(g.id)) forget(g.id); });
  const go = () => checkTrials().catch((e) => console.warn(`Trials: ${e.message}`));
  setTimeout(go, 60_000).unref();
  setInterval(go, HOUR).unref();
}

import { client } from './discord.js';

// Posts a message under another name and picture, with a webhook the bot owns, so its buttons keep working.
const hooks = new Map(); // channel -> webhook
async function hookOf(channel) {
  if (hooks.has(channel.id)) return hooks.get(channel.id);
  const mine = (await channel.fetchWebhooks()).find((h) => h.owner?.id === client.user.id && h.token) ?? await channel.createWebhook({ name: 'GuildOP', reason: 'Messages with their own name and picture' });
  hooks.set(channel.id, mine);
  return mine;
}
export async function sendAs(channel, payload, { name, avatar } = {}) {
  if (!name) return channel.send(payload);
  const home = channel.isThread() ? channel.parent : channel;
  // Discord refuses a webhook name with "discord" or "clyde" in it.
  const username = name.replace(/discord/gi, 'd1scord').replace(/clyde/gi, 'c1yde').slice(0, 80);
  const go = async () => (await hookOf(home)).send({ ...payload, username, ...(/^https:\/\//.test(avatar ?? '') ? { avatarURL: avatar } : {}), ...(channel.isThread() ? { threadId: channel.id } : {}) });
  try { return await go(); } catch (e) {
    // 10015: someone deleted the webhook. Make a new one, once.
    if (e.code !== 10015) throw e;
    hooks.delete(home.id);
    return go();
  }
}

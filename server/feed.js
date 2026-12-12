import { PermissionFlagsBits } from 'discord.js';
import { config } from './config.js';
import { client } from './discord.js';

const TTL_MS = 60_000;
const cache = new Map();

// Feeds only read channels that @everyone can see, so a private channel never leaks onto the site.
export const isPublicChannel = (ch) =>
  !!ch?.permissionsFor(ch.guild.roles.everyone)?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory]);

export const feedChannel = (channelId) => {
  const ch = client.guilds.cache.get(config.mainGuild)?.channels.cache.get(channelId);
  return ch?.isTextBased() && !ch.isThread() && !ch.isVoiceBased() && isPublicChannel(ch) ? ch : null;
};

const clean = (m) => (m.cleanContent ?? '').replace(/<a?:(\w+):\d+>/g, ':$1:');

export async function feedItems(feed) {
  const key = `${feed.channel_id}:${feed.limit_n}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  const ch = feedChannel(feed.channel_id);
  let value = { items: [], hidden: false };
  if (ch) {
    const msgs = [...(await ch.messages.fetch({ limit: feed.limit_n }).catch(() => new Map())).values()].filter((m) => !m.system);
    const items = msgs.map((m) => ({
      id: m.id,
      at: Math.floor(m.createdTimestamp / 1000),
      author: { name: m.member?.displayName ?? m.author.username, avatar: m.author.displayAvatarURL({ size: 64, extension: 'png' }) },
      content: clean(m),
      embeds: m.embeds.slice(0, 3).map((e) => ({ title: e.title, description: e.description, url: e.url, color: e.hexColor, image: e.image?.url ?? null, thumbnail: e.thumbnail?.url ?? null, author: e.author?.name ?? null, footer: e.footer?.text ?? null, fields: e.fields })),
      images: [...m.attachments.values()].filter((a) => a.contentType?.startsWith('image/')).slice(0, 4).map((a) => a.url),
      url: m.url,
    }));
    const shown = items.filter((i) => i.content || i.embeds.length || i.images.length);
    // Messages by other people look empty when the Message Content intent is off.
    value = { items: shown, hidden: items.length > 0 && shown.length === 0 };
  }
  cache.set(key, { at: Date.now(), value });
  return value;
}

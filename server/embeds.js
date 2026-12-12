import { z } from 'zod';
import { color, httpsUrl } from './util.js';

const url = httpsUrl.nullable().default(null);
const embed = z.object({
  author: z.object({ name: z.string().max(256), url, iconUrl: url }).nullable().default(null),
  title: z.string().max(256).default(''),
  url,
  description: z.string().max(4096).default(''),
  color: color.nullable().default(null),
  fields: z.array(z.object({ name: z.string().min(1).max(256), value: z.string().min(1).max(1024), inline: z.boolean().default(false) })).max(25).default([]),
  image: url,
  thumbnail: url,
  footer: z.object({ text: z.string().max(2048), iconUrl: url }).nullable().default(null),
  timestamp: z.boolean().default(false),
});

const size = (e) => (e.author?.name.length ?? 0) + e.title.length + e.description.length + (e.footer?.text.length ?? 0) + e.fields.reduce((n, f) => n + f.name.length + f.value.length, 0);

export const embedPayload = z.object({
  content: z.string().max(2000).default(''),
  embeds: z.array(embed).max(5).default([]),
  buttons: z.array(z.object({ label: z.string().trim().min(1).max(80), url: httpsUrl })).max(5).default([]),
}).refine((p) => p.embeds.every((e) => size(e) <= 6000), { message: 'An embed is over Discord\'s 6000 character limit' });

const hasBody = (e) => e.title || e.description || e.fields.length || e.image || e.thumbnail || e.author?.name || e.footer?.text;

// Saved payload -> what Discord's API accepts. Returns an error string when it cannot be sent.
export function toDiscord(p) {
  const embeds = p.embeds.filter(hasBody).map((e) => ({
    ...(e.author?.name && { author: { name: e.author.name, url: e.author.url ?? undefined, icon_url: e.author.iconUrl ?? undefined } }),
    ...(e.title && { title: e.title }),
    ...(e.url && { url: e.url }),
    ...(e.description && { description: e.description }),
    ...(e.color && { color: Number.parseInt(e.color.slice(1), 16) }),
    ...(e.fields.length && { fields: e.fields }),
    ...(e.image && { image: { url: e.image } }),
    ...(e.thumbnail && { thumbnail: { url: e.thumbnail } }),
    ...(e.footer?.text && { footer: { text: e.footer.text, icon_url: e.footer.iconUrl ?? undefined } }),
    ...(e.timestamp && { timestamp: new Date().toISOString() }),
  }));
  if (!p.content.trim() && embeds.length === 0) return { error: 'empty' };
  return {
    content: p.content,
    embeds,
    components: p.buttons.length ? [{ type: 1, components: p.buttons.map((b) => ({ type: 2, style: 5, label: b.label, url: b.url })) }] : [],
    allowedMentions: { parse: ['users', 'roles'] },
  };
}

// A message the bot already sent -> editor payload (used to import and edit older messages).
export function fromMessage(message) {
  const hex = (n) => (n == null ? null : `#${n.toString(16).padStart(6, '0')}`);
  const https = (u) => (typeof u === 'string' && u.startsWith('https://') ? u : null);
  const buttons = message.components.flatMap((row) => row.components ?? []).filter((c) => c.url).slice(0, 5).map((c) => ({ label: (c.label ?? 'Link').slice(0, 80), url: c.url }));
  return embedPayload.parse({
    content: message.content ?? '',
    embeds: message.embeds.slice(0, 5).map((m) => {
      const e = m.toJSON();
      return {
        author: e.author ? { name: e.author.name, url: https(e.author.url), iconUrl: https(e.author.icon_url) } : null,
        title: e.title ?? '', url: https(e.url), description: e.description ?? '', color: hex(e.color),
        fields: (e.fields ?? []).map((f) => ({ name: f.name, value: f.value, inline: !!f.inline })),
        image: https(e.image?.url), thumbnail: https(e.thumbnail?.url),
        footer: e.footer ? { text: e.footer.text, iconUrl: https(e.footer.icon_url) } : null,
        timestamp: !!e.timestamp,
      };
    }),
    buttons: buttons.filter((b) => b.url.startsWith('https://')),
  });
}

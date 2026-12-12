import { z } from 'zod';
import { PermissionFlagsBits } from 'discord.js';
import { all, get, run } from '../db.js';
import { canAdminGuild } from '../auth.js';
import { client } from '../discord.js';
import { adminGuard } from '../guards.js';
import { embedPayload, fromMessage, toDiscord } from '../embeds.js';
import { id as idSchema, now } from '../util.js';

const snowflake = z.string().regex(/^\d{17,20}$/);
const name = z.string().trim().min(1).max(80);

// The bot's own send permission in a text channel of that guild, or null.
function sendableChannel(guildId, channelId) {
  const ch = client.guilds.cache.get(guildId)?.channels.cache.get(channelId);
  const me = ch?.guild.members.me;
  const need = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks];
  return ch?.isTextBased() && !ch.isThread() && !ch.isVoiceBased() && me && ch.permissionsFor(me)?.has(need) ? ch : null;
}
const view = (r) => ({ id: r.id, guildId: r.guild_id, name: r.name, channelId: r.channel_id, messageId: r.message_id, updatedAt: r.updated_at });
const discordError = (reply, e) => reply.code(400).send({ error: 'discord', message: e.message });

export default async function embedRoutes(app) {
  const pre = { preHandler: [adminGuard] };
  // Loads a row and checks the caller may administer its guild.
  const owned = (req, reply) => {
    const { id } = z.object({ id: idSchema }).parse(req.params);
    const r = get('SELECT * FROM embeds WHERE id = ?', id);
    if (!r || !canAdminGuild(req.acc, r.guild_id)) return void reply.code(404).send({ error: 'not_found' });
    return r;
  };

  app.get('/api/admin/embeds', pre, async (req) =>
    all('SELECT * FROM embeds ORDER BY updated_at DESC').filter((r) => canAdminGuild(req.acc, r.guild_id)).map(view));

  app.get('/api/admin/embeds/:id', pre, async (req, reply) => {
    const r = owned(req, reply);
    return r && { ...view(r), payload: JSON.parse(r.payload) };
  });

  app.post('/api/admin/embeds', pre, async (req, reply) => {
    const d = z.object({ guildId: snowflake, name, payload: embedPayload }).parse(req.body);
    if (!canAdminGuild(req.acc, d.guildId)) return reply.code(403).send({ error: 'forbidden' });
    return { id: Number(run('INSERT INTO embeds (guild_id, name, payload, created_by, updated_at) VALUES (?, ?, ?, ?, ?)', d.guildId, d.name, JSON.stringify(d.payload), req.user.id, now()).lastInsertRowid) };
  });

  // Saves the draft. With apply: true the already-sent Discord message is edited too.
  app.put('/api/admin/embeds/:id', pre, async (req, reply) => {
    const r = owned(req, reply);
    if (!r) return;
    const d = z.object({ name, payload: embedPayload, apply: z.boolean().default(false) }).parse(req.body);
    if (d.apply) {
      const body = toDiscord(d.payload);
      if (body.error) return reply.code(400).send({ error: 'empty' });
      if (!r.message_id) return reply.code(400).send({ error: 'not_sent' });
      try {
        const msg = await client.guilds.cache.get(r.guild_id)?.channels.cache.get(r.channel_id)?.messages.fetch(r.message_id);
        if (!msg) return reply.code(404).send({ error: 'message_gone' });
        await msg.edit(body);
      } catch (e) {
        return discordError(reply, e);
      }
    }
    run('UPDATE embeds SET name = ?, payload = ?, updated_at = ? WHERE id = ?', d.name, JSON.stringify(d.payload), now(), r.id);
    return { ok: true };
  });

  app.post('/api/admin/embeds/:id/send', pre, async (req, reply) => {
    const r = owned(req, reply);
    if (!r) return;
    const d = z.object({ channelId: snowflake, payload: embedPayload }).parse(req.body);
    const body = toDiscord(d.payload);
    if (body.error) return reply.code(400).send({ error: 'empty' });
    const ch = sendableChannel(r.guild_id, d.channelId);
    if (!ch) return reply.code(400).send({ error: 'channel', message: 'The bot cannot post in that channel' });
    try {
      const msg = await ch.send(body);
      run('UPDATE embeds SET channel_id = ?, message_id = ?, payload = ?, updated_at = ? WHERE id = ?', ch.id, msg.id, JSON.stringify(d.payload), now(), r.id);
      return { ok: true, url: msg.url };
    } catch (e) {
      return discordError(reply, e);
    }
  });

  // Paste a link to one of the bot's own messages to edit it in the editor.
  app.post('/api/admin/embeds/import', pre, async (req, reply) => {
    const d = z.object({ link: z.string().max(200) }).parse(req.body);
    const m = d.link.match(/channels\/(\d{17,20})\/(\d{17,20})\/(\d{17,20})/);
    if (!m || !canAdminGuild(req.acc, m[1])) return reply.code(400).send({ error: 'invalid', issues: [{ path: 'link', message: 'Paste a Discord message link from one of your servers' }] });
    const existing = get('SELECT id FROM embeds WHERE guild_id = ? AND message_id = ?', m[1], m[3]);
    if (existing) return { id: existing.id };
    const msg = await client.guilds.cache.get(m[1])?.channels.cache.get(m[2])?.messages.fetch(m[3]).catch(() => null);
    if (!msg || msg.author.id !== client.user.id) return reply.code(400).send({ error: 'not_mine', message: 'I can only edit messages that I sent' });
    return { id: Number(run('INSERT INTO embeds (guild_id, name, channel_id, message_id, payload, created_by, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)', m[1], `Imported ${m[3]}`, m[2], m[3], JSON.stringify(fromMessage(msg)), req.user.id, now()).lastInsertRowid) };
  });

  app.delete('/api/admin/embeds/:id', pre, async (req, reply) => {
    const r = owned(req, reply);
    if (!r) return;
    if (req.query.deleteMessage === '1' && r.message_id) {
      await client.guilds.cache.get(r.guild_id)?.channels.cache.get(r.channel_id)?.messages.delete(r.message_id).catch(() => {});
    }
    run('DELETE FROM embeds WHERE id = ?', r.id);
    return { ok: true };
  });
}

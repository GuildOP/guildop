import { z } from 'zod';
import { all, get } from '../db.js';
import { config } from '../config.js';
import { client } from '../discord.js';
import { siteSettings } from '../settings.js';
import { leaderboard, statsHidden, statsOf } from '../modules/levels.js';
import { getModule, findModule } from '../modules/index.js';
import { page, person } from '../util.js';

const levelsOn = () => getModule(config.mainGuild, findModule('levels')).enabled;

export default async function memberRoutes(app) {
  // Members only, unless the owner made the directory public.
  const gate = async (req, reply) => {
    if (siteSettings().membersPublic) return;
    if (!req.user) return reply.code(401).send({ error: 'auth' });
    if (!(await req.access()).member) return reply.code(403).send({ error: 'members_only' });
  };
  const guild = () => client.guilds.cache.get(config.mainGuild);

  app.get('/api/members', { preHandler: gate }, async (req) => {
    const { q } = z.object({ q: z.string().max(40).optional() }).parse(req.query);
    const { p, size, offset } = page(req.query, 48);
    const g = guild();
    let list = g ? [...g.members.cache.values()].filter((m) => !m.user.bot) : [];
    if (q) list = list.filter((m) => m.displayName.toLowerCase().includes(q.toLowerCase()));
    list.sort((a, b) => b.roles.highest.position - a.roles.highest.position || a.displayName.localeCompare(b.displayName));
    const lv = levelsOn();
    return {
      total: list.length, page: p, pages: Math.max(1, Math.ceil(list.length / size)),
      items: list.slice(offset, offset + size).map((m) => ({
        ...person(m.id, config.mainGuild),
        topRole: m.roles.highest.id === g.id ? null : { name: m.roles.highest.name, color: m.roles.highest.hexColor },
        level: lv && !statsHidden(m.id) ? statsOf(config.mainGuild, m.id).level : null,
      })),
    };
  });

  app.get('/api/members/:id', { preHandler: gate }, async (req, reply) => {
    const { id } = z.object({ id: z.string().regex(/^\d{17,20}$/) }).parse(req.params);
    const m = guild()?.members.cache.get(id) ?? (await guild()?.members.fetch(id).catch(() => null));
    if (!m) return reply.code(404).send({ error: 'not_found' });
    const prof = get('SELECT bio, accent, links FROM profiles WHERE user_id = ?', id);
    const roles = [...m.roles.cache.values()].filter((r) => r.id !== m.guild.id).sort((a, b) => b.position - a.position).map((r) => ({ name: r.name, color: r.hexColor }));
    return {
      ...person(id, config.mainGuild),
      joinedAt: m.joinedTimestamp ? Math.floor(m.joinedTimestamp / 1000) : null,
      roles,
      bio: prof?.bio ?? '',
      accent: prof?.accent ?? null,
      links: prof ? JSON.parse(prof.links) : [],
      stats: levelsOn() && !statsHidden(id) ? statsOf(config.mainGuild, id) : null,
    };
  });

  app.get('/api/leaderboard', { preHandler: gate }, async () => {
    if (!levelsOn()) return { items: [] };
    return { items: leaderboard(config.mainGuild, 25).map((r) => ({ ...person(r.user_id, config.mainGuild), xp: r.xp, level: r.level, messages: r.messages })) };
  });
}

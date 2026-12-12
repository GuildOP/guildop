import { config } from '../config.js';
import { client } from '../discord.js';
import { siteSettings } from '../settings.js';
import { person } from '../util.js';

export default async function staffRoutes(app) {
  // The roles the owner picked, in order. A member is listed once, under their highest picked role.
  app.get('/api/staff', async (req, reply) => {
    const s = siteSettings();
    if (!s.staffPublic) {
      if (!req.user) return reply.code(401).send({ error: 'auth' });
      if (!(await req.access()).member) return reply.code(403).send({ error: 'members_only' });
    }
    const g = client.guilds.cache.get(config.mainGuild);
    if (!g) return { groups: [] };
    const seen = new Set();
    const groups = [];
    for (const roleId of s.staffRoles) {
      const role = g.roles.cache.get(roleId);
      if (!role) continue;
      const members = [...role.members.values()].filter((m) => !m.user.bot && !seen.has(m.id)).sort((a, b) => a.displayName.localeCompare(b.displayName));
      members.forEach((m) => seen.add(m.id));
      if (members.length) groups.push({ role: { id: role.id, name: role.name, color: role.hexColor === '#000000' ? null : role.hexColor }, members: members.map((m) => person(m.id, config.mainGuild)) });
    }
    return { groups };
  });
}

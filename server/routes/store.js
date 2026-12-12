import { z } from 'zod';
import { mainAdminGuard } from '../guards.js';
import { catalog, install, installedOnDisk, uninstall, validName } from '../installer.js';
import { loadErrors } from '../installed.js';
import { modules } from '../modules/index.js';

const BUILTIN = new Set(['embeds', 'welcome', 'autoroles', 'levels', 'moderation']);
const limit = { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } };

export default async function storeRoutes(app) {
  const pre = { preHandler: [mainAdminGuard] };
  const loaded = () => modules.filter((m) => m.installed).map((m) => m.name);
  // True when the folders on disk differ from what the running process loaded.
  const restartNeeded = () => {
    const disk = installedOnDisk().filter((n) => !loadErrors.some((e) => e.name === n)).sort().join();
    return disk !== loaded().sort().join();
  };

  app.get('/api/admin/store', pre, async (req, reply) => {
    let items = [];
    try { items = await catalog(); } catch (e) { return reply.code(502).send({ error: 'catalog', message: e.message }); }
    const onDisk = new Set(installedOnDisk());
    return {
      items: items.map((m) => ({ ...m, installed: onDisk.has(m.name), active: loaded().includes(m.name) })),
      errors: loadErrors,
      restartNeeded: restartNeeded(),
      canRestart: !!process.env.INVOCATION_ID,
      builtin: [...BUILTIN],
    };
  });

  app.post('/api/admin/store/:name/install', { ...pre, ...limit }, async (req, reply) => {
    const { name } = z.object({ name: z.string().max(40) }).parse(req.params);
    try { return { manifest: await install(name) }; } catch (e) { return reply.code(400).send({ error: 'install', message: e.message }); }
  });

  app.delete('/api/admin/store/:name', { ...pre, ...limit }, async (req, reply) => {
    const { name } = z.object({ name: z.string().max(40) }).parse(req.params);
    if (!validName(name) || BUILTIN.has(name)) return reply.code(400).send({ error: 'invalid' });
    uninstall(name);
    return { ok: true };
  });

  // Under systemd the service comes straight back (Restart=always).
  app.post('/api/admin/restart', { ...pre, ...limit }, async (req, reply) => {
    if (!process.env.INVOCATION_ID) return reply.code(400).send({ error: 'manual', message: 'Restart GuildOP yourself: sudo systemctl restart guildop' });
    setTimeout(() => process.exit(0), 300);
    return { ok: true };
  });
}

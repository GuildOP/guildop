import { z } from 'zod';
import { mainAdminGuard } from '../guards.js';
import { catalog, install, installedOnDisk, installedVersion, newer, uninstall, validName } from '../installer.js';
import { loadErrors } from '../installed.js';
import { modules } from '../modules/index.js';
import { restartBot } from '../bot.js';
import { eraseModule } from '../privacy.js';

const limit = { config: { rateLimit: { max: 60, timeWindow: '1 minute' } } };

export default async function storeRoutes(app) {
  const builtin = modules.filter((m) => !m.installed).map((m) => m.name);
  const pre = { preHandler: [mainAdminGuard] };
  const loaded = () => modules.filter((m) => m.installed).map((m) => m.name);
  // True when the folders on disk differ from what the running process loaded.
  const restartNeeded = () => {
    const disk = installedOnDisk().filter((n) => !loadErrors.some((e) => e.name === n)).sort().join();
    return disk !== loaded().sort().join() || modules.some((m) => m.installed && installedVersion(m.name) !== m.version);
  };

  app.get('/api/admin/store', pre, async (req, reply) => {
    let items = [];
    try { items = await catalog(); } catch (e) { return reply.code(502).send({ error: 'catalog', message: e.message }); }
    const onDisk = new Set(installedOnDisk());
    const running = new Map(modules.filter((m) => m.installed).map((m) => [m.name, m.version]));
    // What the next restart changes for a module.
    const pending = (n) => (onDisk.has(n) ? (!running.has(n) ? 'add' : running.get(n) !== installedVersion(n) ? 'update' : null) : running.has(n) ? 'remove' : null);
    return {
      items: items.map((m) => ({ ...m, installed: onDisk.has(m.name), active: running.has(m.name), pending: pending(m.name), update: onDisk.has(m.name) && newer(m.version, installedVersion(m.name)) })),
      errors: loadErrors,
      restartNeeded: restartNeeded(),
      canRestart: true,
      builtin,
    };
  });

  app.post('/api/admin/store/:name/install', { ...pre, ...limit }, async (req, reply) => {
    const { name } = z.object({ name: z.string().max(40) }).parse(req.params);
    try { return { manifest: await install(name) }; } catch (e) { console.warn(`Module "${name}" not installed: ${e.message}`); return reply.code(400).send({ error: 'install', message: e.message }); }
  });

  app.delete('/api/admin/store/:name', { ...pre, ...limit }, async (req, reply) => {
    const { name } = z.object({ name: z.string().max(40) }).parse(req.params);
    if (!validName(name) || builtin.includes(name)) return reply.code(400).send({ error: 'invalid' });
    uninstall(name);
    // "Uninstall and erase": the module's own tables and settings go too. The plain uninstall keeps them for later.
    if (req.query.erase === '1') eraseModule(name);
    return { ok: true };
  });

  // Restarts the bot only: the website keeps answering.
  app.post('/api/admin/restart', { ...pre, ...limit }, async () => {
    await restartBot();
    return { ok: true };
  });
}

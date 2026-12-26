import { config } from './config.js';
import './db.js';
import { buildApp } from './http.js';
import { startBotStack } from './bot.js';
import { loadInstalledModules } from './installed.js';
import { client } from './discord.js';
import { purgeExpired } from './auth.js';
import { seed } from './seed.js';
import { startRetention } from './privacy.js';
import { startBackups } from './backup.js';
import { startAutoUpdate } from './auto-update.js';

seed();
await loadInstalledModules();
const app = await buildApp();
await app.listen({ host: config.HOST, port: config.PORT });
console.log(`GuildOP running on ${config.PUBLIC_URL} (listening on ${config.HOST}:${config.PORT})`);

startRetention();
startBackups();
await startBotStack();
startAutoUpdate();

setInterval(purgeExpired, 6 * 3600_000).unref();
const stop = async () => {
  await app.close();
  await client.destroy();
  process.exit(0);
};
process.on('SIGTERM', stop);
process.on('SIGINT', stop);

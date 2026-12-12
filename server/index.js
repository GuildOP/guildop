import { config } from './config.js';
import './db.js';
import { buildApp } from './http.js';
import { attachModules, startJobs, syncAllCommands } from './modules/index.js';
import { loadInstalledModules } from './installed.js';
import { startBot, client } from './discord.js';
import { purgeExpired } from './auth.js';
import { seed } from './seed.js';
import { sayHello } from './hello.js';

seed();
await loadInstalledModules();
const app = await buildApp();
await app.listen({ host: config.HOST, port: config.PORT });
console.log(`GuildOP running on ${config.PUBLIC_URL} (listening on ${config.HOST}:${config.PORT})`);

attachModules();
startJobs();
startBot(async () => {
  await syncAllCommands();
  await sayHello();
}).catch((e) => {
  console.error(`Bot login failed: ${e.message}`);
  if (/disallowed intents/i.test(e.message)) console.error('Fix: Developer Portal > your app > Bot > turn on "Server Members Intent", save, then restart.');
  else console.error('Check DISCORD_TOKEN in .env.');
  console.error('The website keeps running.');
});

setInterval(purgeExpired, 6 * 3600_000).unref();
const stop = async () => {
  await app.close();
  await client.destroy();
  process.exit(0);
};
process.on('SIGTERM', stop);
process.on('SIGINT', stop);

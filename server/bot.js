import { attachModules, detachModules, startJobs, syncAllCommands } from './modules/index.js';
import { loadInstalledModules, unloadInstalledModules } from './installed.js';
import { botReady, startBot } from './discord.js';
import { sayHello } from './hello.js';
import { startTrials } from './trial.js';

// Starts the bot half of GuildOP: modules, listeners, jobs, login. The website is not touched.
export async function startBotStack() {
  attachModules();
  startJobs();
  await startBot(async () => {
    await startTrials();
    await syncAllCommands();
    await sayHello();
  }).catch((e) => {
    console.error(`Bot login failed: ${e.message}`);
    if (/disallowed intents/i.test(e.message)) console.error('Fix: Developer Portal > your app > Bot > turn on "Server Members Intent", save, then restart.');
    else console.error('Check DISCORD_TOKEN in .env.');
    console.error('The website keeps running.');
  });
}

let restarting = false;

// Restarts only the bot side: drops every listener and timer, reloads the installed modules from disk and
// attaches everything again. The Discord connection and the website stay up.
export async function restartBot() {
  if (restarting) return;
  restarting = true;
  try {
    detachModules();
    unloadInstalledModules();
    await loadInstalledModules();
    attachModules();
    startJobs();
    if (botReady()) await syncAllCommands();
  } finally {
    restarting = false;
  }
}

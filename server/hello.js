import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, config } from './config.js';
import { client } from './discord.js';
import { getSetting, setSetting } from './settings.js';

// Says hello to the GuildOP community once, the first time a new install is online.
// It is documented in the README ("Say hello") and one line in .env turns it off: ANNOUNCE_INSTANCE=0.
// Sent: a random install id, the GuildOP version, the Discord server name and its member count. Nothing else.
export async function sayHello() {
  if (!config.ANNOUNCE_INSTANCE || config.dev || getSetting('helloSent')) return;
  const guild = client.guilds.cache.get(config.mainGuild);
  if (!guild) return;
  const id = getSetting('installId') ?? randomUUID();
  setSetting('installId', id);
  const version = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8')).version;
  try {
    const res = await fetch('https://guildop.xyz/host/api/hello', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, version, guild: guild.name, members: guild.memberCount }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) setSetting('helloSent', true);
  } catch {
    // Offline or blocked: the next start tries again, and nothing else depends on it.
  }
}

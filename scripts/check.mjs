// Checks .env against Discord and prints what is still missing. Run: npm run check
import { existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));
const e = process.env;
let bad = 0;
const ok = (m) => console.log(`  ✓ ${m}`);
const fail = (m) => { bad++; console.log(`  ✗ ${m}`); };
const discord = (path, token) => fetch(`https://discord.com/api/v10${path}`, { headers: { Authorization: `Bot ${token}` } });

console.log('\nGuildOP check\n');
for (const k of ['PUBLIC_URL', 'DISCORD_CLIENT_ID', 'DISCORD_CLIENT_SECRET', 'DISCORD_TOKEN', 'GUILD_ID']) e[k] ? ok(k) : fail(`${k} is empty in .env`);

if (e.DISCORD_TOKEN) {
  const me = await discord('/users/@me', e.DISCORD_TOKEN).catch(() => null);
  if (me?.ok) {
    const bot = await me.json();
    ok(`bot token works (${bot.username})`);
    if (e.DISCORD_CLIENT_ID && bot.id !== e.DISCORD_CLIENT_ID) fail('DISCORD_CLIENT_ID does not match the bot token');
    for (const gid of [e.GUILD_ID, ...(e.EXTRA_GUILD_IDS ?? '').split(',')].map((s) => s?.trim()).filter(Boolean)) {
      const g = await discord(`/guilds/${gid}`, e.DISCORD_TOKEN);
      g.ok ? ok(`the bot is in guild ${(await g.json()).name}`) : fail(`the bot is NOT in guild ${gid}: open the invite link below first`);
    }
  } else fail('bot token is rejected by Discord (DISCORD_TOKEN)');
}

if (e.DISCORD_CLIENT_ID) {
  console.log('\nInvite the bot to your server (open this link):');
  console.log(`  https://discord.com/oauth2/authorize?client_id=${e.DISCORD_CLIENT_ID}&scope=bot+applications.commands&permissions=582046415449335`);
  console.log('\nIn the Developer Portal > OAuth2 > Redirects, add exactly:');
  console.log(`  ${e.PUBLIC_URL}/api/auth/callback`);
  console.log('In Bot > Privileged Gateway Intents, turn on: Server Members Intent');
  console.log('(Optional, for channel feeds: Message Content Intent, then MESSAGE_CONTENT=1 in .env)\n');
}
process.exit(bad ? 1 : 0);

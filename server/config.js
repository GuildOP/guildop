import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { LOCALES } from './locales.js';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
if (existsSync(resolve(ROOT, '.env'))) process.loadEnvFile(resolve(ROOT, '.env'));

const snowflake = z.string().regex(/^\d{17,20}$/, 'must be a Discord ID (17-20 digits)');
const list = (max) =>
  z.string().default('').transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean))
    .pipe(z.array(snowflake).max(max));

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production']).default('production'),
  HOST: z.string().default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  PUBLIC_URL: z.string().url().transform((u) => u.replace(/\/+$/, '')),
  DATA_DIR: z.string().default('data'),
  // Needed only to show other people's messages in a channel feed. Turn it on in the Developer Portal first.
  MESSAGE_CONTENT: z.enum(['0', '1']).default('0').transform((v) => v === '1'),
  DEFAULT_LOCALE: z.enum(LOCALES).default('en'),
  DISCORD_TOKEN: z.string().default(''),
  DISCORD_CLIENT_ID: snowflake,
  DISCORD_CLIENT_SECRET: z.string().default(''),
  GUILD_ID: snowflake,
  EXTRA_GUILD_IDS: list(2),
  ADMIN_USER_IDS: list(20),
  // Says hello to the GuildOP community once when a new install first comes online. Set 0 to turn it off.
  ANNOUNCE_INSTANCE: z.enum(['0', '1']).default('1').transform((v) => v === '1'),
  // Machines on the owner's own network that modules may call (an AMP panel, a game server), comma separated.
  LOCAL_HOSTS: z.string().default('').transform((v) => v.toLowerCase().split(',').map((s) => s.trim()).filter(Boolean)),
  // Set by a hosting service: its name and where its servers are, shown in the privacy policy.
  HOSTED_BY: z.string().max(120).default(''),
  // Keeps the modules of the store up to date without a click. Always on for a hosted bot.
  AUTO_UPDATE: z.enum(['0', '1']).optional(),
  // The guides of GuildOP itself, in the menu of the site. Only guildop.xyz needs them: elsewhere the site is about the guild.
  SHOW_DOCS: z.enum(['0', '1']).default('0').transform((v) => v === '1'),
  // Anyone can invite this bot to their server, for this many days. 0 = only the servers above. See server/trial.js.
  TRIAL_DAYS: z.coerce.number().int().min(0).max(90).default(0),
  // How many daily copies of the database to keep in DATA_DIR/backups. 0 turns them off.
  BACKUP_KEEP: z.coerce.number().int().min(0).max(365).default(14),
  // Optional: show GitHub commits, merged pull requests and releases in Discord. See docs/github.md.
  GITHUB_WEBHOOK_SECRET: z.string().default(''),
  GITHUB_CHANGELOG_CHANNEL_ID: z.string().default('').pipe(z.union([snowflake, z.literal('')])),
  GITHUB_RELEASES_CHANNEL_ID: z.string().default('').pipe(z.union([snowflake, z.literal('')])),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('\nConfiguration error in .env:');
  for (const i of parsed.error.issues) console.error(`  - ${i.path.join('.')}: ${i.message}`);
  console.error('\nCopy .env.example to .env and fill it in, or run: bash scripts/setup.sh\n');
  process.exit(1);
}

const env = parsed.data;
const own = [env.GUILD_ID, ...env.EXTRA_GUILD_IDS.filter((g) => g !== env.GUILD_ID)];
export const config = {
  ...env,
  dev: env.NODE_ENV === 'development',
  dataDir: resolve(ROOT, env.DATA_DIR),
  guilds: [...own], // with TRIAL_DAYS, the servers that try the bot come and go in this list
  isTrial: (guildId) => env.TRIAL_DAYS > 0 && !own.includes(guildId),
  mainGuild: env.GUILD_ID,
  autoUpdate: env.AUTO_UPDATE ? env.AUTO_UPDATE === '1' : !!env.HOSTED_BY,
  // Only on a developer machine, never in production: sign in as a fake user without Discord.
  devLogin: env.NODE_ENV === 'development' && process.env.DEV_LOGIN === '1',
};

// Defaults for the site. The owner can override all of them in the admin panel.
const brandFile = resolve(ROOT, 'brand.config.json');
export const brand = existsSync(brandFile) ? JSON.parse(readFileSync(brandFile, 'utf8')) : {};

import { createHash, randomBytes } from 'node:crypto';
import { config } from './config.js';
import { get, run } from './db.js';
import { client, getMember, isAdminMember, isConfiguredGuild } from './discord.js';

const SESSION_DAYS = 30;
const sha = (s) => createHash('sha256').update(s).digest('hex');
const now = () => Math.floor(Date.now() / 1000);
const secure = config.PUBLIC_URL.startsWith('https://');
// "__Host-" makes the browser refuse this cookie from a sibling subdomain or over plain http.
export const cookieName = (name) => (secure ? `__Host-${name}` : name);
export const COOKIE = cookieName('guildop_session');
export const cookieOpts = { path: '/', httpOnly: true, sameSite: 'lax', secure, maxAge: SESSION_DAYS * 86400 };
export const clearOpts = { path: '/', httpOnly: true, sameSite: 'lax', secure };

export const oauthUrl = (state) =>
  'https://discord.com/oauth2/authorize?' +
  new URLSearchParams({ client_id: config.DISCORD_CLIENT_ID, response_type: 'code', scope: 'identify', redirect_uri: `${config.PUBLIC_URL}/api/auth/callback`, state });

export async function exchangeCode(code) {
  const tokenRes = await fetch('https://discord.com/api/v10/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: config.DISCORD_CLIENT_ID, client_secret: config.DISCORD_CLIENT_SECRET, grant_type: 'authorization_code', code, redirect_uri: `${config.PUBLIC_URL}/api/auth/callback` }),
  });
  if (!tokenRes.ok) throw new Error(`token exchange ${tokenRes.status}`);
  const { access_token } = await tokenRes.json();
  const meRes = await fetch('https://discord.com/api/v10/users/@me', { headers: { Authorization: `Bearer ${access_token}` } });
  if (!meRes.ok) throw new Error(`user fetch ${meRes.status}`);
  return meRes.json();
}

export function upsertUser(u) {
  const t = now();
  run(
    `INSERT INTO users (id, username, avatar, created_at, last_login) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET username = excluded.username, avatar = excluded.avatar, last_login = excluded.last_login`,
    u.id, u.global_name || u.username, u.avatar ?? null, t, t,
  );
}

export function createSession(userId) {
  const token = randomBytes(32).toString('base64url');
  run('INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)', sha(token), userId, now(), now() + SESSION_DAYS * 86400);
  return token;
}
export const destroySession = (token) => run('DELETE FROM sessions WHERE id = ?', sha(token));

// Every request: cookie -> user (or null). Expired sessions are removed when seen.
export function userFromToken(token) {
  if (!token) return null;
  const row = get('SELECT u.id, u.username, u.avatar, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?', sha(token));
  if (!row) return null;
  if (row.expires_at < now()) {
    destroySession(token);
    return null;
  }
  return { id: row.id, username: row.username, avatar: row.avatar };
}

export const avatarUrl = (u) => (u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=128` : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(u.id) >> 22n) % 6n)}.png`);

// Asked at every request, for every server: Discord is only asked about someone when the member list here is not complete,
// and a "no" is remembered for a minute.
const absent = new Map();
async function memberOf(guildId, userId) {
  const guild = client.guilds.cache.get(guildId);
  if (!guild) return null;
  const here = guild.members.cache.get(userId);
  if (here || guild.members.cache.size >= guild.memberCount) return here;
  const key = `${guildId}:${userId}`;
  if (absent.get(key) > Date.now()) return null;
  const found = await getMember(guildId, userId);
  if (absent.size > 5000) absent.clear();
  if (!found) absent.set(key, Date.now() + 60_000);
  return found;
}

// Who the user is on the site: a member of a configured guild, and maybe an admin of it.
export async function access(user) {
  if (!user) return { member: false, admin: false, adminGuilds: [] };
  if (config.devLogin && user.id.startsWith('90000000000000000')) {
    const admin = user.id.endsWith('1');
    return { member: true, admin, adminGuilds: admin ? [config.mainGuild] : [] };
  }
  const adminGuilds = [];
  let member = false;
  for (const gid of config.guilds) {
    const m = await memberOf(gid, user.id);
    if (!m) continue;
    if (gid === config.mainGuild) member = true;
    if (isAdminMember(m)) adminGuilds.push(gid);
  }
  return { member, admin: adminGuilds.length > 0, adminGuilds };
}

export const canAdminGuild = (acc, guildId) => isConfiguredGuild(guildId) && acc.adminGuilds.includes(guildId);
export const purgeExpired = () => run('DELETE FROM sessions WHERE expires_at < ?', now());

// Moderation and auto roles: what must be put back, and what must not stay stuck.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as w from './world.js';

const { all, run } = await import('../server/db.js');
const { attachModules, findModule, saveModule, startJobs } = await import('../server/modules/index.js');
const guild = w.build();
attachModules();
const set = (name, cfg = {}, on = true) => saveModule(w.G, findModule(name), on, { ...findModule(name).schema.parse({}), ...cfg });
const slash = (name) => w.rawCommand({ name, type: 1, options: [] }, w.ADMIN);
const job = findModule('moderation').jobs[0];

test('/unlock takes away the rule /lock made for the bot', async () => {
  set('moderation');
  await slash('lock');
  const calls = await slash('unlock');
  assert.ok(calls.some((c) => c.method === 'DELETE' && c.path === `/channels/${w.TEXT}/permissions/${w.BOT}`));
});

test('/unlock puts back a rule the bot already had', async () => {
  const ch = guild.channels.cache.get(w.TEXT);
  ch.permissionOverwrites.cache.set(w.BOT, ch.permissionOverwrites._add({ id: w.BOT, type: 1, allow: '1024', deny: '2048' }));
  // The channel inside a real interaction comes without its rules; the pretend one would empty them.
  const patch = ch._patch;
  ch._patch = ({ permission_overwrites: _, ...data }) => patch.call(ch, data);
  await slash('lock');
  const calls = await slash('unlock');
  delete ch._patch;
  assert.ok(!calls.some((c) => c.method === 'DELETE' && c.path.endsWith(`/permissions/${w.BOT}`)), 'not ours to remove');
  assert.ok(calls.some((c) => c.method === 'PUT' && c.path.endsWith(`/permissions/${w.BOT}`) && BigInt(c.body.deny) & 2048n));
  ch.permissionOverwrites.cache.delete(w.BOT);
});

const FIRST = '700000000000000001', SECOND = '700000000000000002';
const refuse = (id) => {
  const real = guild.members.unban;
  guild.members.unban = async (user, reason) => { if (user === id) throw Object.assign(new Error('Missing Permissions'), { code: 50013 }); return real.call(guild.members, user, reason); };
  return () => { guild.members.unban = real; };
};

test('a temporary ban that cannot end does not hold back the next ones', async (t) => {
  t.mock.method(console, 'warn', () => {});
  const undo = refuse(FIRST);
  for (const [id, until] of [[FIRST, 1], [SECOND, 2]]) run('INSERT INTO temp_bans (guild_id, user_id, until) VALUES (?, ?, ?)', w.G, id, until);
  try { await job.run({ cfg: findModule('moderation').schema.parse({}), guildId: w.G }); } finally { undo(); }
  const left = all('SELECT user_id, until FROM temp_bans');
  assert.deepEqual(left.map((b) => b.user_id), [FIRST]);
  assert.ok(left[0].until > Date.now() / 1000 + 3000, 'tried again later, not every minute');
  run('DELETE FROM temp_bans');
});

test('a temporary ban ends even when Moderation was turned off since', async (t) => {
  set('moderation', {}, false);
  run('INSERT INTO temp_bans (guild_id, user_id, until) VALUES (?, ?, 1)', w.G, SECOND);
  t.mock.timers.enable({ apis: ['setInterval'] });
  startJobs();
  t.mock.timers.tick(60_000);
  await w.settle();
  assert.equal(all('SELECT * FROM temp_bans').length, 0);
});

test('auto roles can wait for the rules of the server', async () => {
  const roles = findModule('autoroles'), given = [];
  const person = (pending) => ({ id: w.USER, guild, pending, user: { bot: false, createdTimestamp: 0 }, roles: { add: async (ids) => given.push(...ids) } });
  const cfg = roles.schema.parse({ roles: [w.R_VIP], waitRules: true });
  await roles.events.guildMemberAdd({ cfg }, person(true));
  assert.deepEqual(given, [], 'the rules are not accepted yet');
  await roles.events.guildMemberUpdate({ cfg }, person(true), person(false));
  assert.deepEqual(given, [w.R_VIP]);
  await roles.events.guildMemberAdd({ cfg: { ...cfg, waitRules: false } }, person(true));
  assert.equal(given.length, 2, 'as before when the option is off');
});

import { ApplicationCommandType, Events, Guild, PermissionFlagsBits, Routes } from 'discord.js';
import { all, get, run } from '../db.js';
import { client, isConfiguredGuild, rest } from '../discord.js';
import { config } from '../config.js';
import { inLocale, localeNow, localize, shared, speak, tr } from '../i18n.js';
import { languages } from '../locales.js';
import { prefsOf } from '../members.js';
import { openConfig, sealConfig, unmaskConfig } from '../secrets.js';
import { hooks } from './hooks.js';
import welcome from './welcome.js';
import autoroles from './autoroles.js';
import levels from './levels.js';
import moderation from './moderation.js';
import embeds from './embeds.js';
import logging from './logging.js';
import privacy from './privacy.js';
import essentials from './essentials.js';

// A handler that throws at once is caught like one that fails later. (Promise.try does this, but not in Node 22.)
const runAsync = async (fn, ...args) => fn(...args);

// To add a module: create server/modules/<name>.js and list it here.
// Built-in modules ship with GuildOP. Installed modules live in data/modules and load at start (see installed.js).
export const modules = [logging, embeds, welcome, autoroles, levels, moderation, essentials, privacy];
export const findModule = (name) => modules.find((m) => m.name === name);

// The state of a module in a guild is read on every Discord event, so it is kept in memory. saveModule is the
// only writer. Treat the returned config as read-only.
const states = new Map();
export const forgetStates = () => states.clear();
// The bot left this server: its commands went with it.
export function forgetGuild(guildId) {
  for (const key of [...states.keys()]) if (key.startsWith(`${guildId}:`)) states.delete(key);
  synced.delete(guildId);
  ids.delete(guildId);
}

// These act on another server of the bot, or read it. Between the servers of one owner that is the point. Someone who
// tries the bot must not reach ours: an appeal opened on a trial server would lift a ban of the main one.
const ACROSS = ['appeals', 'crossroles'];
export const offered = (guildId, mod) => !(config.isTrial(guildId) && ACROSS.includes(mod.name));

export function getModule(guildId, mod) {
  const key = `${guildId}:${mod.name}`;
  const hit = states.get(key);
  if (hit) return hit;
  const row = get('SELECT enabled, config FROM module_config WHERE guild_id = ? AND module = ?', guildId, mod.name);
  // Default messages are in the language of the site, whoever asks first.
  const read = shared((v) => mod.schema.safeParse(v));
  const parsed = read(row ? openConfig(mod, JSON.parse(row.config)) : {});
  const state = { enabled: offered(guildId, mod) && (row ? !!row.enabled : !!mod.defaultEnabled), config: parsed.success ? parsed.data : read({}).data };
  states.set(key, state);
  return state;
}

export function saveModule(guildId, mod, enabled, input) {
  if (enabled && !offered(guildId, mod)) throw Object.assign(new Error(tr('This module works across servers, so it is not in the trial.')), { statusCode: 400 });
  const cfg = mod.schema.parse(unmaskConfig(mod, input ?? {}, getModule(guildId, mod).config));
  run(
    `INSERT INTO module_config (guild_id, module, enabled, config) VALUES (?, ?, ?, ?)
     ON CONFLICT(guild_id, module) DO UPDATE SET enabled = excluded.enabled, config = excluded.config`,
    guildId, mod.name, enabled ? 1 : 0, JSON.stringify(sealConfig(mod, cfg)),
  );
  const state = { enabled, config: cfg };
  states.set(`${guildId}:${mod.name}`, state);
  return state;
}

// Every role a config mentions, whatever the module does with it.
function rolesIn(fields, cfg) {
  return (fields ?? []).flatMap((f) => {
    const v = cfg?.[f.key];
    if (!v) return [];
    if (f.type === 'role') return [v];
    if (f.type === 'roles') return v;
    if (f.type === 'rewards') return v.map((r) => r.roleId);
    if (f.type === 'list') return v.flatMap((item) => rolesIn(f.fields, item));
    return [];
  });
}

const POWER = [PermissionFlagsBits.Administrator, PermissionFlagsBits.ManageGuild, PermissionFlagsBits.ManageRoles];

// "Manage Server" opens the panel, but must not be a way to get a more powerful role: someone could set it as an
// automatic role and rejoin. Returns the first newly added role that this admin could not give by hand.
export function forbiddenRole(guildId, mod, cfg, userId) {
  const guild = client.guilds.cache.get(guildId);
  const member = guild?.members.cache.get(userId);
  if (!member || userId === guild.ownerId || config.ADMIN_USER_IDS.includes(userId)) return null;
  const before = new Set(rolesIn(mod.fields, getModule(guildId, mod).config));
  return rolesIn(mod.fields, cfg).filter((id) => !before.has(id)).map((id) => guild.roles.cache.get(id))
    .find((r) => r && r.editable && r.permissions.any(POWER) && r.comparePositionTo(member.roles.highest) >= 0) ?? null;
}

const guildOf = (args) => {
  for (const a of args.slice(0, 2)) {
    const id = a instanceof Guild ? a.id : a?.guild?.id ?? a?.guildId ?? a?.message?.guildId;
    if (id) return id;
  }
};

// Everything attached to the Discord client and the timers, so the bot can be restarted without the website.
const attached = [];
const timers = [];
const listen = (event, fn) => { client.on(event, fn); attached.push([event, fn]); };

export function detachModules() {
  for (const [event, fn] of attached.splice(0)) client.off(event, fn);
  for (const t of timers.splice(0)) clearInterval(t);
  forgetStates();
}

const sorry = async (i) => {
  const msg = { content: inLocale(speak(i.locale) ?? undefined, () => tr('Something went wrong. Try again, or tell the staff.')), flags: 64 };
  await (i.deferred || i.replied ? i.followUp(msg) : i.reply(msg)).catch(() => {});
};

// Static commands, plus the ones a module builds from its settings (dynamicCommands).
const commandsOf = (mod, cfg) => [...(mod.commands ?? []), ...(mod.dynamicCommands?.(cfg) ?? [])];

// Discord accepts a name once. A command the owner wrote (dynamicCommands) wins over the one of a module, then the
// first module of the list wins.
const written = (m) => !!m.dynamicCommands && !m.givesWay;
const byPriority = () => [...modules.filter(written), ...modules.filter((m) => !written(m))];
const keyOf = (c) => `${c.data.type ?? ApplicationCommandType.ChatInput}:${c.data.name}`;

// Commands that Discord will not show, for the panel: [{ name, module, by }], both modules being on.
export function hiddenCommands(guildId) {
  const seen = new Map(), out = [];
  for (const m of byPriority()) {
    const state = getModule(guildId, m);
    if (!state.enabled) continue;
    for (const c of commandsOf(m, state.config)) {
      const key = keyOf(c);
      if (seen.has(key)) out.push({ name: c.data.name, module: m.name, by: seen.get(key) });
      else seen.set(key, m.name);
    }
  }
  return out;
}

// A module with memberLanguage answers each member in the language of their Discord app (or the one they picked with
// /settings). It wraps the messages a whole channel reads in shared().
const speakTo = (mod, i, fn) => (mod.memberLanguage ? inLocale(prefsOf(i.user.id).locale ?? speak(i.locale) ?? undefined, fn, !!prefsOf(i.user.id).simple) : fn());

async function onCommand(i) {
  for (const mod of byPriority()) {
    if (!mod.commands?.length && !mod.dynamicCommands) continue;
    const state = getModule(i.guildId, mod);
    const cmd = commandsOf(mod, state.config).find((c) => c.data.name === i.commandName && (c.data.type ?? ApplicationCommandType.ChatInput) === i.commandType);
    if (!cmd) continue;
    // A command two modules share belongs to the first one that is on.
    if (!state.enabled) continue;
    try {
      if (i.isAutocomplete()) await cmd.autocomplete?.(i, { cfg: state.config });
      else await speakTo(mod, i, () => cmd.execute(i, { cfg: state.config }));
    } catch (e) {
      console.warn(`[${mod.name}] /${i.commandName}: ${e.message}`);
      if (!i.isAutocomplete()) await sorry(i);
    }
    return;
  }
  if (!i.isAutocomplete()) await i.reply({ content: inLocale(speak(i.locale) ?? undefined, () => tr('This module is turned off.')), flags: 64 }).catch(() => {});
}

// Buttons, menus and forms: custom ids look like "<module>:<anything>" and go to that module.
// In a private message there is no server: the id names it, "<module>:dm:<server>:<anything>", and direct() answers.
async function onComponent(i) {
  const [modName, ...rest] = i.customId.split(':');
  const mod = findModule(modName);
  const [guildId, args, handler] = i.guildId ? [i.guildId, rest, mod?.interactions] : [rest[1], rest.slice(2), rest[0] === 'dm' ? mod?.direct : null];
  if (!handler || !isConfiguredGuild(guildId)) return;
  const state = getModule(guildId, mod);
  if (!state.enabled) return i.guildId ? undefined : i.reply({ content: inLocale(speak(i.locale) ?? undefined, () => tr('This module is turned off.')) }).catch(() => {});
  try {
    await speakTo(mod, i, () => handler(i, { cfg: state.config, args, guildId }));
  } catch (e) {
    console.warn(`[${mod.name}] interaction: ${e.message}`);
    await sorry(i);
  }
}

export function attachModules() {
  // One listener per Discord event, however many modules want it.
  const byEvent = new Map();
  for (const mod of modules) {
    for (const [event, handler] of Object.entries(mod.events ?? {})) {
      if (!byEvent.has(event)) byEvent.set(event, []);
      byEvent.get(event).push([mod, handler]);
    }
  }
  for (const [event, handlers] of byEvent) {
    listen(event, (...args) => {
      const guildId = guildOf(args);
      if (!guildId || !isConfiguredGuild(guildId)) return;
      for (const [mod, handler] of handlers) {
        const state = getModule(guildId, mod);
        if (!state.enabled) continue;
        runAsync(handler, { cfg: state.config, guildId }, ...args).catch((e) => console.warn(`[${mod.name}] ${event}: ${e.message}`));
      }
    });
  }
  listen(Events.InteractionCreate, (i) => {
    if (!i.guildId) return i.isMessageComponent() || i.isModalSubmit() ? onComponent(i) : undefined;
    if (!isConfiguredGuild(i.guildId)) return;
    if (i.isCommand() || i.isAutocomplete()) return onCommand(i);
    if (i.isMessageComponent() || i.isModalSubmit()) return onComponent(i);
  });
}

hooks.beforeBan = async (guild, user, reason) => {
  for (const mod of modules) {
    if (!mod.beforeBan) continue;
    const state = getModule(guild.id, mod);
    if (state.enabled) await runAsync(mod.beforeBan, { cfg: state.config, guildId: guild.id }, guild, user, reason).catch((e) => console.warn(`[${mod.name}] before a ban: ${e.message}`));
  }
};

// Background jobs of modules: run every `every` ms for each guild where the module is on. `always` also runs where it is
// off, to finish what was started (it gets `enabled`). A run that is still
// going when the next one is due is not started twice.
export function startJobs() {
  for (const mod of modules) {
    for (const job of mod.jobs ?? []) {
      const busy = new Set();
      timers.push(setInterval(() => {
        for (const guildId of config.guilds) {
          const state = getModule(guildId, mod);
          if (!(state.enabled || job.always) || busy.has(guildId)) continue;
          busy.add(guildId);
          runAsync(job.run, { cfg: state.config, guildId, enabled: state.enabled }).catch((e) => console.warn(`[${mod.name}] job: ${e.message}`)).finally(() => busy.delete(guildId));
        }
      }, job.every).unref());
    }
  }
}

// Slash commands are registered per guild (instant), only for the modules that are turned on there. Discord
// refuses the whole list if a name comes twice, so the first module wins. Nothing is sent when nothing changed.
const synced = new Map();
const ids = new Map(); // guild -> "type:name" -> the ID Discord gave, to write a command people can press

// What one person sees: the words of their language, or the usual ones.
const seenAs = (localized, usual) => languages.get(localeNow())?.discord.map((code) => localized?.[code]).find(Boolean) ?? usual;

// The commands Discord shows in a server, by module: for /help.
export function commandList(guildId) {
  const seen = new Set();
  return byPriority().map((mod) => [mod, getModule(guildId, mod)]).filter(([, s]) => s.enabled).map(([mod, s]) => ({
    mod,
    commands: commandsOf(mod, s.config).filter((c) => !seen.has(keyOf(c)) && seen.add(keyOf(c))).map((c) => {
      const j = localize(c.data.toJSON());
      return { type: j.type ?? 1, id: ids.get(guildId)?.get(keyOf(c)), name: (j.type ?? 1) === 1 ? j.name : seenAs(j.name_localizations, j.name), description: seenAs(j.description_localizations, j.description) ?? '', permission: j.default_member_permissions };
    }),
  })).filter((g) => g.commands.length);
}

export async function syncCommands(guildId) {
  const seen = new Set();
  const body = byPriority().map((m) => [m, getModule(guildId, m)]).filter(([, s]) => s.enabled).flatMap(([m, s]) => commandsOf(m, s.config)).map((c) => localize(c.data.toJSON())).filter((c) => {
    const key = `${c.type ?? 1}:${c.name}`;
    return !seen.has(key) && seen.add(key);
  }).slice(0, 100);
  const print = JSON.stringify(body);
  if (synced.get(guildId) === print) return;
  try {
    const list = await rest.put(Routes.applicationGuildCommands(config.DISCORD_CLIENT_ID, guildId), { body });
    synced.set(guildId, print);
    ids.set(guildId, new Map((Array.isArray(list) ? list : []).map((c) => [`${c.type ?? 1}:${c.name}`, c.id])));
  } catch (e) {
    console.warn(`Commands for ${guildId}: ${e.message}`);
  }
}
export const syncAllCommands = () => Promise.all(config.guilds.map(syncCommands));

// ---- Messages a module keeps up to date --------------------------------------
// Posts `payload` in the channel, or edits the message this module posted before under the same `slot`.
export async function publishPost(guildId, modName, slot, channel, payload) {
  const old = get('SELECT channel_id, message_id FROM module_posts WHERE guild_id = ? AND module = ? AND key = ?', guildId, modName, slot);
  let sent = null;
  if (old && old.channel_id === channel.id) sent = await channel.messages.edit(old.message_id, payload).catch(() => null);
  else if (old) await channel.guild.channels.cache.get(old.channel_id)?.messages.delete(old.message_id).catch(() => {});
  sent ??= await channel.send(payload);
  run(`INSERT INTO module_posts (guild_id, module, key, channel_id, message_id) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(guild_id, module, key) DO UPDATE SET channel_id = excluded.channel_id, message_id = excluded.message_id`, guildId, modName, slot, channel.id, sent.id);
  return sent;
}
// Edits it only if it still exists; a message someone deleted is forgotten.
export async function refreshPost(guildId, modName, slot, payload) {
  const old = get('SELECT channel_id, message_id FROM module_posts WHERE guild_id = ? AND module = ? AND key = ?', guildId, modName, slot);
  const channel = old && client.guilds.cache.get(guildId)?.channels.cache.get(old.channel_id);
  if (!channel) return false;
  try {
    await channel.messages.edit(old.message_id, payload);
    return true;
  } catch (e) {
    if (e.code === 10008) run('DELETE FROM module_posts WHERE guild_id = ? AND module = ? AND key = ?', guildId, modName, slot);
    return false;
  }
}

// ---- Panel actions -----------------------------------------------------------
// A module can list `actions`: things an admin does from the panel instead of a slash command (post a panel, draw a winner...).
// action = { key, label, help?, channel?: true, run({ cfg, guild, channel, body, publish }) }.
// `publish(payload, slot?, where?)` sends the message in the chosen channel, or edits the one it posted before, and
// remembers it. `save(changes, on?)` changes the settings, under the same rules as the form, for an action that sets
// things up; `on` turns the module on or off.
export async function runAction(guildId, mod, key, body = {}, by = null) {
  const action = mod.actions?.find((a) => a.key === key);
  if (!action) throw Object.assign(new Error(tr('Unknown action')), { status: 404 });
  const guild = client.guilds.cache.get(guildId);
  if (!guild) throw Object.assign(new Error(tr('The bot is not connected to this server.')), { status: 503 });
  const state = getModule(guildId, mod);
  let channel = null;
  if (action.channel) {
    channel = guild.channels.cache.get(String(body.channelId ?? ''));
    if (!channel?.isTextBased() || channel.isThread()) throw Object.assign(new Error(tr('Pick a text channel.')), { status: 400 });
    const me = guild.members.me;
    if (!channel.permissionsFor(me)?.has(['ViewChannel', 'SendMessages'])) throw Object.assign(new Error(tr('The bot cannot write in that channel.')), { status: 400 });
  }
  const publish = (payload, slot = key, where = channel) => publishPost(guildId, mod.name, slot, where, payload);
  let saved = false;
  const save = (changes, on = getModule(guildId, mod).enabled) => {
    const next = { ...getModule(guildId, mod).config, ...changes };
    const role = by && forbiddenRole(guildId, mod, next, by);
    if (role) throw Object.assign(new Error(tr('Your own role must be above "{name}" to use it here.', { name: role.name })), { status: 403 });
    saved = true;
    return saveModule(guildId, mod, on, next).config;
  };
  const result = await action.run({ cfg: state.config, guild, guildId, channel, body, publish, save });
  return { ok: true, ...(result ?? {}), saved };
}

// Where each action of a module last posted, for the panel ("Posted in #support").
export const postsOf = (guildId, mod) => all('SELECT key, channel_id, message_id FROM module_posts WHERE guild_id = ? AND module = ?', guildId, mod.name);

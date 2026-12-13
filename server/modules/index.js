import { Events, Guild, Routes } from 'discord.js';
import { get, run } from '../db.js';
import { client, isConfiguredGuild, rest } from '../discord.js';
import { config } from '../config.js';
import welcome from './welcome.js';
import autoroles from './autoroles.js';
import levels from './levels.js';
import moderation from './moderation.js';
import embeds from './embeds.js';
import logging from './logging.js';

// To add a module: create server/modules/<name>.js and list it here.
// Built-in modules ship with GuildOP. Installed modules live in data/modules and load at start (see installed.js).
export const modules = [logging, embeds, welcome, autoroles, levels, moderation];
export const findModule = (name) => modules.find((m) => m.name === name);

export function getModule(guildId, mod) {
  const row = get('SELECT enabled, config FROM module_config WHERE guild_id = ? AND module = ?', guildId, mod.name);
  const parsed = mod.schema.safeParse(row ? JSON.parse(row.config) : {});
  return { enabled: row ? !!row.enabled : !!mod.defaultEnabled, config: parsed.success ? parsed.data : mod.schema.parse({}) };
}

export function saveModule(guildId, mod, enabled, input) {
  const cfg = mod.schema.parse(input);
  run(
    `INSERT INTO module_config (guild_id, module, enabled, config) VALUES (?, ?, ?, ?)
     ON CONFLICT(guild_id, module) DO UPDATE SET enabled = excluded.enabled, config = excluded.config`,
    guildId, mod.name, enabled ? 1 : 0, JSON.stringify(cfg),
  );
  return { enabled, config: cfg };
}

const guildOf = (args) => args[0]?.guild?.id ?? args[0]?.guildId ?? args[0]?.message?.guildId ?? args[1]?.guild?.id ?? (args[1] instanceof Guild ? args[1].id : undefined);

export function attachModules() {
  for (const mod of modules) {
    for (const [event, handler] of Object.entries(mod.events ?? {})) {
      client.on(event, (...args) => {
        const guildId = guildOf(args);
        if (!guildId || !isConfiguredGuild(guildId)) return;
        const state = getModule(guildId, mod);
        if (!state.enabled) return;
        Promise.resolve(handler({ cfg: state.config, guildId }, ...args)).catch((e) => console.warn(`[${mod.name}] ${event}: ${e.message}`));
      });
    }
  }

  // Buttons, menus and forms: custom ids look like "<module>:<anything>" and go to that module.
  client.on(Events.InteractionCreate, async (i) => {
    if (!(i.isButton() || i.isAnySelectMenu() || i.isModalSubmit()) || !i.guildId || !isConfiguredGuild(i.guildId)) return;
    const [modName, ...rest] = i.customId.split(':');
    const mod = findModule(modName);
    if (!mod?.interactions) return;
    const state = getModule(i.guildId, mod);
    if (!state.enabled) return;
    try {
      await mod.interactions(i, { cfg: state.config, args: rest });
    } catch (e) {
      console.warn(`[${mod.name}] interaction: ${e.message}`);
      const msg = { content: 'Something went wrong.', flags: 64 };
      await (i.deferred || i.replied ? i.followUp(msg) : i.reply(msg)).catch(() => {});
    }
  });

  client.on(Events.InteractionCreate, async (i) => {
    if (!(i.isChatInputCommand() || i.isMessageContextMenuCommand()) || !i.guildId || !isConfiguredGuild(i.guildId)) return;
    for (const mod of modules) {
      const cmd = mod.commands?.find((c) => c.data.name === i.commandName);
      if (!cmd) continue;
      const state = getModule(i.guildId, mod);
      try {
        if (!state.enabled) return await i.reply({ content: 'This module is turned off.', flags: 64 });
        await cmd.execute(i, { cfg: state.config });
      } catch (e) {
        console.warn(`[${mod.name}] /${i.commandName}: ${e.message}`);
        const msg = { content: 'Something went wrong.', flags: 64 };
        await (i.deferred || i.replied ? i.followUp(msg) : i.reply(msg)).catch(() => {});
      }
      return;
    }
  });
}

// Background jobs of modules: run every `every` ms for each guild where the module is on.
export function startJobs() {
  for (const mod of modules) {
    for (const job of mod.jobs ?? []) {
      setInterval(() => {
        for (const guildId of config.guilds) {
          const state = getModule(guildId, mod);
          if (state.enabled) Promise.resolve(job.run({ cfg: state.config, guildId })).catch((e) => console.warn(`[${mod.name}] job: ${e.message}`));
        }
      }, job.every).unref();
    }
  }
}

// Slash commands are registered per guild (instant), only for the modules that are turned on there.
export async function syncCommands(guildId) {
  const body = modules.filter((m) => getModule(guildId, m).enabled).flatMap((m) => (m.commands ?? []).map((c) => c.data.toJSON()));
  await rest.put(Routes.applicationGuildCommands(config.DISCORD_CLIENT_ID, guildId), { body }).catch((e) => console.warn(`Commands for ${guildId}: ${e.message}`));
}
export const syncAllCommands = () => Promise.all(config.guilds.map(syncCommands));

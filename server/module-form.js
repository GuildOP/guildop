import { client } from './discord.js';
import { tr } from './i18n.js';
import { getModule } from './modules/index.js';
import { unmaskConfig } from './secrets.js';

// What the settings form needs beyond the fields a module declares: the limits written in its schema, so the
// panel can stop a mistake before it is saved, and a picture of the messages the settings give.

// Goes through .default(), .nullable(), .optional() and z.preprocess() to the schema they wrap.
function inner(s) {
  for (let n = 0; s && n < 10; n++) {
    const d = s.def ?? s._def;
    if (d?.type === 'pipe') s = d.out;
    else if (d?.innerType) s = d.innerType;
    else break;
  }
  return s;
}
const finite = (n) => (typeof n === 'number' && Math.abs(n) < Number.MAX_SAFE_INTEGER ? n : undefined);

export function withLimits(fields = [], schema) {
  const shape = inner(schema)?.shape ?? {};
  return fields.map((f) => {
    const s = f.key && inner(shape[f.key]);
    if (!s) return f;
    if (f.type === 'list') return { ...f, fields: withLimits(f.fields, s.element) };
    if (f.type === 'number') return { min: finite(s.minValue), max: finite(s.maxValue), step: s.isInt ? 1 : 'any', ...f };
    if (['text', 'textarea', 'emoji', 'image'].includes(f.type)) return { maxLength: finite(s.maxLength), ...f };
    if (['roles', 'channels', 'voices'].includes(f.type)) { const c = s.def?.checks?.map((x) => x._zod?.def).find((x) => x?.check === 'max_length'); return { max: c?.maximum, ...f }; }
    return f;
  });
}

const plain = (p) => JSON.parse(JSON.stringify({
  content: p.content ?? '', embeds: (p.embeds ?? []).map((e) => e.toJSON?.() ?? e), components: (p.components ?? []).map((c) => c.toJSON?.() ?? c),
}));

// The messages a module would post with these settings, which may not be saved yet. Nothing is sent or stored:
// actions marked `preview` only build a message and hand it to publish(), and `previews()` returns messages.
export async function previewModule(guildId, mod, input, userId) {
  const guild = client.guilds.cache.get(guildId);
  if (!guild) throw Object.assign(new Error(tr('The bot is not connected to this server.')), { status: 503 });
  const cfg = mod.schema.parse(unmaskConfig(mod, input ?? {}, getModule(guildId, mod).config));
  const member = guild.members.cache.get(userId) ?? guild.members.me;
  const out = [];
  const attempt = async (label, make) => {
    try { for (const p of [await make()].flat().filter(Boolean)) out.push({ label, ...plain(p) }); } catch (e) { out.push({ label, note: e.message }); }
  };
  for (const a of (mod.actions ?? []).filter((x) => x.preview)) {
    const from = (a.fields ?? []).find((f) => f.from);
    const picks = from ? cfg[from.from.list].slice(0, 5).map((x) => [x[from.from.value], x[from.from.label]]) : [[null, null]];
    for (const [value, name] of picks) {
      await attempt(name ? { en: name } : a.label, async () => {
        let got = null;
        await a.run({ cfg, guild, guildId, channel: null, body: from ? { [from.key]: value } : {}, publish: async (payload) => { got = payload; return { id: '0' }; } });
        return got;
      });
    }
  }
  for (const p of (await mod.previews?.({ cfg, guild, guildId, member })) ?? []) await attempt(p.label, () => (typeof p.payload === 'function' ? p.payload() : p.payload));
  const names = Object.fromEntries([member, guild.members.me].map((m) => [m.id, m.displayName]));
  return { messages: out, names };
}
export const hasPreview = (mod) => !!mod.previews || !!mod.actions?.some((a) => a.preview);

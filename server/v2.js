import {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelSelectMenuBuilder, CheckboxBuilder, CheckboxGroupBuilder, CollapsibleBuilder, CollapsibleItemBuilder,
  ColorPickerBuilder, ComponentType, ContainerBuilder, FileUploadBuilder, LabelBuilder, MenuActionItemBuilder, MenuActionItemStyle, ModalBuilder,
  OverflowMenuBuilder, OverflowMenuGroupBuilder, RadioGroupBuilder, RoleSelectMenuBuilder, StringSelectMenuBuilder, TextInputBuilder, TextInputStyle, UserSelectMenuBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder, MessageFlags,
  SectionBuilder, SeparatorBuilder, SeparatorSpacingSize, TextDisplayBuilder, ThumbnailBuilder,
} from 'discord.js';
import { simpleNow } from './i18n.js';

// Thin helpers for Discord Components V2 ("cards"). A V2 message has no content or embeds: only components.
// Modules use them through the `v2` object of the module API, so they never import discord.js builders for this.

const STYLES = { primary: ButtonStyle.Primary, secondary: ButtonStyle.Secondary, success: ButtonStyle.Success, danger: ButtonStyle.Danger };
const clip = (s, n = 3800) => (String(s).length > n ? `${String(s).slice(0, n - 1)}…` : String(s));

export const text = (md) => new TextDisplayBuilder().setContent(clip(md));
export const sep = (big = false) => new SeparatorBuilder().setDivider(true).setSpacing(big ? SeparatorSpacingSize.Large : SeparatorSpacingSize.Small);
// Pictures take a description, read aloud by screen readers. Leave it out only when the picture says nothing new.
export const thumb = (url, alt) => { const t = new ThumbnailBuilder().setURL(url); if (alt) t.setDescription(clip(alt, 1024)); return t; };
// Each item is a URL or { url, alt, spoiler }.
export const gallery = (...items) => new MediaGalleryBuilder().addItems(items.filter(Boolean).map((x) => {
  const { url, alt, spoiler } = typeof x === 'string' ? { url: x } : x;
  const item = new MediaGalleryItemBuilder().setURL(url);
  if (alt) item.setDescription(clip(alt, 1024));
  return spoiler ? item.setSpoiler(true) : item;
}));

// A bar drawn with characters. A screen reader spells every one of them, so it disappears (with its line break)
// for people and servers who want simple text: always write the number next to it.
export const bar = (part, total, { size = 12, on = '▰', off = '▱', after = '\n' } = {}) => {
  if (simpleNow()) return '';
  const n = total > 0 ? Math.min(size, Math.max(0, Math.round((part / total) * size))) : 0;
  return on.repeat(n) + off.repeat(size - n) + after;
};

// Sections that fold open, for long texts: fold([{ label, description?, open?, parts: [...] }]), 10 at most.
export const fold = (items) => new CollapsibleBuilder().addItems(items.slice(0, 10).map((x) => {
  const it = new CollapsibleItemBuilder().setLabel(clip(x.label, 100)).setExpanded(!!x.open);
  if (x.description) it.setDescription(clip(x.description, 100));
  for (const p of [x.parts].flat().filter(Boolean)) place(it, p);
  return it;
}));

// The ⋯ menu, for actions that do not deserve a button: more([{ id, label, description?, emoji?, danger? }]), 8 at
// most. An id that is a link opens it. Goes in a row. A click arrives in interactions() like the one of a button.
export const more = (items) => new OverflowMenuBuilder().addGroups(new OverflowMenuGroupBuilder().addComponents(items.filter(Boolean).slice(0, 8).map((x) => {
  const m = new MenuActionItemBuilder().setLabel(clip(x.label, 80));
  if (/^https?:\/\//.test(x.id)) m.setStyle(MenuActionItemStyle.Link).setURL(x.id);
  else m.setStyle(x.danger ? MenuActionItemStyle.Danger : MenuActionItemStyle.Default).setCustomId(x.id);
  if (x.description) m.setDescription(clip(x.description, 100));
  const own = /^<(a?):(\w+):(\d+)>$/.exec(x.emoji ?? '');
  if (x.emoji) m.setEmoji(own ? { id: own[3], name: own[2], animated: !!own[1] } : { name: x.emoji });
  return m;
})));

// A form: i.showModal(v2.form('mymodule:save', 'Title', [fields])), 5 fields at most, then v2.answers(i).
// field = { id, label, help?, required = true, type, value? }. Types: short, long (min, max, placeholder), choice (one of
// options), choices (several), yesno, list (a menu of up to 25 options), user, role, channel, file (files, types), color.
// options are strings or { value, label, description }.
const opts = (f) => f.options.map((o) => (typeof o === 'string' ? { value: o.slice(0, 100), label: o.slice(0, 100) } : o));
const control = {
  short: (f, style = TextInputStyle.Short) => {
    const t = new TextInputBuilder().setStyle(style).setMaxLength(f.max ?? (style === TextInputStyle.Short ? 200 : 1000));
    if (f.min) t.setMinLength(f.min);
    if (f.placeholder) t.setPlaceholder(clip(f.placeholder, 100));
    if (f.value) t.setValue(String(f.value));
    return ['TextInput', t];
  },
  long: (f) => control.short(f, TextInputStyle.Paragraph),
  choice: (f) => ['RadioGroup', new RadioGroupBuilder().setOptions(opts(f).slice(0, 10).map((o) => ({ ...o, default: o.value === f.value })))],
  choices: (f) => { const list = opts(f).slice(0, 10); const c = new CheckboxGroupBuilder().setOptions(list).setMaxValues(Math.min(f.max ?? list.length, list.length)); return ['CheckboxGroup', f.required === false ? c.setMinValues(0) : c]; },
  yesno: (f) => ['Checkbox', new CheckboxBuilder().setDefault(!!f.value)],
  list: (f) => { const m = new StringSelectMenuBuilder().setOptions(opts(f).slice(0, 25)); if (f.placeholder) m.setPlaceholder(clip(f.placeholder, 150)); return ['StringSelectMenu', m]; },
  user: () => ['UserSelectMenu', new UserSelectMenuBuilder()],
  role: () => ['RoleSelectMenu', new RoleSelectMenuBuilder()],
  channel: () => ['ChannelSelectMenu', new ChannelSelectMenuBuilder()],
  file: (f) => { const u = new FileUploadBuilder().setMaxValues(f.files ?? 1); if (f.types) u.setFileTypes(f.types); return ['FileUpload', u]; },
  color: (f) => { const c = new ColorPickerBuilder(); if (/^#[0-9a-f]{6}$/i.test(f.value ?? '')) c.setDefaultColor(parseInt(f.value.slice(1), 16)); return ['ColorPicker', c]; },
};
export function form(id, title, fields) {
  return new ModalBuilder().setCustomId(id).setTitle(clip(title, 45)).addLabelComponents(fields.filter(Boolean).slice(0, 5).map((f) => {
    const [kind, c] = (control[f.type ?? 'short'] ?? control.short)(f);
    c.setCustomId(f.id);
    if (kind !== 'Checkbox') c.setRequired(f.required !== false);
    const l = new LabelBuilder().setLabel(clip(f.label, 45))[`set${kind}Component`](c);
    if (f.help) l.setDescription(clip(f.help, 100));
    return l;
  }));
}
// { fieldId: text | true | ['a', 'b'] | '#rrggbb' | [{ name, url, type, size }] }. Works on old forms too.
export function answers(i) {
  const out = {};
  for (const [key, f] of i.fields.fields) {
    out[key] = f.type === ComponentType.FileUpload ? [...(i.fields.getUploadedFiles(key)?.values() ?? [])].map((a) => ({ name: a.name, url: a.url, type: a.contentType, size: a.size }))
      : f.type === ComponentType.ColorPicker ? (f.value == null ? '' : `#${f.value.toString(16).padStart(6, '0')}`)
        : [ComponentType.CheckboxGroup].includes(f.type) ? [...f.values]
          : 'values' in f ? f.values[0] ?? '' : f.value ?? '';
  }
  return out;
}

// A button. `style` is primary, secondary, success, danger or a URL (then it is a link button).
export function button(id, label, style = 'secondary', emoji) {
  const b = new ButtonBuilder().setLabel(String(label).slice(0, 80));
  if (/^https?:\/\//.test(id)) b.setStyle(ButtonStyle.Link).setURL(id);
  else b.setCustomId(id).setStyle(STYLES[style] ?? ButtonStyle.Secondary);
  if (emoji) b.setEmoji(emoji);
  return b;
}
export const row = (...components) => new ActionRowBuilder().addComponents(components.flat().filter(Boolean));
export const section = (md, accessory) => {
  if (!accessory) return text(md);
  const s = new SectionBuilder().addTextDisplayComponents(text(md));
  return accessory instanceof ButtonBuilder ? s.setButtonAccessory(accessory) : s.setThumbnailAccessory(accessory);
};

// card({ color, parts }): `parts` are builders from this file; arrays are flattened, falsy values skipped.
export function card({ color = 0x5865f2, parts = [] }) {
  const c = new ContainerBuilder().setAccentColor(color);
  for (const p of parts.flat().filter(Boolean)) place(c, p);
  return c;
}
function place(c, p) {
  if (p instanceof TextDisplayBuilder) c.addTextDisplayComponents(p);
  else if (p instanceof SeparatorBuilder) c.addSeparatorComponents(p);
  else if (p instanceof SectionBuilder) c.addSectionComponents(p);
  else if (p instanceof MediaGalleryBuilder) c.addMediaGalleryComponents(p);
  else if (p instanceof ActionRowBuilder) c.addActionRowComponents(p);
  else if (p instanceof CollapsibleBuilder) c.addCollapsibleComponents(p);
}

// The message body for send / reply / edit. `ephemeral` replies are private.
export const msg = (components, { ephemeral = false, users, roles } = {}) => ({
  components: [components].flat(),
  flags: MessageFlags.IsComponentsV2 | (ephemeral ? MessageFlags.Ephemeral : 0),
  allowedMentions: { parse: [], users: users ?? [], roles: roles ?? [] },
});

export const hex = (s, fallback = 0x5865f2) => (/^#[0-9a-f]{6}$/i.test(s ?? '') ? parseInt(s.slice(1), 16) : fallback);

export const v2 = { text, sep, thumb, gallery, button, row, section, card, msg, hex, bar, fold, more, form, answers };

import {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ContainerBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder, MessageFlags,
  SectionBuilder, SeparatorBuilder, SeparatorSpacingSize, TextDisplayBuilder, ThumbnailBuilder,
} from 'discord.js';

// Thin helpers for Discord Components V2 ("cards"). A V2 message has no content or embeds: only components.
// Modules use them through the `v2` object of the module API, so they never import discord.js builders for this.

const STYLES = { primary: ButtonStyle.Primary, secondary: ButtonStyle.Secondary, success: ButtonStyle.Success, danger: ButtonStyle.Danger };
const clip = (s, n = 3800) => (String(s).length > n ? `${String(s).slice(0, n - 1)}…` : String(s));

export const text = (md) => new TextDisplayBuilder().setContent(clip(md));
export const sep = (big = false) => new SeparatorBuilder().setDivider(true).setSpacing(big ? SeparatorSpacingSize.Large : SeparatorSpacingSize.Small);
export const thumb = (url) => new ThumbnailBuilder().setURL(url);
export const gallery = (...urls) => new MediaGalleryBuilder().addItems(urls.filter(Boolean).map((u) => new MediaGalleryItemBuilder().setURL(u)));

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
  const s = new SectionBuilder().addTextDisplayComponents(text(md));
  return accessory instanceof ButtonBuilder ? s.setButtonAccessory(accessory) : s.setThumbnailAccessory(accessory);
};

// card({ color, parts }): `parts` are builders from this file; arrays are flattened, falsy values skipped.
export function card({ color = 0x5865f2, parts = [] }) {
  const c = new ContainerBuilder().setAccentColor(color);
  for (const p of parts.flat().filter(Boolean)) {
    if (p instanceof TextDisplayBuilder) c.addTextDisplayComponents(p);
    else if (p instanceof SeparatorBuilder) c.addSeparatorComponents(p);
    else if (p instanceof SectionBuilder) c.addSectionComponents(p);
    else if (p instanceof MediaGalleryBuilder) c.addMediaGalleryComponents(p);
    else if (p instanceof ActionRowBuilder) c.addActionRowComponents(p);
  }
  return c;
}

// The message body for send / reply / edit. `ephemeral` replies are private.
export const msg = (components, { ephemeral = false, users, roles } = {}) => ({
  components: [components].flat(),
  flags: MessageFlags.IsComponentsV2 | (ephemeral ? MessageFlags.Ephemeral : 0),
  allowedMentions: { parse: [], users: users ?? [], roles: roles ?? [] },
});

export const hex = (s, fallback = 0x5865f2) => (/^#[0-9a-f]{6}$/i.test(s ?? '') ? parseInt(s.slice(1), 16) : fallback);

export const v2 = { text, sep, thumb, gallery, button, row, section, card, msg, hex };

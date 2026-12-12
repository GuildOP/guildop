import { run } from './db.js';
import { getSetting, saveSiteSettings, siteSettings } from './settings.js';
import { now } from './util.js';

const PRIVACY = {
  en: `# Privacy

This site belongs to a Discord community. We keep only what is needed to run it.

## What we store
- Your Discord ID, display name and avatar, when you sign in with Discord.
- What you write here: your profile (bio, links).
- Your activity level (XP and message count) in our Discord server, if the Levels module is on.
- Moderation records (warnings, kicks, bans) kept by our moderators for the safety of the community.

## What we do not do
- No ads, no trackers, no analytics, no data sold or shared with third parties.
- One exception: when this site was first set up, it told the GuildOP community that a new install exists (server name, member count, GuildOP version). That is a single message and nothing more.
- One cookie only: your login session. It is needed for the site to work.

## Your rights
- **Download** a copy of your data from your profile settings.
- **Delete** your account from your profile settings. Moderation records are kept.
- Questions? Ask a moderator in our Discord server.

Your data lives on this community's own server.
`,
  fr: `# Confidentialité

Ce site appartient à une communauté Discord. Nous ne gardons que le nécessaire pour le faire fonctionner.

## Ce que nous conservons
- Ton identifiant Discord, ton nom d'affichage et ton avatar, quand tu te connectes avec Discord.
- Ce que tu écris ici : ton profil (bio, liens).
- Ton niveau d'activité (XP et nombre de messages) dans notre serveur Discord, si le module Niveaux est actif.
- Les dossiers de modération (avertissements, expulsions, bannissements) tenus par nos modérateurs pour la sécurité de la communauté.

## Ce que nous ne faisons pas
- Aucune publicité, aucun traceur, aucune analyse, aucune donnée vendue ou partagée avec des tiers.
- Un seul témoin (cookie) : ta session de connexion, nécessaire au fonctionnement du site.

## Tes droits
- **Télécharger** une copie de tes données depuis les paramètres de ton profil.
- **Supprimer** ton compte depuis les paramètres de ton profil. Les dossiers de modération sont conservés.
- Des questions ? Écris à un modérateur sur notre serveur Discord.

Tes données sont hébergées sur le propre serveur de cette communauté.
`,
};

// First start only: a privacy page, so the site is not empty.
export function seed() {
  if (getSetting('seeded')) return;
  const locale = siteSettings().locale;
  const t = now();
  run("INSERT INTO pages (slug, title, body, published, in_nav, position, updated_at) VALUES ('privacy', ?, ?, 1, 0, 90, ?)", locale === 'fr' ? 'Confidentialité' : 'Privacy', PRIVACY[locale], t);
  run("INSERT INTO settings (key, value) VALUES ('seeded', 'true')");
  saveSiteSettings({});
}

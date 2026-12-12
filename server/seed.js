import { get, run } from './db.js';
import { getSetting, saveSiteSettings, siteSettings } from './settings.js';
import { now } from './util.js';

const PRIVACY = {
  en: `# Privacy

This site belongs to a Discord community. We keep only what is needed to run it.

## What we store
- Your Discord ID, display name and avatar, when you sign in with Discord.
- What you write here: your profile, forum posts, and blog comments if enabled.
- Your activity level (XP and message count) in our Discord server, if the Levels module is on.
- Moderation records (warnings, kicks, bans) kept by our moderators for the safety of the community.

## What we do not do
- No ads, no trackers, no analytics, no data sold or shared with third parties.
- One cookie only: your login session. It is needed for the site to work.

## Your rights
- **Download** a copy of your data from your profile settings.
- **Delete** your account from your profile settings. Your forum posts stay but lose your name. Moderation records are kept.
- Questions? Ask a moderator in our Discord server.

Your data lives on this community's own server.
`,
  fr: `# Confidentialité

Ce site appartient à une communauté Discord. Nous ne gardons que le nécessaire pour le faire fonctionner.

## Ce que nous conservons
- Ton identifiant Discord, ton nom d'affichage et ton avatar, quand tu te connectes avec Discord.
- Ce que tu écris ici : ton profil et tes messages du forum.
- Ton niveau d'activité (XP et nombre de messages) dans notre serveur Discord, si le module Niveaux est actif.
- Les dossiers de modération (avertissements, expulsions, bannissements) tenus par nos modérateurs pour la sécurité de la communauté.

## Ce que nous ne faisons pas
- Aucune publicité, aucun traceur, aucune analyse, aucune donnée vendue ou partagée avec des tiers.
- Un seul témoin (cookie) : ta session de connexion, nécessaire au fonctionnement du site.

## Tes droits
- **Télécharger** une copie de tes données depuis les paramètres de ton profil.
- **Supprimer** ton compte depuis les paramètres de ton profil. Tes messages du forum restent mais perdent ton nom. Les dossiers de modération sont conservés.
- Des questions ? Écris à un modérateur sur notre serveur Discord.

Tes données sont hébergées sur le propre serveur de cette communauté.
`,
};

// First start only: a privacy page, a first forum category and a welcome post, so the site is not empty.
export function seed() {
  if (getSetting('seeded')) return;
  const locale = siteSettings().locale;
  const t = now();
  run("INSERT INTO pages (slug, title, body, published, in_nav, position, updated_at) VALUES ('privacy', ?, ?, 1, 0, 90, ?)", locale === 'fr' ? 'Confidentialité' : 'Privacy', PRIVACY[locale], t);
  if (!get('SELECT 1 FROM forum_categories')) {
    run('INSERT INTO forum_categories (name, description, position) VALUES (?, ?, 0)', locale === 'fr' ? 'Général' : 'General', locale === 'fr' ? 'Discussions libres entre membres.' : 'Open discussion between members.');
  }
  run("INSERT INTO settings (key, value) VALUES ('seeded', 'true')");
  saveSiteSettings({});
}

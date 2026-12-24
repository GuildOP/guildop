# Commandes

Les commandes slash sont enregistrées par serveur, seulement pour les modules activés. Tape `/` dans Discord pour les voir.

## Intégrées

| Commande | Module | Qui | Ce qu'elle fait |
| --- | --- | --- | --- |
| `/rank [user]` | Niveaux | Tout le monde | Affiche ton niveau et ton XP, ou ceux de quelqu'un |
| `/leaderboard` | Niveaux | Tout le monde | Meilleurs membres par XP |
| `/privacy` | Confidentialité | Tout le monde | Lire la politique, télécharger ou effacer tes propres données |
| `/embed` | Éditeur d'embeds | Gérer le serveur | Ouvre l'éditeur d'embeds |
| **Modifier dans GuildOP** | Éditeur d'embeds | Gérer le serveur | Clic droit sur un message du bot, puis Apps, pour le modifier |
| `/warn user [reason]` | Modération | Modérer les membres | Avertit un membre et garde un dossier |
| `/warnings user` | Modération | Modérer les membres | Affiche l'historique d'un membre |
| `/timeout user minutes [reason]` | Modération | Modérer les membres | Met un membre en sourdine, jusqu'à 40320 minutes |
| `/kick user [reason]` | Modération | Modérer les membres | Expulse un membre |
| `/ban user [reason] [delete_days]` | Modération | Modérer les membres | Bannit un membre et peut supprimer 0 à 7 jours de messages |

Les commandes de modération sont limitées par les permissions Discord : seules les personnes qui peuvent déjà modérer les voient. Elles écrivent dans le salon de logs de modération que tu choisis, et peuvent envoyer un message privé au membre.

## Des modules

La plupart des modules de la boutique fonctionnent avec des panneaux et des boutons que tu publies depuis l'admin. Ceux-ci ajoutent une commande :

| Commande | Module |
| --- | --- |
| `/activity` | Rapport d'activité |
| `/quarantine`, `/release` | Anti-nuke |
| `/bastion` | Bastion |
| `/farm` | Ferme |
| `/game` | Mini-jeux |
| `/invites` | Suivi des invitations |
| `/garage` | Mécano |
| `/role` | Actions de rôle |

**Commandes personnalisées** te permet de créer les tiennes.

## Bienvenue et rôles automatiques

Ils n'ont pas de commandes. Les messages de bienvenue et les rôles automatiques agissent quand quelqu'un arrive ou part.

## Tu ne vois pas une commande ?

1. Vérifie que le module est activé dans **Admin, Modules**.
2. Laisse une minute à Discord, puis recharge avec `Ctrl+R`.
3. Vérifie que le bot a été invité avec le scope `applications.commands`.

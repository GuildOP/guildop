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
| `/timeout user duration [reason]` | Modération | Modérer les membres | Met un membre en sourdine : `10m`, `1h30`, `2j`, 28 jours au maximum |
| `/untimeout user` | Modération | Modérer les membres | Termine une sourdine |
| `/kick user [reason]` | Modération | Expulser des membres | Expulse un membre |
| `/ban user [reason] [duration] [delete_days]` | Modération | Bannir des membres | Bannit pour toujours, ou pour un temps (`7j`), et peut supprimer 0 à 7 jours de messages |
| `/unban user` | Modération | Bannir des membres | Débannit quelqu'un, avec son identifiant |
| `/purge count [user] [only]` | Modération | Gérer les messages | Supprime des messages récents, d'une personne ou d'un genre |
| `/slowmode duration [channel]` | Modération | Gérer les salons | Fait attendre entre deux messages |
| `/lock [channel]`, `/unlock [channel]` | Modération | Gérer les salons | Ferme un salon, puis le remet exactement comme avant |
| `/note user text` | Modération | Modérer les membres | Note d'équipe, le membre n'est pas averti |
| `/nick user [name]` | Modération | Gérer les pseudos | Change ou retire un surnom |
| `/case show`, `reason`, `delete` | Modération | Modérer les membres | Lit, corrige ou supprime un dossier. Celui d'un autre exige Gérer le serveur |
| **Avertir**, **Historique** | Modération | Modérer les membres | Clic droit sur un membre, puis Applications |
| `/xp action user amount` | Niveaux | Gérer le serveur | Donne, retire ou fixe l'XP |
| `/help` | Commandes de tous les jours | Tout le monde | Ce que le bot peut faire pour toi |
| `/settings` | Commandes de tous les jours | Tout le monde | Ta langue et le texte simple |
| `/userinfo`, `/serverinfo`, `/avatar` | Commandes de tous les jours | Tout le monde | Un membre, le serveur, une photo |
| `/afk [reason]` | Commandes de tous les jours | Tout le monde | Dit que tu es absent quand on te mentionne |
| `/report user` | Commandes de tous les jours | Tout le monde | Avertit l'équipe en privé. Aussi : clic droit sur un message, Applications |
| `/say [channel]` | Commandes de tous les jours | Gérer le serveur | Écrit avec le bot |

Les commandes de modération sont limitées par les permissions Discord : seules les personnes qui peuvent déjà modérer les voient. Elles écrivent dans le salon de logs de modération que tu choisis, et peuvent envoyer un message privé au membre.

## Des modules

La plupart des modules de la boutique fonctionnent avec des panneaux et des boutons que tu publies depuis le tableau de bord. Ceux-ci ajoutent une commande :

| Commande | Module |
| --- | --- |
| `/ticket` | Tickets |
| `/remind`, `/reminders` | Rappels |
| `/birthday` | Anniversaires |
| `/suggest` | Suggestions |
| `/poll` | Sondages |
| `/giveaway` | Concours |
| `/event` | Événements |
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

1. Vérifie que le module est activé dans **Tableau de bord, Modules**.
2. Laisse une minute à Discord, puis recharge avec `Ctrl+R`.
3. Vérifie que le bot a été invité avec le scope `applications.commands`.

# Modules

Un module est une fonction du bot. Tu actives ou désactives les modules dans **Admin, Modules**, et chacun a son propre formulaire de réglages.

## Intégrés

- **Journaux.** Des journaux complets dans sept salons, créés en un clic. Chaque entrée de l'audit log de Discord est publiée dans le bon salon, avec en plus ce que l'audit log n'enregistre pas. Voir « Journaux » plus bas.
- **Bienvenue et au revoir.** Un message dans un salon quand quelqu'un arrive ou part, en texte ou en carte, plus un message privé optionnel au nouveau membre. Les variables comme le nom du membre et le nom du serveur sont expliquées dans le formulaire.
- **Rôles automatiques.** Donne des rôles aux nouveaux membres et d'autres rôles aux nouveaux bots.
- **Niveaux.** Les membres gagnent de l'XP en discutant, avec un XP minimum et maximum par message, un délai entre deux gains, des annonces de niveau, des rôles en récompense et des salons sans XP. Les niveaux apparaissent sur le profil et le classement.
- **Modération.** Avertir, mettre en sourdine, expulser et bannir, avec historique et salon de logs.
- **Éditeur d'embeds.** Ajoute `/embed` et une action clic droit. Voir [le panneau admin](/docs/admin).

## Journaux

Ouvre **Admin, Modules, Journaux** et appuie sur **Créer la catégorie et les salons**. GuildOP construit une catégorie privée `📋┆LOGS` avec sept salons, visibles seulement du staff (rôles avec Gérer le serveur, Modérer les membres ou Administrateur) et en lecture seule pour eux, puis active le module. Si tu le relances, il réutilise ce qui existe.

| Salon | Ce qui s'y trouve |
| --- | --- |
| `💬┆message-logs` | Messages supprimés et modifiés avec leur texte, suppressions en masse, épingles, messages retirés par un modérateur |
| `👥┆member-logs` | Arrivées et départs, pseudos, rôles donnés ou retirés, bots ajoutés |
| `🔨┆mod-logs` | Bannissements, débannissements, expulsions, sourdines, nettoyages, règles et blocages AutoMod |
| `🎙┆voice-logs` | Arrivées, départs et déplacements, micros coupés, casques coupés, diffusions et caméra |
| `📁┆channel-logs` | Salons, fils, permissions de salon, scènes |
| `🎭┆role-logs` | Rôles créés, modifiés et supprimés, avec les changements |
| `⚙┆server-logs` | Réglages du serveur, invitations, webhooks, émojis, autocollants, événements, intégrations et toute autre entrée de l'audit log |

Chaque entrée de l'audit log est publiée, donc rien n'est perdu : une action sans salon dédié va dans `server-logs`. Chaque entrée montre qui l'a faite, la cible, la raison et ce qui a changé. Tu peux pointer n'importe quel type vers un salon que tu as déjà, ignorer certains salons et ignorer les bots.

Le bot a besoin de la permission **Voir les logs du serveur** (View Audit Log), et **Gérer les salons** pour l'installation en un clic. Le texte des messages n'est disponible que pour les messages envoyés pendant que le bot tournait, et avec `MESSAGE_CONTENT=1` (voir [Réglages](/docs/config)).

## La boutique de modules

Ouvre **Admin, Boutique**. Le catalogue vient du dépôt public [guildop-modules](https://github.com/GuildOP/guildop-modules) et compte actuellement douze modules :

| Module | Ce qu'il fait |
| --- | --- |
| Suggestions | Les membres suggèrent, tout le monde vote avec des boutons, le staff approuve ou refuse |
| Sondages | Sondages rapides avec boutons |
| Tickets | Salons de support privés avec un bouton de fermeture |
| Concours | Prix chronométrés avec un tirage équitable |
| Starboard | Les messages populaires sont épinglés dans un salon vitrine |
| Anniversaires | Annonces et rôle optionnel pour la journée |
| Rappels | `/remind` dans un salon ou en message privé |
| Boutons de rôles | Les membres choisissent leurs rôles depuis un message |
| Logs | Modifications, suppressions, arrivées et départs dans un salon de logs |
| Automod | Mots bloqués, invitations, liens et spam de mentions |
| Vérification | Un bouton qui donne leur rôle aux nouveaux membres |
| Tags | Réponses enregistrées aux questions fréquentes |

Pour installer : appuie sur **Installer**, redémarre quand on te le demande, puis active le module dans **Modules** et remplis son formulaire. Certains modules demandent des permissions ou un intent en plus. Par exemple Automod demande `MESSAGE_CONTENT=1`. La page de la boutique l'indique avant l'installation.

## Écrire le tien

Un module est un dossier avec un `module.json` et un `index.js`. Il peut ajouter des commandes, réagir à des événements, gérer des boutons et des menus, lancer des tâches de fond et garder ses propres réglages et tables. Copie un petit module comme `tags` du catalogue et modifie-le. La référence complète est [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Mets ton dossier dans `data/modules/` pour l'essayer, et ouvre une pull request sur le catalogue pour le partager.

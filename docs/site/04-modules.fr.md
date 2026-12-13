# Modules

Un module est une fonction du bot. Tu actives ou désactives les modules dans **Admin, Modules**, et chacun a son propre formulaire de réglages.

## Intégrés

- **Bienvenue et au revoir.** Un message dans un salon quand quelqu'un arrive ou part, en texte ou en carte, plus un message privé optionnel au nouveau membre. Les variables comme le nom du membre et le nom du serveur sont expliquées dans le formulaire.
- **Rôles automatiques.** Donne des rôles aux nouveaux membres et d'autres rôles aux nouveaux bots.
- **Niveaux.** Les membres gagnent de l'XP en discutant, avec un XP minimum et maximum par message, un délai entre deux gains, des annonces de niveau, des rôles en récompense et des salons sans XP. Les niveaux apparaissent sur le profil et le classement.
- **Modération.** Avertir, mettre en sourdine, expulser et bannir, avec historique et salon de logs.
- **Éditeur d'embeds.** Ajoute `/embed` et une action clic droit. Voir [le panneau admin](/docs/admin).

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

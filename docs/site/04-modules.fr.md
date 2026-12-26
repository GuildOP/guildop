# Modules

Un module est une fonction du bot. Tu actives ou désactives les modules dans **Tableau de bord, Modules**, et chacun a son propre formulaire de réglages.

## Intégrés

- **Journaux.** Des journaux complets dans sept salons, créés en un clic. Chaque entrée de l'audit log de Discord est publiée dans le bon salon, avec en plus ce que l'audit log n'enregistre pas. Voir « Journaux » plus bas.
- **Bienvenue et au revoir.** Un message dans un salon quand quelqu'un arrive ou part, en texte ou en carte, plus un message privé optionnel au nouveau membre. Les variables comme le nom du membre et le nom du serveur sont expliquées dans le formulaire.
- **Rôles automatiques.** Donne des rôles aux nouveaux membres et d'autres rôles aux nouveaux bots.
- **Niveaux.** Les membres gagnent de l'XP en discutant, avec un XP minimum et maximum par message, un délai entre deux gains, des annonces de niveau, des rôles en récompense et des salons sans XP. Les niveaux apparaissent sur le profil et le classement.
- **Modération.** Avertir, mettre en sourdine, expulser, bannir pour un temps ou pour toujours, nettoyer, verrouiller et ralentir un salon. Historique, salon de logs et sanctions automatiques après un nombre d'avertissements.
- **Commandes de tous les jours.** `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report` et `/say`. Chacune se désactive. Choisis le salon qui reçoit les signalements.
- **Confidentialité.** Ajoute `/privacy` : les membres lisent la politique, téléchargent leurs données et les effacent. Actif par défaut. Voir [Confidentialité et Loi 25](/docs/privacy).
- **Éditeur d'embeds.** Ajoute `/embed` et une action clic droit. Voir [le tableau de bord](/docs/admin).

## Journaux

Ouvre **Tableau de bord, Modules, Journaux** et appuie sur **Créer la catégorie et les salons**. GuildOP construit une catégorie privée `📋┆LOGS` avec sept salons, visibles seulement du staff (rôles avec Gérer le serveur, Modérer les membres ou Administrateur) et en lecture seule pour eux, puis active le module. Si tu le relances, il réutilise ce qui existe.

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

Ouvre **Tableau de bord, Boutique**. Le catalogue vient du dépôt public [guildop-modules](https://github.com/GuildOP/guildop-modules) et compte 45 modules :

### Sécurité

| Module | Ce qu'il fait |
| --- | --- |
| Anti-nuke | Arrête un compte administrateur qui se met à supprimer des salons ou des rôles, ou à bannir en série. |
| Anti-raid | Détecte les vagues d'arrivées, les comptes suspects et les mentions de masse. Met les invitations en pause, bannit toute une vague en un bouton et peut verrouiller le serveur. |
| Appels de bannissement | Les personnes bannies font appel depuis un message privé ou un panneau, le staff vote, et le bannissement est levé quand assez de votes disent oui ou à la fin du délai. |
| AutoMod | Supprime les messages avec mots bloqués, invitations, liens, trop de mentions, majuscules ou émojis, répétitions ou pourriel, et peut mettre le membre en sourdine. |
| AutoMod de Discord | Configure l'AutoMod de Discord : les mauvais messages sont arrêtés avant que quelqu'un les voie, même quand le bot est éteint. |
| Pot de miel | Un salon piège : les bots de pourriel et les comptes volés qui y écrivent sont retirés aussitôt. |
| Journaux | Journalise messages, membres, rôles, salons, bannissements, vocal et fils dans un salon. |
| Sauvegarde des rôles | Sauvegarde chaque rôle et qui le porte, chaque jour, et les ramène après un accident ou une attaque. |
| Actions de rôle | Permet à des membres du staff de donner ou retirer des rôles précis, sans la permission Gérer les rôles. |
| Vérification | Les nouveaux ne voient qu'un salon avant de se vérifier, en un clic, avec un petit calcul ou un code. Installation complète en un bouton, âge de compte minimum, journal et expulsion facultative des non-vérifiés. |
| Filtre de mots | Retire les messages qui contiennent des mots interdits. Voit à travers les accents, le l33t et les caractères invisibles. |

### Communauté

| Module | Ce qu'il fait |
| --- | --- |
| Rapport d'activité | Compte les messages et le temps vocal, puis publie un classement chaque jour. Aucun texte de message n'est gardé. |
| Anniversaires | Anniversaires avec un panneau pour les membres, carte d'annonce, rôle d'anniversaire pour la journée et liste des prochains. |
| Confessions | Messages anonymes avec un bouton pour répondre anonymement. Tu choisis si le staff peut voir qui a écrit. |
| Événements | Crée de vrais événements Discord, une fois ou chaque semaine, les annonce et les rappelle avant le début. |
| Concours | Concours lancés depuis le panneau : carte en direct, participations bonus, rôle requis, tirage auto et nouveau tirage. |
| Suivi des invitations | Dit qui a invité qui, classe les recruteurs, donne des rôles selon le nombre d'invitations, et crée des invitations qui donnent des rôles. |
| Alertes Kick | Annonce quand des streameurs Kick sont en direct, garde la carte à jour, puis la ferme. |
| Sondages | Sondages avec /poll ou depuis le panneau : résultats en direct sur une carte, ou sondages de Discord. Choix multiples, résultats cachés, fermeture automatique. |
| Starboard | Les messages qui reçoivent assez de ⭐ sont publiés dans un salon starboard. |
| Suggestions | Suggestions avec bouton de formulaire, votes en direct, boutons de traitement pour le personnel, fils et salon des résultats. |
| Vocaux temporaires | Rejoins un salon, obtiens le tien. Boutons pour renommer, limiter, verrouiller. Il disparaît une fois vide. |
| Alertes Twitch | Annonce quand des streameurs Twitch sont en direct, garde la carte à jour, puis la ferme. |

### Soutien

| Module | Ce qu'il fait |
| --- | --- |
| Formulaires | Candidatures et formulaires : texte, choix, menus, cases à cocher, membres et fichiers. Le staff accepte ou refuse avec un bouton, les rôles suivent. |
| Tickets | Tickets dans des salons ou des fils privés : types avec leurs questions, prise en charge, priorité, réponses et transcriptions sur le site, restauration et fermeture automatique. |
| Soutien vocal | Une salle d'attente appelle le staff, qui amène la personne dans une salle libre avec un bouton. |

### Outils

| Module | Ce qu'il fait |
| --- | --- |
| Mots déclencheurs | Le bot répond, ou donne un rôle, quand un message contient un mot choisi, comme $regles. |
| Constructeur de serveur | Construit un ensemble de salons à partir d'un modèle ou de ta propre liste, exporte ta structure, verrouille des salons. |
| Salons compteurs | Des salons vocaux dont le nom affiche un nombre en direct : membres, en ligne, boosts, porteurs d'un rôle. |
| Rôles entre serveurs | Un rôle sur un serveur donne un rôle sur un autre. Pour les communautés qui ont plus d'un serveur. |
| Commandes personnalisées | Crée tes propres commandes : texte ou carte, image, rôles à donner ou à retirer, qui peut l'utiliser. |
| Fil GitHub | Publie les nouveaux commits et les nouvelles versions de n'importe quel dépôt public. Aucune clé requise. |
| Rappels | Les membres créent des rappels avec /remind, un clic droit sur un message ou un bouton. Une fois, chaque jour ou chaque semaine. |
| Boutons de rôles | Panneaux de rôles avec boutons ou menu déroulant, plusieurs panneaux, mode exclusif et descriptions. Tout se construit dans le panneau. |
| Étiquettes (FAQ) | Un panneau FAQ : questions et réponses avec images, en menu déroulant, en boutons ou en sections à déplier. |

### Jeux

| Module | Ce qu'il fait |
| --- | --- |
| Serveurs AMP | État en direct de tes serveurs de jeu CubeCoders AMP, avec les boutons démarrer, arrêter et redémarrer pour les rôles choisis. |
| Bastion | Jeu de château : récolte de l'or, construis, lève une armée et attaque les autres membres. |
| Équipes esport | Fiches d'équipe avec alignement, encadrement et liens, plus les annonces de matchs et de résultats. |
| Ferme | Jeu de ferme : plante, récolte, vends, achète des parcelles et grimpe au classement. |
| Serveur FiveM | Tableau en direct de ton serveur FiveM : en ligne ou non, joueurs, bouton rejoindre, alerte quand il tombe. |
| Jeux gratuits | Annonce les jeux gratuits à garder sur Epic, Steam, GOG, Ubisoft et itch.io. |
| Mini-jeux | Pile ou face, dés, boule magique, roche papier ciseaux, tic-tac-toe, quiz et un classement. |
| Mécano | Jeu de garage : répare des autos pendant ton absence, gagne ta paie, achète des baies et des outils. |
| Notes de mise à jour | Publie les notes de mise à jour de tes jeux Steam dès leur sortie. |
| Serveur RedM | Tableau en direct de ton serveur RedM : en ligne ou non, joueurs, bouton rejoindre, alerte quand il tombe. |

Pour installer : appuie sur **Installer**, redémarre quand on te le demande, puis active le module dans **Modules** et remplis son formulaire. Certains modules demandent des permissions ou un intent en plus. Par exemple Automod demande `MESSAGE_CONTENT=1`. La page de la boutique l'indique avant l'installation.

## Écrire le tien

Un module est un dossier avec un `module.json` et un `index.js`. Il peut ajouter des commandes, réagir à des événements, gérer des boutons et des menus, lancer des tâches de fond et garder ses propres réglages et tables. Copie un petit module comme `tags` du catalogue et modifie-le. La référence complète est [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Mets ton dossier dans `data/modules/` pour l'essayer, et ouvre une pull request sur le catalogue pour le partager.

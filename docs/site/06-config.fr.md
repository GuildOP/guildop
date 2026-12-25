# Réglages dans .env

Le fichier `.env` dans le dossier de GuildOP contient les réglages. Redémarre après l'avoir modifié : `sudo systemctl restart guildop`. Le script d'installation l'écrit pour toi.

## Obligatoires

| Nom | Ce que c'est |
| --- | --- |
| `PUBLIC_URL` | L'adresse de ton site, par exemple `https://bot.exemple.com` |
| `DISCORD_TOKEN` | Le jeton du bot. Garde-le secret |
| `DISCORD_CLIENT_ID` | L'ID de l'application |
| `DISCORD_CLIENT_SECRET` | Le secret client OAuth2. Garde-le secret |
| `GUILD_ID` | L'ID de ton serveur Discord |

## Optionnels

| Nom | Défaut | Ce que ça fait |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | vide | Jusqu'à deux autres serveurs (par exemple un serveur du staff), séparés par des virgules. Chacun a ses propres réglages de modules. Le site appartient au serveur principal |
| `ADMIN_USER_IDS` | vide | ID d'utilisateurs Discord qui sont admins même sans la permission Administrateur |
| `DEFAULT_LOCALE` | `en` | La langue du site et des messages que tout le monde lit : `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id`, ou [une que tu ajoutes](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). Les visiteurs peuvent changer pour eux-mêmes |
| `MESSAGE_CONTENT` | `0` | Mets `1` pour afficher les messages écrits par des gens dans les flux et les logs. Active d'abord **Message Content Intent** dans le Portail développeur |
| `LOCAL_HOSTS` | vide | Adresses de ta machine ou de ton réseau que les modules peuvent appeler, séparées par des virgules (un panneau AMP, un serveur de jeu). Sinon, toute adresse privée est refusée |
| `BACKUP_KEEP` | `14` | Nombre de copies quotidiennes de la base à garder. `0` les désactive |
| `HOSTED_BY` | vide | Si tu héberges GuildOP pour quelqu'un d'autre : ton nom et l'endroit où sont les serveurs, affichés dans la politique de confidentialité |
| `ANNOUNCE_INSTANCE` | `1` | Mets `0` pour sauter le message de bienvenue unique. Voir plus bas |
| `GITHUB_WEBHOOK_SECRET` | vide | Le secret du webhook GitHub. Voir [GitHub dans Discord](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | vide | Le salon qui reçoit les changements du code |
| `GITHUB_RELEASES_CHANNEL_ID` | vide | Le salon qui reçoit les nouvelles versions |

## Avancés

| Nom | Défaut | Ce que ça fait |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | L'adresse sur laquelle l'app écoute. Ton serveur web y redirige ton domaine |
| `PORT` | `3000` | Le port sur lequel elle écoute |
| `DATA_DIR` | `data` | Où se trouvent la base SQLite et les modules installés. Sauvegarde ce dossier |
| `NODE_ENV` | `production` | `development` active la connexion de test locale |

## Sauvegardes

GuildOP copie sa base de données dans `data/backups/` chaque jour et garde les 14 dernières (`BACKUP_KEEP`). `npm run backup` en fait une tout de suite, et le propriétaire du serveur Discord peut en télécharger une dans **Tableau de bord, Confidentialité**. Les copies sont sur la même machine : apportes-en une ailleurs de temps en temps, avec `data/secret.key`, qui ouvre les clés que tu as écrites dans les réglages des modules.

## Le message de bienvenue

La première fois qu'une nouvelle installation est en ligne, elle envoie un seul message à la communauté GuildOP : un identifiant aléatoire, la version, le nom de ton serveur et son nombre de membres. Rien d'autre. Mets `ANNOUNCE_INSTANCE=0` avant le premier démarrage pour l'éviter. Le code est dans `server/hello.js`.

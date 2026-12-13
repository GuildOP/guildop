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
| `DEFAULT_LOCALE` | `en` | `en` ou `fr`. Les visiteurs peuvent changer pour eux-mêmes |
| `MESSAGE_CONTENT` | `0` | Mets `1` pour afficher les messages écrits par des gens dans les flux et les logs. Active d'abord **Message Content Intent** dans le Portail développeur |
| `ANNOUNCE_INSTANCE` | `1` | Mets `0` pour sauter le message de bienvenue unique. Voir plus bas |
| `GITHUB_WEBHOOK_SECRET`, `GITHUB_CHANGELOG_CHANNEL_ID`, `GITHUB_RELEASES_CHANNEL_ID` | vide | Voir [GitHub dans Discord](/docs/github) |

## Avancés

| Nom | Défaut | Ce que ça fait |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | L'adresse sur laquelle l'app écoute. Ton serveur web y redirige ton domaine |
| `PORT` | `3000` | Le port sur lequel elle écoute |
| `DATA_DIR` | `data` | Où se trouvent la base SQLite et les modules installés. Sauvegarde ce dossier |
| `NODE_ENV` | `production` | `development` active la connexion de test locale |

## Sauvegardes

```bash
0 4 * * * cd ~/guildop && node scripts/backup.mjs
```

Ajoute cette ligne avec `crontab -e` pour une sauvegarde chaque nuit dans `data/backups/`. Copie ce dossier ailleurs de temps en temps.

## Le message de bienvenue

La première fois qu'une nouvelle installation est en ligne, elle envoie un seul message à la communauté GuildOP : un identifiant aléatoire, la version, le nom de ton serveur et son nombre de membres. Rien d'autre. Mets `ANNOUNCE_INSTANCE=0` avant le premier démarrage pour l'éviter. Le code est dans `server/hello.js`.

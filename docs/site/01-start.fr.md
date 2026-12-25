# Pour commencer

GuildOP est un bot Discord avec un site web, conçu pour **un seul serveur**. Il est gratuit et open source (MIT). Cette page t'amène de zéro à un bot qui fonctionne.

## Ce qu'il te faut

- Un serveur Discord dont tu es propriétaire ou admin.
- Un petit serveur Linux (Ubuntu) et un nom de domaine, ou une [instance hébergée](https://guildop.xyz/host) si tu préfères ne pas gérer de serveur.
- Environ dix minutes.

## 1. Créer l'application Discord

1. Ouvre le [Portail développeur Discord](https://discord.com/developers/applications) et crée une application.
2. Dans **Bot**, active **Server Members Intent**. Copie le jeton du bot.
3. Dans **OAuth2**, copie l'ID client et le secret client. Ajoute cette URL de redirection : `https://TON-DOMAINE/api/auth/callback`.
4. Invite le bot sur ton serveur avec les scopes `bot` et `applications.commands`, et la permission **Administrateur** ou celles que tes modules demandent.

## 2. Installer

Sur le serveur, avec un utilisateur normal ayant sudo :

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

L'installation demande ton domaine et les valeurs Discord, écrit `.env`, construit le site et démarre le service. Le HTTPS est configuré pour toi.

## 3. Premiers pas

1. Ouvre ton site et connecte-toi avec Discord. Tu dois être membre du serveur.
2. Ouvre **Tableau de bord**. Les admins sont les personnes avec la permission Administrateur ou Gérer le serveur sur ton serveur Discord, plus les ID dans `ADMIN_USER_IDS`.
3. Va dans **Modules** et active ce que tu veux : bienvenue, rôles automatiques, niveaux, modération.
4. Va dans **Site** pour le nom, le slogan et la langue, et dans **Apparence** pour les couleurs et la mise en page.
5. Écris le texte de ta page d'accueil dans **Site**, puis ajoute des pages et des nouvelles.

## Garder à jour

```bash
cd ~/guildop && bash scripts/update.sh
```

Le script sauvegarde la base de données, récupère la dernière version, reconstruit et redémarre. Lis d'abord le [changelog](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md) pour savoir ce qui change.

## Pour la suite

- [Le tableau de bord](/docs/admin)
- [Commandes](/docs/commands)
- [Modules](/docs/modules)
- [Réglages dans .env](/docs/config)

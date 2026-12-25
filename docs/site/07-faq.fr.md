# Dépannage et FAQ

## Le bot est hors ligne et le journal dit « disallowed intents »

Portail développeur, ton application, Bot : active **Server Members Intent**, enregistre, puis redémarre.

## « Invalid redirect_uri » à la connexion

L'URL de redirection dans le Portail développeur doit correspondre exactement à `https://TON-DOMAINE/api/auth/callback`, sans barre oblique à la fin.

## « You must be a member of our Discord server »

Tu dois être dans le serveur dont l'ID est `GUILD_ID`.

## Le site ne charge pas en HTTPS

Attends une minute après l'installation. Avec Cloudflare, vérifie que l'enregistrement pointe vers l'IP de ton serveur. Regarde ensuite les journaux du proxy.

## Un rôle a un cadenas dans le tableau de bord

Le rôle est au-dessus du rôle du bot. Dans Discord, Paramètres du serveur, Rôles, glisse le rôle **GuildOP** au-dessus.

## Les flux sont vides ou sans texte

Les flux n'affichent que les salons lisibles par tout le monde. Pour afficher les messages des gens, mets `MESSAGE_CONTENT=1` et active **Message Content Intent** dans le Portail développeur.

## Une commande slash manque

Active le module dans **Tableau de bord, Modules**, attends une minute et recharge Discord. Voir [Commandes](/docs/commands).

## Ça marche sur plusieurs serveurs ?

Une installation sert un serveur principal par choix de conception, plus jusqu'à deux serveurs en plus pour les modules. Le site appartient au serveur principal.

## Que gardez-vous sur les membres ?

La page de confidentialité de ton site le dit exactement, à partir des modules activés. Les membres peuvent télécharger ou effacer leurs données avec `/privacy` ou depuis leur profil. Pas de traqueurs, et les seuls témoins servent à la connexion. Voir [Confidentialité et Loi 25](/docs/privacy).

## Où signaler un bogue ou demander de l'aide ?

Ouvre un [ticket sur GitHub](https://github.com/GuildOP/guildop/issues) ou rejoins le Discord depuis la page d'accueil. Tu veux aider ? Lis [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md).

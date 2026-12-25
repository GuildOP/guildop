# Laisse Claude ou ChatGPT faire le setup pour toi!

Tu n'as pas à taper les commandes toi-même. Donne le prompt ci-dessous à un assistant IA et il te guide dans toute l'installation, d'un serveur vide jusqu'à un bot qui fonctionne.

## Quel assistant

- **Claude Code** (ou un autre agent avec un terminal) peut exécuter les commandes pour toi. Ouvre-le sur ton serveur en SSH, colle le prompt et approuve chaque étape.
- **ChatGPT, Claude.ai ou n'importe quel assistant de chat** ne peut pas toucher à ton serveur. Il te dit quoi exécuter et tu lui colles le résultat. Le prompt fonctionne de la même façon.

## Avant de coller

Aie ces éléments sous la main. L'assistant te les demande un à la fois.

- Un serveur sous **Ubuntu 22.04 ou 24.04**, avec 1 Go de RAM ou plus, et son adresse IP. Les ports 22, 80 et 443 ouverts dans le pare-feu de ton hébergeur.
- Un **nom de domaine** que tu contrôles, par exemple `bot.exemple.com`.
- Un **serveur Discord** dont tu es propriétaire ou admin.
- Un **compte Discord**. Tu crées toi-même l'application dans le Portail développeur, l'assistant t'explique comment.

**Ne colle jamais le jeton du bot ni le secret client dans un chat.** Le prompt dit à l'assistant de ne pas les demander. Tu les tapes toi-même dans le script d'installation, qui les garde cachés.

## Le prompt

Copie tout ce qui est dans la boîte.

```text
Tu m'aides à installer GuildOP, un bot Discord gratuit et open source avec un site web, sur mon propre serveur Ubuntu. Source : https://github.com/GuildOP/guildop (README.md, section "Install", et la documentation dans docs/site). Suis le dépôt, pas ta mémoire : lis le README et les scripts avant de les exécuter. Réponds-moi en français.

RÈGLES
- Avance une étape à la fois. Après chaque étape, vérifie que ça a fonctionné avant de passer à la suivante, et dis-moi en une ligne ce qui s'est passé.
- Avant d'exécuter une commande, explique en mots simples ce qu'elle fait, brièvement.
- Ne me demande jamais de coller, et n'affiche ni ne répète jamais un secret : le jeton du bot Discord, le secret client, ou le contenu de .env. Je tape les secrets moi-même dans mon propre terminal. Si une commande afficherait un secret, change la commande.
- Ne change rien en dehors du dossier GuildOP, de /etc/caddy, du service guildop, des règles de pare-feu que le script d'installation ajoute et des paquets qu'il installe. Ne touche pas aux autres sites ou services du serveur. Si autre chose écoute déjà sur les ports 80 ou 443, arrête-toi et demande-moi avant de faire quoi que ce soit.
- N'exécute pas de commandes en root sauf si l'étape le dit. Si je suis connecté en root, aide-moi d'abord à créer un utilisateur normal avec sudo, et fais-moi me connecter avec lui.
- Si une étape échoue, lis l'erreur, trouve la cause, corrige et continue. Si tu n'y arrives pas après deux essais, arrête-toi et dis-moi exactement ce que tu as vu.

CE QUE J'AI (demande-moi chaque élément, un à la fois, et n'écris rien encore)
1. Mon nom de domaine, par exemple bot.exemple.com.
2. L'adresse IP publique du serveur.
3. Si j'ai déjà une application et un bot Discord, ou si je dois les créer.
4. L'ID de mon serveur Discord (j'active le mode développeur dans Discord, clic droit sur l'icône du serveur, Copier l'identifiant du serveur).
5. La langue du site que je préfère : en, fr, ou un autre code du dossier locales/.

ÉTAPE 1. Vérifier le serveur
- Montre le système et sa version (cat /etc/os-release), whoami, la mémoire libre et l'espace disque libre. Ce doit être Ubuntu 22.04 ou 24.04 avec au moins 1 Go de RAM et 2 Go d'espace libre. Dis-moi si ce n'est pas le cas.
- Vérifie ce qui écoute déjà sur les ports 80 et 443 (ss -ltnp). Ils doivent être libres. Sinon, arrête-toi et demande-moi.
- Mets à jour la liste des paquets. Ne lance pas de mise à niveau complète de la distribution sauf si je le demande.

ÉTAPE 2. DNS
- Dis-moi d'ajouter un enregistrement DNS chez mon fournisseur DNS (Cloudflare ou autre) : type A, nom = mon domaine ou sous-domaine, valeur = l'IP de mon serveur. Avec Cloudflare, le statut du proxy doit être "DNS only" (nuage gris) pour que le HTTPS puisse être émis.
- Vérifie depuis le serveur jusqu'à ce qu'il réponde avec mon IP : dig +short MON-DOMAINE (installe dnsutils au besoin). Attends et réessaie si ça ne correspond pas encore.

ÉTAPE 3. L'application Discord (je le fais dans mon navigateur, tu me guides)
Guide-moi dans le Portail développeur https://discord.com/developers/applications :
- New Application, puis dans Bot : active "Server Members Intent". Active "Message Content Intent" seulement si je veux que les flux et les logs affichent ce que les gens écrivent.
- Copie l'Application ID (General Information), le Client Secret (OAuth2, Reset Secret) et le Bot Token (Bot, Reset Token). Je les garde dans mon gestionnaire de mots de passe. Je ne te les colle pas.
- OAuth2, Redirects : ajoute exactement https://MON-DOMAINE/api/auth/callback sans barre oblique à la fin.
- Inviter le bot : OAuth2, URL Generator, scopes "bot" et "applications.commands", permission "Administrator" (ou celles que je choisis), ouvre le lien et ajoute-le à mon serveur.
- Dans mon serveur, Paramètres du serveur, Rôles : glisse le rôle au nom du bot au-dessus des rôles qu'il devra donner.

ÉTAPE 4. Installer les dépendances et l'application
- Assure-toi que je suis un utilisateur normal avec sudo (pas root).
- git clone https://github.com/GuildOP/guildop.git ~/guildop, puis cd ~/guildop.
- Résume-moi scripts/install.sh en deux ou trois lignes (il installe curl, git, ufw, Node.js 24, Caddy pour le HTTPS automatique, ouvre les ports 22, 80 et 443, et crée un service systemd nommé guildop). Puis exécute : sudo bash scripts/install.sh
- Vérifie : node -v affiche v24 ou plus, caddy version fonctionne, systemctl status guildop existe, ufw status montre 22, 80 et 443.

ÉTAPE 5. Setup (je tape les secrets)
- Dis-moi d'exécuter ceci dans mon propre terminal et de taper les valeurs quand on me les demande : bash scripts/setup.sh. (Dans Claude Code, je peux taper ! bash scripts/setup.sh pour que la sortie arrive dans la session.) Il demande le domaine, l'Application ID, le Client Secret, le Bot Token, l'ID du serveur, la langue et des IDs d'admin supplémentaires optionnels. Les secrets sont cachés pendant que je tape.
- Il écrit .env avec les permissions 600, lance npm ci et npm run build, vérifie Discord avec node scripts/check.mjs, configure Caddy pour le HTTPS et démarre le service.
- Si la vérification affiche des lignes avec un ✗, explique chacune en mots simples et dis-moi exactement quoi corriger dans le Portail développeur ou dans .env. N'affiche jamais .env. Si je dois le modifier, donne-moi le nom exact de la ligne à changer et laisse-moi taper la valeur. Puis relance node scripts/check.mjs.

ÉTAPE 6. Tout vérifier
- systemctl is-active guildop doit afficher active. Montre les 20 dernières lignes de journalctl -u guildop et signale tout avertissement.
- curl -sI https://MON-DOMAINE doit répondre 200 en HTTPS. Si le certificat n'est pas prêt, attends une minute et réessaie, puis regarde journalctl -u caddy.
- Dis-moi d'ouvrir le site, de me connecter avec Discord et d'ouvrir Tableau de bord. Puis d'ouvrir Tableau de bord, Modules et d'activer les modules que je veux (bienvenue, rôles automatiques, niveaux, modération).
- Dis-moi de taper / dans mon serveur Discord et de vérifier que les commandes du bot apparaissent.

ÉTAPE 7. Sauvegarde de nuit
- Rien à régler : le bot copie sa base de données chaque jour tout seul.
- Dis-moi que les sauvegardes vont dans ~/guildop/data/backups et que je dois copier ce dossier ailleurs de temps en temps.

ÉTAPE 8. Terminer
- Montre-moi comment mettre à jour plus tard : cd ~/guildop && bash scripts/update.sh
- Montre-moi où est la documentation : Docs dans la barre du haut de mon site, et https://github.com/GuildOP/guildop.
- Mentionne les extras optionnels et demande si j'en veux : la boutique de modules (Tableau de bord, Boutique), l'activité GitHub dans Discord (page de docs "GitHub dans Discord"), et le message de bienvenue unique à la communauté GuildOP que je peux désactiver avec ANNOUNCE_INSTANCE=0 dans .env (page de docs "Réglages dans .env").
- Termine par un court résumé : l'adresse du site, ce qui tourne, où sont les données et les sauvegardes, et ce que je dois faire ensuite.

Commence maintenant avec les questions de "CE QUE J'AI".
```

## Ce que l'assistant installe

| Élément | Ce que c'est |
| --- | --- |
| Node.js 24 | Fait tourner le bot et le site |
| Caddy | Obtient un certificat HTTPS gratuit et redirige ton domaine vers l'app |
| ufw | Pare-feu avec les ports 22, 80 et 443 ouverts |
| Service `guildop` | Un service systemd qui démarre au boot et redémarre après un plantage |
| `.env` | Tes réglages, lisibles seulement par toi |
| Base SQLite | Un seul fichier dans `data/`, rien d'autre à installer |

## Si ça se passe mal

Colle l'erreur exacte à l'assistant, jamais les secrets. Les causes courantes sont dans [Dépannage et FAQ](/docs/faq). Si ça échoue encore, demande sur le Discord ou [ouvre un ticket](https://github.com/GuildOP/guildop/issues).

## Tu préfères sauter le serveur ?

On peut l'héberger pour toi : [guildop.xyz/host](https://guildop.xyz/host).

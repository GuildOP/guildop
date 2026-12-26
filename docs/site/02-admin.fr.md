# Le tableau de bord

Tout ce qui touche à ton bot et à ton site se gère dans **Tableau de bord**, dans la barre du haut. Seuls les admins de ton serveur Discord le voient.

## Modules

Chaque fonction est un module que tu actives ou désactives et configures avec un formulaire. Les salons et les rôles se choisissent dans des listes. Un cadenas à côté d'un rôle veut dire que le rôle est au-dessus du rôle du bot : dans Discord, glisse le rôle **GuildOP** au-dessus des rôles qu'il doit donner.

Le salon ou le rôle n'existe pas encore ? **Créer**, à côté d'une liste, le crée sur ton serveur et le choisit pour toi. **Tout créer**, en haut d'un module, crée tous les salons et rôles qui manquent à ce module, après t'avoir montré la liste. Les salons réservés au staff sont privés.

**Suggestions de textes**, sous un champ de message, propose des textes tout prêts dans la langue de ton site. Choisis-en un, puis change ce que tu veux.

## Boutique de modules

Installe d'autres modules du catalogue officiel en un clic. Chacun affiche ses commandes, les permissions du bot qu'il demande et ses étapes de configuration avant l'installation. Après l'installation, redémarre le bot (la boutique te le dit), puis active le module dans **Modules**. Voir [Modules](/docs/modules).

## Apparence

Choisis le mode par défaut (sombre, mi-sombre ou clair), un thème de couleur ou ta propre couleur d'accent, la mise en page (barre du haut ou latérale), l'arrondi des coins, la police et le style du bandeau. Les visiteurs peuvent quand même changer de mode pour eux-mêmes.

## Site

Le nom du site, le slogan, la description, le pied de page, la langue, le lien d'invitation Discord, la page d'équipe et la liste des membres. Le **texte de la page d'accueil** s'écrit ici en Markdown.

## Langues

Le site et le bot parlent 15 langues, et [en ajouter une](https://github.com/GuildOP/guildop/blob/main/docs/translate.md) demande un seul fichier. Tes propres textes (accueil, pages, nouvelles, messages des modules) restent comme tu les as écrits. Pour les avoir aussi dans une autre langue, choisis-la en haut de **Site**, **Pages** ou **Nouvelles** et écris la traduction. Ce que tu laisses vide montre ton texte d'origine.

Chaque langue a sa propre adresse (`/de/`, `/es/`…), pour que les moteurs de recherche trouvent ton site dans chacune.

## Embeds

Un éditeur visuel pour les messages Discord enrichis, avec aperçu en direct, modèles, champs, boutons-liens et plusieurs embeds par message. Publie dans un salon, ou importe un message envoyé par le bot pour le modifier. Dans Discord, `/embed` ou l'action clic droit **Modifier dans GuildOP** l'ouvre aussi.

## Flux

Affiche les derniers messages d'un salon Discord public sur ta page d'accueil, sur la page des nouvelles ou sur une page à part. Seuls les salons lisibles par tout le monde sont proposés, donc aucun salon privé ne fuit. Pour afficher les messages écrits par des gens, active `MESSAGE_CONTENT` (voir [Réglages](/docs/config)).

## Nouvelles et pages

Les nouvelles et les pages sont écrites en Markdown, tableaux et blocs de code inclus. Tu peux renommer la section des nouvelles et la page d'équipe.

## Membres et vie privée

Les membres se connectent avec Discord et ont un profil. Depuis leur profil, ils peuvent télécharger ou supprimer leurs données. Une page de confidentialité est créée pour toi ; modifie-la dans **Pages** si tu changes ce que tu collectes.

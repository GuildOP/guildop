# GitHub dans Discord

GuildOP peut publier l'activité de ton dépôt dans Discord : les commits poussés sur une branche, les pull requests fusionnées et les releases publiées. C'est optionnel et ça reste désactivé tant que tu ne définis pas de secret.

## Mise en place

1. Crée deux salons texte, par exemple `#changelog` et `#patch-notes`. Donne au bot la permission de voir et d'écrire dedans.
2. Copie leurs ID (mode développeur de Discord, clic droit sur le salon, Copier l'identifiant).
3. Ajoute ces lignes à `.env`, puis redémarre GuildOP :

   ```
   GITHUB_WEBHOOK_SECRET=une-longue-chaine-aleatoire
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` est optionnel. Sans lui, les releases vont dans le salon du changelog.
4. Dans ton dépôt ou ton organisation GitHub, ouvre Settings, Webhooks, Add webhook :
   - Payload URL : `https://ton-site.exemple/api/github/webhook`
   - Content type : `application/json`
   - Secret : la même chaîne que `GITHUB_WEBHOOK_SECRET`
   - Événements : Pushes, Pull requests, Releases

GitHub envoie un ping quand tu enregistres. Une coche verte veut dire que le secret correspond.

## Ce qui est publié

| Événement GitHub | Salon | Message |
| --- | --- | --- |
| Push sur une branche | changelog | Une section par commit : hash court, titre, description, auteur et nombre de fichiers |
| Pull request fusionnée | changelog | Titre, description, lignes modifiées |
| Release publiée | releases | Nom et notes de la release |

Les brouillons, les branches supprimées et les pull requests fermées sans fusion sont ignorés. Les messages ne mentionnent jamais personne.

## Dépannage

- **Croix rouge dans GitHub, 401.** Le secret est différent. Recopie-le sans espace et sans le préfixe `GITHUB_WEBHOOK_SECRET=`.
- **Croix rouge, 404.** `GITHUB_WEBHOOK_SECRET` est vide dans `.env`, ou le service n'a pas été redémarré.
- **Vert mais rien dans Discord.** Vérifie les ID des salons et que le bot peut y écrire.

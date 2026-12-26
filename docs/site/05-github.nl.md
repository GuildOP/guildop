# GitHub in Discord

GuildOP kan de activiteit van je repository in Discord plaatsen: commits op een branch, samengevoegde pull requests en uitgebrachte releases. Het is optioneel en blijft uit tot je een secret instelt.

## Instellen

1. Maak twee tekstkanalen, bijvoorbeeld `#changelog` en `#patch-notes`. Geef de bot het recht om daar te lezen en te schrijven.
2. Kopieer hun ID's (ontwikkelaarsmodus in Discord, klik met rechts op het kanaal, Kanaal-ID kopiëren).
3. Voeg deze regels toe aan `.env` en herstart GuildOP:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` is optioneel. Zonder gaan releases naar het kanaal met wijzigingen.
4. Open in je GitHub-repository of -organisatie Settings, Webhooks, Add webhook:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: dezelfde tekst als `GITHUB_WEBHOOK_SECRET`
   - Events: Pushes, Pull requests, Releases

GitHub stuurt een ping als je opslaat. Een groen vinkje betekent dat het secret klopt.

## Wat er geplaatst wordt

| GitHub-gebeurtenis | Kanaal | Bericht |
| --- | --- | --- |
| Push naar een branch | wijzigingen | Eén blok per commit: korte hash, titel, tekst, auteur en aantal bestanden |
| Pull request samengevoegd | wijzigingen | Titel, beschrijving, gewijzigde regels |
| Release uitgebracht | releases | Naam en notities van de release |

Concepten, verwijderde branches en gesloten pull requests die niet zijn samengevoegd worden genegeerd. De berichten pingen nooit iemand.

## Problemen oplossen

- **Rood kruis in GitHub, 401.** Het secret is anders. Kopieer het opnieuw, zonder spaties en zonder het voorvoegsel `GITHUB_WEBHOOK_SECRET=`.
- **Rood kruis, 404.** `GITHUB_WEBHOOK_SECRET` is leeg in `.env`, of de service is niet herstart.
- **Groen maar niets in Discord.** Controleer de kanaal-ID's en of de bot in die kanalen berichten mag sturen.

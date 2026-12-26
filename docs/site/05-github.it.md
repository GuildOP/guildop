# GitHub in Discord

GuildOP può pubblicare in Discord l'attività del tuo repository: commit su un ramo, pull request unite e release pubblicate. È facoltativo e resta spento finché non imposti un segreto.

## Configurazione

1. Crea due canali di testo, per esempio `#changelog` e `#patch-notes`. Dai al bot il permesso di vedere e inviare messaggi lì.
2. Copia i loro ID (modalità sviluppatore di Discord, tasto destro sul canale, Copia ID canale).
3. Aggiungi queste righe a `.env`, poi riavvia GuildOP:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` è facoltativo. Senza, le release vanno nel canale delle modifiche.
4. Nel tuo repository o nella tua organizzazione GitHub, apri Settings, Webhooks, Add webhook:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: lo stesso testo di `GITHUB_WEBHOOK_SECRET`
   - Events: Pushes, Pull requests, Releases

GitHub manda un ping quando salvi. Una spunta verde significa che il segreto corrisponde.

## Cosa viene pubblicato

| Evento GitHub | Canale | Messaggio |
| --- | --- | --- |
| Push su un ramo | modifiche | Una sezione per commit: hash breve, titolo, testo, autore e numero di file |
| Pull request unita | modifiche | Titolo, descrizione, righe cambiate |
| Release pubblicata | release | Nome e note della release |

Bozze, rami eliminati e pull request chiuse senza essere unite vengono ignorati. I messaggi non menzionano mai nessuno.

## Risoluzione dei problemi

- **Croce rossa in GitHub, 401.** Il segreto è diverso. Copialo di nuovo, senza spazi e senza il prefisso `GITHUB_WEBHOOK_SECRET=`.
- **Croce rossa, 404.** `GITHUB_WEBHOOK_SECRET` è vuoto in `.env`, oppure il servizio non è stato riavviato.
- **Verde ma niente in Discord.** Controlla gli ID dei canali e che il bot possa inviare messaggi in quei canali.

# GitHub na Discordzie

GuildOP może publikować na Discordzie aktywność twojego repozytorium: commity na gałęzi, scalone pull requesty i opublikowane wydania. To opcja i pozostaje wyłączona, dopóki nie ustawisz sekretu.

## Konfiguracja

1. Utwórz dwa kanały tekstowe, na przykład `#changelog` i `#patch-notes`. Pozwól botowi je widzieć i na nich pisać.
2. Skopiuj ich identyfikatory (tryb dewelopera na Discordzie, prawy przycisk na kanale, Kopiuj ID kanału).
3. Dodaj te linie do `.env` i uruchom GuildOP ponownie:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` jest opcjonalne. Bez niego wydania trafiają na kanał zmian.
4. W repozytorium lub organizacji na GitHubie otwórz Settings, Webhooks, Add webhook:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: ten sam tekst co `GITHUB_WEBHOOK_SECRET`
   - Events: Pushes, Pull requests, Releases

GitHub wysyła ping po zapisaniu. Zielony znaczek oznacza, że sekret się zgadza.

## Co jest publikowane

| Zdarzenie na GitHubie | Kanał | Wiadomość |
| --- | --- | --- |
| Push na gałąź | zmiany | Jedna sekcja na commit: krótki hash, tytuł, treść, autor i liczba plików |
| Pull request scalony | zmiany | Tytuł, opis, zmienione linie |
| Wydanie opublikowane | wydania | Nazwa i opis wydania |

Szkice, usunięte gałęzie i zamknięte pull requesty bez scalenia są pomijane. Wiadomości nigdy nikogo nie pingują.

## Rozwiązywanie problemów

- **Czerwony krzyżyk na GitHubie, 401.** Sekret jest inny. Skopiuj go jeszcze raz, bez spacji i bez przedrostka `GITHUB_WEBHOOK_SECRET=`.
- **Czerwony krzyżyk, 404.** `GITHUB_WEBHOOK_SECRET` jest puste w `.env` albo usługa nie została uruchomiona ponownie.
- **Zielono, ale nic na Discordzie.** Sprawdź identyfikatory kanałów i czy bot może na nich pisać.

# Ustawienia w .env

Plik `.env` w folderze GuildOP zawiera ustawienia. Po zmianie uruchom ponownie: `sudo systemctl restart guildop`. Skrypt instalacyjny zapisuje go za ciebie.

## Wymagane

| Nazwa | Co to jest |
| --- | --- |
| `PUBLIC_URL` | Adres twojej strony, na przykład `https://bot.example.com` |
| `DISCORD_TOKEN` | Token bota. Trzymaj go w tajemnicy |
| `DISCORD_CLIENT_ID` | Identyfikator aplikacji |
| `DISCORD_CLIENT_SECRET` | Sekret klienta OAuth2. Trzymaj go w tajemnicy |
| `GUILD_ID` | Identyfikator twojego serwera Discord |

## Opcjonalne

| Nazwa | Domyślnie | Co robi |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | puste | Do dwóch dodatkowych serwerów (na przykład serwer ekipy), rozdzielonych przecinkami. Każdy ma własne ustawienia modułów. Strona należy do głównego serwera |
| `ADMIN_USER_IDS` | puste | Identyfikatory użytkowników Discorda, którzy są adminami nawet bez uprawnienia Administrator |
| `DEFAULT_LOCALE` | `en` | Język strony i wiadomości, które czytają wszyscy: `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id` albo [dodany przez ciebie](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). Odwiedzający mogą zmienić go dla siebie |
| `MESSAGE_CONTENT` | `0` | Ustaw `1`, aby pokazywać wiadomości ludzi na stronie i w logach. Najpierw włącz **Message Content Intent** w Developer Portal |
| `LOCAL_HOSTS` | puste | Adresy na twojej maszynie lub w sieci, z którymi moduły mogą się łączyć, rozdzielone przecinkami (panel AMP, serwer gry). Każdy inny prywatny adres jest odrzucany |
| `BACKUP_KEEP` | `14` | Ile codziennych kopii bazy danych przechowywać. `0` je wyłącza |
| `HOSTED_BY` | puste | Jeśli hostujesz GuildOP dla kogoś innego: twoja nazwa i miejsce serwerów, widoczne w polityce prywatności |
| `ANNOUNCE_INSTANCE` | `1` | Ustaw `0`, aby pominąć jednorazową wiadomość powitalną. Zobacz niżej |
| `GITHUB_WEBHOOK_SECRET` | puste | Sekret webhooka GitHuba. Zobacz [GitHub na Discordzie](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | puste | Kanał, na który trafiają zmiany w kodzie |
| `GITHUB_RELEASES_CHANNEL_ID` | puste | Kanał, na który trafiają nowe wersje |

## Zaawansowane

| Nazwa | Domyślnie | Co robi |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Adres, na którym nasłuchuje aplikacja. Twój serwer WWW kieruje tam domenę |
| `PORT` | `3000` | Port, na którym nasłuchuje |
| `DATA_DIR` | `data` | Gdzie znajduje się baza SQLite i zainstalowane moduły. Rób kopię tego folderu |
| `NODE_ENV` | `production` | `development` włącza lokalne logowanie testowe |

## Kopie zapasowe

GuildOP codziennie kopiuje swoją bazę do `data/backups/` i trzyma ostatnie 14 kopii (`BACKUP_KEEP`). `npm run backup` robi kopię od razu, a właściciel serwera Discord może pobrać ją w **Panel, Prywatność**. Kopie leżą na tej samej maszynie: co jakiś czas zabierz jedną gdzie indziej, razem z `data/secret.key`, który otwiera klucze wpisane w ustawieniach modułów.

## Wiadomość powitalna

Gdy nowa instalacja po raz pierwszy pojawia się w sieci, wysyła jedną wiadomość do społeczności GuildOP: losowy identyfikator instalacji, wersję, nazwę twojego serwera i liczbę członków. Nic więcej. Ustaw `ANNOUNCE_INSTANCE=0` przed pierwszym uruchomieniem, aby ją pominąć. Kod jest w `server/hello.js`.

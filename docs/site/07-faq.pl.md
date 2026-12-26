# Problemy i częste pytania

## Bot jest offline, a w logu jest „disallowed intents”

Developer Portal, twoja aplikacja, Bot: włącz **Server Members Intent**, zapisz i uruchom ponownie.

## „Invalid redirect_uri” przy logowaniu

Adres przekierowania w Developer Portal musi być dokładnie taki: `https://YOUR-DOMAIN/api/auth/callback`, bez ukośnika na końcu.

## „Musisz być członkiem naszego serwera Discord”

Musisz być na serwerze, którego identyfikator to `GUILD_ID`.

## Strona nie ładuje się przez HTTPS

Poczekaj minutę po instalacji. Jeśli używasz Cloudflare, sprawdź, czy rekord wskazuje IP twojego serwera. Potem zajrzyj do logów proxy.

## Rola ma kłódkę w panelu

Ta rola jest nad rolą bota. Na Discordzie w Ustawieniach serwera, Role, przeciągnij rolę **GuildOP** ponad nią.

## Kanały na stronie są puste lub bez tekstu

Widać tylko kanały, które każdy może czytać. Aby pokazywać wiadomości ludzi, ustaw `MESSAGE_CONTENT=1` i włącz **Message Content Intent** w Developer Portal.

## Brakuje komendy z ukośnikiem

Włącz moduł w **Panel, Moduły**, poczekaj minutę i odśwież Discorda. Zobacz [Komendy](/docs/commands).

## Czy działa na więcej niż jednym serwerze?

Jedna instalacja celowo obsługuje jeden główny serwer i do dwóch dodatkowych serwerów dla modułów. Strona należy do głównego serwera.

## Co przechowuje o członkach?

Strona o prywatności wymienia to dokładnie, na podstawie włączonych modułów. Członkowie mogą pobrać lub usunąć swoje dane przez `/privacy` albo w profilu. Nie ma śledzenia, a jedyne pliki cookie służą do logowania. Zobacz [Prywatność i Ustawa 25](/docs/privacy).

## Gdzie zgłosić błąd lub poprosić o pomoc?

Otwórz [issue na GitHubie](https://github.com/GuildOP/guildop/issues) albo dołącz do Discorda ze strony głównej. Chcesz pomóc w budowie? Zobacz [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md).

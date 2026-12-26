# Moduły

Moduł to jedna funkcja bota. Włączasz i wyłączasz moduły w **Panel, Moduły**, a każdy ma własny formularz ustawień.

## Wbudowane

- **Logi.** Pełne logi serwera na siedmiu kanałach, tworzone jednym kliknięciem. Każdy wpis dziennika zdarzeń Discorda trafia na właściwy kanał, a to, czego dziennik nie zapisuje, też jest publikowane. Zobacz „Logi” poniżej.
- **Powitania i pożegnania.** Wiadomość na kanale, gdy ktoś dołącza lub odchodzi, jako tekst lub karta, oraz opcjonalna prywatna wiadomość do nowego członka. Znaczniki, takie jak nazwa członka i serwera, są opisane w formularzu.
- **Automatyczne role.** Nadawaj role nowym członkom, a inne role nowym botom.
- **Poziomy.** Członkowie zdobywają XP za rozmowy: minimum i maksimum za wiadomość, czas odnowienia, ogłoszenia poziomów, role w nagrodę i kanały bez XP. Poziomy widać w profilu i w rankingu.
- **Moderacja.** Ostrzeżenie, wyciszenie, wyrzucenie, ban na czas lub na stałe, czyszczenie, zamykanie i spowalnianie kanału. Historia spraw, kanał logów i automatyczne kary po określonej liczbie ostrzeżeń.
- **Codzienne komendy.** `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report` i `/say`. Każdą można wyłączyć. Wybierz kanał, na który trafiają zgłoszenia.
- **Prywatność.** Dodaje `/privacy`: członkowie czytają zasady, pobierają swoje dane i je usuwają. Domyślnie włączone. Zobacz [Prywatność i Ustawa 25](/docs/privacy).
- **Edytor embedów.** Dodaje `/embed` i akcję pod prawym przyciskiem. Zobacz [panel](/docs/admin).

## Logi

Otwórz **Panel, Moduły, Logi** i naciśnij **Utwórz kategorię i kanały**. GuildOP tworzy prywatną kategorię `📋┆LOGS` z siedmioma kanałami widocznymi tylko dla ekipy (role z uprawnieniem Zarządzanie serwerem, Moderowanie członków lub Administrator), tylko do odczytu, i włącza moduł. Ponowne uruchomienie wykorzystuje to, co już istnieje.

| Kanał | Co tam trafia |
| --- | --- |
| `💬┆message-logs` | Usunięte i edytowane wiadomości z treścią, masowe usunięcia, przypięcia, wiadomości usunięte przez moderatora |
| `👥┆member-logs` | Wejścia i wyjścia, pseudonimy, nadane lub zabrane role, dodane boty |
| `🔨┆mod-logs` | Bany, odbanowania, wyrzucenia, wyciszenia, czyszczenia nieaktywnych, reguły i blokady AutoMod |
| `🎙┆voice-logs` | Wchodzenie, wychodzenie i przenoszenie, wyciszenia, transmisje i kamera |
| `📁┆channel-logs` | Kanały, wątki, uprawnienia kanałów, sceny |
| `🎭┆role-logs` | Utworzone, edytowane i usunięte role, wraz ze zmianami |
| `⚙┆server-logs` | Ustawienia serwera, zaproszenia, webhooki, emoji, naklejki, wydarzenia, integracje i każdy inny wpis dziennika zdarzeń |

Publikowany jest każdy wpis dziennika zdarzeń, nic nie ginie: działanie bez własnego kanału trafia do `server-logs`. Każdy wpis pokazuje, kto to zrobił, komu, dlaczego i co się zmieniło. Każdy rodzaj logu możesz skierować na istniejący kanał, pomijać kanały i pomijać boty.

Bot potrzebuje uprawnienia **Wyświetlanie dziennika zdarzeń** oraz **Zarządzanie kanałami** do tworzenia jednym kliknięciem. Treść jest dostępna tylko dla wiadomości wysłanych, gdy bot działał, i przy `MESSAGE_CONTENT=1` (zobacz [Ustawienia](/docs/config)).

## Sklep z modułami

Otwórz **Panel, Sklep z modułami**. Katalog pochodzi z publicznego repozytorium [guildop-modules](https://github.com/GuildOP/guildop-modules) i ma 45 modułów:

### Bezpieczeństwo

| Moduł | Co robi |
| --- | --- |
| Anti-nuke | Zatrzymuje konto administratora, które nagle usuwa kanały lub role albo seryjnie banuje ludzi. |
| Anti-raid | Wykrywa fale wejść, podejrzane konta i masowe wzmianki. Wstrzymuje zaproszenia, banuje całą falę jednym kliknięciem i może zablokować serwer. |
| Odwołania od banów | Zbanowani odwołują się z prywatnej wiadomości lub panelu, ekipa głosuje, a ban znika, gdy zbierze się dość głosów na tak albo minie czas. |
| AutoMod | Usuwa wiadomości z zakazanymi słowami, zaproszeniami, linkami, nadmiarem wzmianek, wielkich liter lub emoji, powtórzeniami albo spamem i może dać członkowi przerwę. |
| AutoMod Discorda | Ustawia własny AutoMod Discorda: złe wiadomości są zatrzymywane, zanim ktokolwiek je zobaczy, nawet gdy bot jest wyłączony. |
| Honeypot | Kanał pułapka: boty spamujące i skradzione konta, które na nim piszą, są od razu usuwane. |
| Dzienniki | Zapisuje wiadomości, członków, role, kanały, bany, głosowe i wątki na jednym kanale. |
| Kopia ról | Codziennie zapisuje wszystkie role i to, kto je ma, i przywraca je po wypadku lub ataku. |
| Akcje ról | Pozwala wybranym osobom z ekipy nadawać lub odbierać konkretne role, bez uprawnienia Zarządzanie rolami. |
| Weryfikacja | Nowi widzą jeden kanał, dopóki się nie zweryfikują: jednym kliknięciem, prostym działaniem lub kodem. Pełna konfiguracja jednym kliknięciem, minimalny wiek konta, dzienniki i opcjonalne usuwanie osób, które się nie weryfikują. |
| Filtr słów | Usuwa wiadomości z zakazanymi słowami. Rozpoznaje akcenty, l33t i niewidoczne znaki. |

### Społeczność

| Moduł | Co robi |
| --- | --- |
| Raport aktywności | Liczy wiadomości i czas na głosowych, a potem codziennie publikuje ranking. Treść wiadomości nie jest zapisywana. |
| Urodziny | Urodziny z panelem dla członków, kartą ogłoszenia, rolą urodzinową na ten dzień i listą najbliższych. |
| Wyznania | Anonimowe wiadomości z przyciskiem anonimowej odpowiedzi. Ty decydujesz, czy ekipa widzi autora. |
| Wydarzenia | Tworzy prawdziwe wydarzenia Discord, jednorazowe lub cotygodniowe, ogłasza je i przypomina przed startem. |
| Rozdania | Rozdania uruchamiane z panelu: karta na żywo, dodatkowe losy, wymagane role, automatyczne losowanie i ponowne losowanie. |
| Śledzenie zaproszeń | Mówi, kto kogo zaprosił, układa ranking zapraszających, daje role za liczbę zaproszeń i tworzy zaproszenia dające role. |
| Alerty Kick | Ogłasza, gdy streamerzy z Kick zaczynają transmisję, aktualizuje kartę, a potem ją zamyka. |
| Ankiety | Ankiety przez /poll lub z panelu: wyniki na żywo na karcie albo ankiety samego Discorda. Wiele wyborów, ukryte wyniki, automatyczne zamykanie. |
| Starboard | Wiadomości z odpowiednią liczbą reakcji ⭐ trafiają na kanał starboard. |
| Sugestie | Sugestie z przyciskiem formularza, głosy na żywo, przyciski oceny dla ekipy, wątki i kanał wyników. |
| Tymczasowe głosowe | Wejdź na kanał i dostań własny. Przyciski do zmiany nazwy, limitu, blokady. Znika, gdy jest pusty. |
| Alerty Twitch | Ogłasza, gdy streamerzy z Twitcha zaczynają transmisję, aktualizuje kartę, a potem ją zamyka. |

### Wsparcie

| Moduł | Co robi |
| --- | --- |
| Formularze | Podania i formularze: tekst, wybory, menu, pola wyboru, członkowie i pliki. Ekipa przyjmuje lub odrzuca przyciskiem, a role idą w ślad. |
| Zgłoszenia | Zgłoszenia na prywatnych kanałach lub w wątkach: typy z własnymi pytaniami, przejmowanie, priorytet, odpowiedzi i zapisy na stronie, przywracanie i automatyczne zamykanie. |
| Wsparcie głosowe | Poczekalnia wzywa ekipę, która jednym przyciskiem przenosi osobę do wolnego pokoju wsparcia. |

### Narzędzia

| Moduł | Co robi |
| --- | --- |
| Słowa wyzwalające | Bot odpowiada albo nadaje rolę, gdy wiadomość zawiera wybrane przez ciebie słowo, np. $rules. |
| Kreator serwera | Buduje pełny zestaw kanałów z szablonu lub twojej listy, eksportuje twój układ, blokuje kanały. |
| Kanały liczniki | Kanały głosowe, których nazwa pokazuje liczbę na żywo: członkowie, online, boosty, osoby z rolą. |
| Role między serwerami | Rola na jednym serwerze daje rolę na innym. Dla społeczności z więcej niż jednym serwerem. |
| Własne komendy | Twórz własne komendy z ukośnikiem: tekst lub karta, obrazek, role do nadania lub odebrania, kto może ich używać. |
| Nowości z GitHuba | Publikuje nowe commity i wydania dowolnego publicznego repozytorium. Klucz nie jest potrzebny. |
| Przypomnienia | Członkowie ustawiają przypomnienia przez /remind, prawym przyciskiem na wiadomości lub przyciskiem panelu. Raz, codziennie lub co tydzień. |
| Przyciski ról | Panele ról z przyciskami lub menu, wiele paneli, tryb wyłączny i opisy. Wszystko budujesz w panelu. |
| Tagi (FAQ) | Panel FAQ: pytania i odpowiedzi z obrazkami, jako menu, przyciski lub rozwijane sekcje. |

### Gry

| Moduł | Co robi |
| --- | --- |
| Serwery AMP | Stan na żywo twoich serwerów gier AMP od CubeCoders, z przyciskami uruchamiania, zatrzymania i restartu dla wybranych ról. |
| Bastion | Gra o zamku: zbieraj złoto, buduj, stwórz armię i najeżdżaj innych członków. |
| Drużyny e-sportowe | Karty drużyn ze składem, sztabem i linkami oraz ogłoszenia meczów i wyników. |
| Farma | Gra o farmie: sadź, zbieraj, sprzedawaj, kupuj pola i wspinaj się w rankingu. |
| Serwer FiveM | Tablica na żywo twojego serwera FiveM: online czy nie, gracze, przycisk dołączania, alert, gdy padnie. |
| Darmowe gry | Ogłasza gry, które można zachować za darmo w Epic, Steam, GOG, Ubisoft i itch.io. |
| Minigry | Rzut monetą, kości, magiczna kula, kamień papier nożyce, kółko i krzyżyk, quiz i ranking. |
| Mechanik | Gra o warsztacie: naprawiaj auta pod swoją nieobecność, zarabiaj, kupuj stanowiska i narzędzia. |
| Opisy aktualizacji | Publikuje opisy aktualizacji twoich gier ze Steam, gdy tylko wyjdą. |
| Serwer RedM | Tablica na żywo twojego serwera RedM: online czy nie, gracze, przycisk dołączania, alert, gdy padnie. |

Aby zainstalować: naciśnij **Zainstaluj**, uruchom ponownie, gdy pojawi się prośba, włącz moduł w **Moduły** i wypełnij jego formularz. Niektóre moduły potrzebują dodatkowych uprawnień lub intentu. Na przykład AutoMod wymaga `MESSAGE_CONTENT=1`. Strona sklepu podaje to przed instalacją.

## Własny moduł

Moduł to folder z plikami `module.json` i `index.js`. Może dodawać komendy, reagować na zdarzenia, obsługiwać przyciski i menu, wykonywać zadania w tle oraz mieć własne ustawienia i tabele. Skopiuj mały, na przykład `tags`, z katalogu i go zmień. Pełny opis jest w [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Wrzuć folder do `data/modules/`, aby go wypróbować, i otwórz pull request w katalogu, aby się nim podzielić.

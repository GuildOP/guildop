# Komendy

Komendy z ukośnikiem są rejestrowane osobno na każdym serwerze, tylko dla włączonych modułów. Wpisz `/` na Discordzie, aby je zobaczyć.

## Wbudowane

| Komenda | Moduł | Kto | Co robi |
| --- | --- | --- | --- |
| `/rank [user]` | Poziomy | Wszyscy | Pokazuje twój poziom i XP albo kogoś innego |
| `/leaderboard` | Poziomy | Wszyscy | Członkowie z największą ilością XP |
| `/privacy` | Prywatność | Wszyscy | Przeczytaj zasady, pobierz lub usuń swoje dane |
| `/embed` | Edytor embedów | Zarządzanie serwerem | Otwiera edytor embedów |
| **Edytuj w GuildOP** | Edytor embedów | Zarządzanie serwerem | Kliknij prawym przyciskiem wiadomość bota, potem Aplikacje, aby ją edytować |
| `/warn user [reason]` | Moderacja | Moderowanie członków | Ostrzega członka i zapisuje sprawę |
| `/warnings user` | Moderacja | Moderowanie członków | Pokazuje historię członka |
| `/timeout user duration [reason]` | Moderacja | Moderowanie członków | Wycisza członka: `10m`, `1h30`, `2d`, najwyżej 28 dni |
| `/untimeout user` | Moderacja | Moderowanie członków | Kończy wyciszenie |
| `/kick user [reason]` | Moderacja | Wyrzucanie członków | Wyrzuca członka |
| `/ban user [reason] [duration] [delete_days]` | Moderacja | Banowanie członków | Banuje na stałe lub na jakiś czas (`7d`) i może usunąć wiadomości z ostatnich 0–7 dni |
| `/unban user` | Moderacja | Banowanie członków | Odbanowuje kogoś po identyfikatorze |
| `/purge count [user] [only]` | Moderacja | Zarządzanie wiadomościami | Usuwa ostatnie wiadomości, jednej osoby lub jednego rodzaju |
| `/slowmode duration [channel]` | Moderacja | Zarządzanie kanałami | Każe ludziom czekać między wiadomościami |
| `/lock [channel]`, `/unlock [channel]` | Moderacja | Zarządzanie kanałami | Zamyka kanał, a potem przywraca go dokładnie takim, jaki był |
| `/note user text` | Moderacja | Moderowanie członków | Notatka ekipy, członek się o niej nie dowie |
| `/nick user [name]` | Moderacja | Zarządzanie pseudonimami | Zmienia lub usuwa pseudonim |
| `/case show`, `reason`, `delete` | Moderacja | Moderowanie członków | Czyta, poprawia lub usuwa sprawę. Do cudzej sprawy trzeba uprawnienia Zarządzanie serwerem |
| **Ostrzeż**, **Historia** | Moderacja | Moderowanie członków | Kliknij członka prawym przyciskiem, potem Aplikacje |
| `/xp action user amount` | Poziomy | Zarządzanie serwerem | Dodaje, zabiera lub ustawia XP |
| `/help` | Codzienne komendy | Wszyscy | Co bot może dla ciebie zrobić |
| `/settings` | Codzienne komendy | Wszyscy | Twój język i prosty tekst |
| `/userinfo`, `/serverinfo`, `/avatar` | Codzienne komendy | Wszyscy | O członku, o serwerze, obrazek |
| `/afk [reason]` | Codzienne komendy | Wszyscy | Mówi, że cię nie ma, gdy ktoś cię wspomni |
| `/report user` | Codzienne komendy | Wszyscy | Zgłasza coś ekipie prywatnie. Także: kliknij wiadomość prawym przyciskiem, Aplikacje |
| `/say [channel]` | Codzienne komendy | Zarządzanie serwerem | Pisze jako bot |

Komendy moderacji są ograniczone uprawnieniami Discorda, więc widzą je tylko osoby, które i tak mogą moderować. Piszą na wybranym przez ciebie kanale moderacji i mogą wysłać członkowi prywatną wiadomość.

## Z modułów

Większość modułów ze sklepu działa przez panele i przyciski, które publikujesz z panelu. Te dodają komendę:

| Komenda | Moduł |
| --- | --- |
| `/ticket` | Zgłoszenia |
| `/remind`, `/reminders` | Przypomnienia |
| `/birthday` | Urodziny |
| `/suggest` | Sugestie |
| `/poll` | Ankiety |
| `/giveaway` | Rozdania |
| `/event` | Wydarzenia |
| `/activity` | Raport aktywności |
| `/quarantine`, `/release` | Anti-nuke |
| `/bastion` | Bastion |
| `/farm` | Farma |
| `/game` | Minigry |
| `/invites` | Śledzenie zaproszeń |
| `/garage` | Mechanik |
| `/role` | Akcje ról |

**Własne komendy** pozwalają tworzyć własne.

## Powitania i automatyczne role

Nie mają komend. Powitania i automatyczne role działają, gdy ktoś dołącza lub odchodzi.

## Nie widzisz komendy?

1. Sprawdź, czy moduł jest włączony w **Panel, Moduły**.
2. Daj Discordowi minutę, potem odśwież przez `Ctrl+R`.
3. Sprawdź, czy bota zaproszono z zakresem `applications.commands`.

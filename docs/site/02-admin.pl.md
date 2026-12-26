# Panel

Wszystkim, co dotyczy bota i strony, zarządzasz w **Panelu** na górnym pasku. Widzą go tylko admini twojego serwera Discord.

## Moduły

Każda funkcja to moduł, który możesz włączyć, wyłączyć i ustawić w formularzu. Kanały i role wybierasz z list. Kłódka przy roli oznacza, że jest ona nad rolą bota: na Discordzie przeciągnij rolę **GuildOP** ponad role, które ma nadawać.

Kanał lub rola jeszcze nie istnieje? **Utwórz** obok listy tworzy je na twoim serwerze i od razu wybiera. **Utwórz wszystko** na górze modułu tworzy wszystkie brakujące kanały i role, a najpierw pokazuje ich listę. Kanały dla ekipy są prywatne.

**Podpowiedzi** pod polem wiadomości dają gotowe teksty w języku twojej strony. Wybierz jeden i zmień, co chcesz.

## Sklep z modułami

Instaluj kolejne moduły z oficjalnego katalogu jednym kliknięciem. Przed instalacją każdy pokazuje swoje komendy, uprawnienia potrzebne botowi i kroki konfiguracji. Potem uruchom bota ponownie (sklep powie kiedy) i włącz moduł w **Moduły**. Zobacz [Moduły](/docs/modules).

## Wygląd

Wybierz domyślny tryb (ciemny, półciemny lub jasny), zestaw kolorów lub własny akcent, układ (pasek górny lub boczny), zaokrąglenie rogów, czcionkę i styl nagłówka. Odwiedzający nadal mogą zmienić tryb dla siebie.

## Strona

Nazwa strony, hasło, opis, stopka, język, link zaproszenia na Discorda, strona ekipy i lista członków. **Tekst strony głównej** pisze się tu w Markdownie.

## Języki

Strona i bot mówią w 15 językach, a [dodanie kolejnego](https://github.com/GuildOP/guildop/blob/main/docs/translate.md) to jeden plik. Twoje własne teksty (strona główna, podstrony, aktualności, wiadomości modułów) zostają takie, jak je napisano. Aby mieć je też w innym języku, wybierz ten język na górze **Strona**, **Podstrony** lub **Aktualności** i wpisz tłumaczenie. Puste pole pokazuje oryginalny tekst.

Każdy język ma własny adres (`/de/`, `/es/`…), więc wyszukiwarki znajdą twoją stronę w każdym z nich.

## Embedy

Wizualny edytor bogatych wiadomości Discorda: podgląd na żywo, szablony, pola, przyciski z linkami i kilka embedów w jednej wiadomości. Opublikuj na kanale albo zaimportuj wiadomość bota i ją edytuj. Na Discordzie otwiera go też `/embed` oraz akcja z menu pod prawym przyciskiem **Edytuj w GuildOP**.

## Kanały na stronie

Pokaż najnowsze wiadomości publicznego kanału Discord na stronie głównej, na stronie aktualności lub na osobnej podstronie. Do wyboru są tylko kanały, które każdy może czytać, więc prywatne nigdy nie wyciekną. Aby pokazywać wiadomości pisane przez ludzi, włącz `MESSAGE_CONTENT` (zobacz [Ustawienia](/docs/config)).

## Aktualności i podstrony

Aktualności i własne podstrony pisze się w Markdownie, z tabelami i blokami kodu. Możesz zmienić nazwę działu aktualności i strony ekipy.

## Członkowie i prywatność

Członkowie logują się przez Discorda i mają profil. Mogą w nim pobrać lub usunąć swoje dane. Strona o prywatności tworzy się sama; zmień ją w **Podstrony**, jeśli zmienisz to, co zbierasz.

# Pierwsze kroki

GuildOP to bot Discorda ze stroną internetową, stworzony dla **jednego serwera**. Jest darmowy i ma otwarty kod (MIT). Ta strona przeprowadzi cię od zera do działającego bota.

## Czego potrzebujesz

- Serwera Discord, którego jesteś właścicielem lub adminem.
- Małego serwera z Linuksem (Ubuntu) i domeny albo [hostowanej instancji](https://guildop.xyz/host), jeśli nie chcesz prowadzić własnego.
- Około dziesięciu minut.

## 1. Utwórz aplikację Discord

1. Otwórz [Discord Developer Portal](https://discord.com/developers/applications) i utwórz aplikację.
2. W sekcji **Bot** włącz **Server Members Intent**. Skopiuj token bota.
3. W sekcji **OAuth2** skopiuj identyfikator klienta i sekret klienta. Dodaj ten adres przekierowania: `https://YOUR-DOMAIN/api/auth/callback`.
4. Zaproś bota na swój serwer z zakresami `bot` i `applications.commands` oraz uprawnieniem **Administrator** albo z uprawnieniami, które podają twoje moduły.

## 2. Zainstaluj

Na serwerze, jako zwykły użytkownik z sudo:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

Instalator pyta o domenę i dane z Discorda, zapisuje `.env`, buduje stronę i uruchamia usługę. HTTPS ustawia się samo.

## 3. Pierwsze ustawienia

1. Otwórz swoją stronę i zaloguj się przez Discorda. Musisz być członkiem serwera.
2. Otwórz **Panel**. Adminami są osoby z uprawnieniem Administrator lub Zarządzanie serwerem na twoim serwerze Discord oraz identyfikatory z `ADMIN_USER_IDS`.
3. Wejdź w **Moduły** i włącz, co chcesz: powitania, automatyczne role, poziomy, moderację.
4. Wejdź w **Strona**, aby ustawić nazwę, hasło i język, a w **Wygląd**, aby ustawić kolory i układ.
5. Napisz tekst strony głównej w **Strona** i dodaj podstrony oraz aktualności.

## Aktualizowanie

```bash
cd ~/guildop && bash scripts/update.sh
```

To robi kopię bazy danych, pobiera najnowszą wersję, buduje ją i uruchamia ponownie. Jeśli chcesz wiedzieć, co się zmienia, przeczytaj najpierw [listę zmian](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md).

## Co dalej

- [Panel](/docs/admin)
- [Komendy](/docs/commands)
- [Moduły](/docs/modules)
- [Ustawienia w .env](/docs/config)

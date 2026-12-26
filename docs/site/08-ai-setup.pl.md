# Niech Claude lub ChatGPT zrobi to za ciebie!

Nie musisz wpisywać komend. Daj poniższy prompt asystentowi AI, a on przeprowadzi cię przez całą instalację, od pustego serwera do działającego bota.

## Który asystent

- **Claude Code** (lub inny agent z terminalem) może wykonywać komendy za ciebie. Otwórz go na serwerze przez SSH, wklej prompt i zatwierdzaj każdy krok.
- **ChatGPT, Claude.ai lub dowolny asystent na czacie** nie ma dostępu do twojego serwera. Mówi, co uruchomić, a ty wklejasz wynik. Prompt działa tak samo.

## Zanim wkleisz

Przygotuj to. Asystent pyta o wszystko po kolei.

- Serwer z **Ubuntu 22.04 lub 24.04**, co najmniej 1 GB RAM, oraz jego adres IP. Porty 22, 80 i 443 otwarte w zaporze dostawcy.
- **Domena**, którą zarządzasz, na przykład `bot.example.com`.
- **Serwer Discord**, którego jesteś właścicielem lub adminem.
- **Konto Discord**. Aplikację tworzysz samodzielnie w Developer Portal, a asystent tłumaczy jak.

**Nigdy nie wklejaj na czat tokenu bota ani sekretu klienta.** Prompt mówi asystentowi, żeby o nie nie prosił. Wpisujesz je samodzielnie w skrypcie instalacyjnym, który je ukrywa.

## Prompt

Prompt jest po angielsku i mówi asystentowi, żeby odpowiadał ci w twoim języku. Skopiuj wszystko z ramki.

```text
You are helping me install GuildOP, a free open-source Discord bot with a website, on my own Ubuntu server. Source: https://github.com/GuildOP/guildop (README.md, section "Install", and the docs in docs/site). Follow the repository, not your memory: read the README and the scripts before you run them.

RULES
- Talk to me in Polish in every message. Keep commands, file names and the labels of the Developer Portal as they are.
- Work one step at a time. After each step, check that it worked before you go to the next one, and tell me in one line what happened.
- Explain what a command does before you run it, in plain words, and keep it short.
- Never ask me to paste, and never print or repeat, any secret: the Discord bot token, the client secret, or the contents of .env. I type secrets myself in my own terminal. If a command would show a secret, change the command.
- Do not change anything outside the GuildOP folder, /etc/caddy, the guildop service, the firewall rules the install script adds and the packages it installs. Do not touch other sites or services on this server. If something else is already running on ports 80 or 443, stop and ask me before doing anything.
- Do not run commands as root unless the step says so. If I am logged in as root, help me create a normal user with sudo first, and have me log in as that user.
- If a step fails, read the error, find the cause, fix it, and carry on. If you cannot fix it after two tries, stop and tell me exactly what you saw.

WHAT I HAVE (ask me for each item, one at a time, and write nothing down yet)
1. My domain name, for example bot.example.com.
2. The server's public IP address.
3. Whether I already have a Discord application and bot, or need to create them.
4. My Discord server's ID (I will turn on Developer Mode in Discord, right-click the server icon, Copy Server ID).
5. My preferred language for the site: en, fr, or another code from the locales/ folder.

STEP 1. Check the server
- Show the OS and version (cat /etc/os-release), whoami, free memory and free disk space. It must be Ubuntu 22.04 or 24.04 with at least 1 GB of RAM and 2 GB of free disk. Tell me if it is not.
- Check what already listens on ports 80 and 443 (ss -ltnp). They must be free. If they are not, stop and ask me.
- Update the package list. Do not run a full distribution upgrade unless I ask.

STEP 2. DNS
- Tell me to add a DNS record at my DNS provider (Cloudflare or other): type A, name = my domain or subdomain, value = my server IP. If it is Cloudflare, the proxy status must be "DNS only" (grey cloud) so that HTTPS can be issued.
- Check it from the server until it answers with my IP: dig +short MY-DOMAIN (install dnsutils if needed). Wait and retry if it does not match yet.

STEP 3. The Discord application (I do this in my browser, you guide me)
Guide me through the Developer Portal at https://discord.com/developers/applications:
- New Application, then in Bot: turn on "Server Members Intent". Turn on "Message Content Intent" only if I want feeds and logs to show what people write.
- Copy the Application ID (General Information), the Client Secret (OAuth2, Reset Secret) and the Bot Token (Bot, Reset Token). Keep them in my password manager. Do not paste them to you.
- OAuth2, Redirects: add exactly https://MY-DOMAIN/api/auth/callback with no slash at the end.
- Invite the bot: OAuth2, URL Generator, scopes "bot" and "applications.commands", permission "Administrator" (or the permissions I choose), open the link and add it to my server.
- In my server, Server Settings, Roles: drag the role named after the bot above the roles it will need to give.

STEP 4. Install the dependencies and the app
- Make sure I am a normal user with sudo (not root).
- git clone https://github.com/GuildOP/guildop.git ~/guildop, then cd ~/guildop.
- Read scripts/install.sh to me in two or three lines (it installs curl, git, ufw, Node.js 24, Caddy for automatic HTTPS, opens ports 22, 80 and 443, and creates a systemd service named guildop). Then run: sudo bash scripts/install.sh
- Check: node -v shows v24 or newer, caddy version works, systemctl status guildop exists, ufw status shows 22, 80 and 443.

STEP 5. Setup (I type the secrets)
- Tell me to run this in my own terminal and type the values when asked: bash scripts/setup.sh. (In Claude Code I can type ! bash scripts/setup.sh so the output lands in the session.) The values it asks for are the domain, Application ID, Client Secret, Bot Token, Server ID, the language, and optional extra admin IDs. The secrets are hidden while I type.
- It writes .env with permissions 600, runs npm ci and npm run build, checks Discord with node scripts/check.mjs, configures Caddy for HTTPS and starts the service.
- If the check prints lines with an x mark, explain each in plain words and tell me exactly what to fix in the Developer Portal or in .env. Never print .env. If I must edit it, give me the exact line name to change and let me type the value. Then run node scripts/check.mjs again.

STEP 6. Verify everything
- systemctl is-active guildop must print active. Show the last 20 lines of journalctl -u guildop and point out any warning.
- curl -sI https://MY-DOMAIN must return 200 over HTTPS. If the certificate is not ready, wait a minute and retry, then check journalctl -u caddy.
- Tell me to open the site, sign in with Discord, and open Dashboard. Then tell me to open Dashboard, Modules and turn on the modules I want (welcome, auto roles, levels, moderation).
- Tell me to type / in my Discord server and check that the bot commands appear.

STEP 7. Nightly backup
- Nothing to set up: the bot copies its database every day by itself.
- Tell me the backups go to ~/guildop/data/backups and that I should copy that folder somewhere else now and then.

STEP 8. Finish
- Show me how to update later: cd ~/guildop && bash scripts/update.sh
- Show me where the documentation lives: Docs in the top bar of my site, and https://github.com/GuildOP/guildop.
- Mention the optional extras and ask whether I want any: the module store (Dashboard, Module store), GitHub activity in Discord (docs page "GitHub in Discord"), and the one-time hello message to the GuildOP community that I can turn off with ANNOUNCE_INSTANCE=0 in .env (docs page "Settings in .env").
- Finish with a short summary: the site address, what is running, where the data and backups are, and what I should do next.

Start now with the questions in "WHAT I HAVE".
```

## Co ustawia asystent

| Element | Co to jest |
| --- | --- |
| Node.js 24 | Uruchamia bota i stronę |
| Caddy | Zdobywa darmowy certyfikat HTTPS i kieruje domenę do aplikacji |
| ufw | Zapora z otwartymi portami 22, 80 i 443 |
| Usługa `guildop` | Usługa systemd, która startuje z maszyną i wstaje po awarii |
| `.env` | Twoje ustawienia, czytelne tylko dla ciebie |
| Baza danych SQLite | Jeden plik w `data/`, nic więcej do instalowania |

## Jeśli coś pójdzie nie tak

Wklej asystentowi dokładny błąd, nigdy sekrety. Częste przyczyny są w [Problemy i częste pytania](/docs/faq). Jeśli dalej nie działa, zapytaj na Discordzie lub [otwórz issue](https://github.com/GuildOP/guildop/issues).

## Wolisz bez serwera?

Możemy to hostować za ciebie: [guildop.xyz/host](https://guildop.xyz/host).

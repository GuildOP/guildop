# Aan de slag

GuildOP is een Discord-bot met een website, gemaakt voor **één server**. Hij is gratis en open source (MIT). Deze pagina brengt je van niets naar een werkende bot.

## Wat je nodig hebt

- Een Discord-server waar je eigenaar of admin bent.
- Een kleine Linux-server (Ubuntu) en een domeinnaam, of een [gehoste instantie](https://guildop.xyz/host) als je er liever geen beheert.
- Ongeveer tien minuten.

## 1. Maak de Discord-applicatie

1. Open de [Discord Developer Portal](https://discord.com/developers/applications) en maak een applicatie.
2. Zet bij **Bot** de **Server Members Intent** aan. Kopieer de bot-token.
3. Kopieer bij **OAuth2** de client-ID en het client secret. Voeg deze redirect-URL toe: `https://YOUR-DOMAIN/api/auth/callback`.
4. Nodig de bot uit op je server met de scopes `bot` en `applications.commands` en het recht **Beheerder**, of de rechten die je modules noemen.

## 2. Installeren

Op de server, als gewone gebruiker met sudo:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

De installatie vraagt om je domein en de Discord-gegevens, schrijft `.env`, bouwt de website en start de service. HTTPS wordt voor je ingesteld.

## 3. Eerste stappen

1. Open je site en log in met Discord. Je moet lid zijn van de server.
2. Open het **Dashboard**. Admins zijn mensen met het recht Beheerder of Server beheren op je Discord-server, plus de ID's in `ADMIN_USER_IDS`.
3. Ga naar **Modules** en zet aan wat je wilt: welkomstberichten, automatische rollen, levels, moderatie.
4. Ga naar **Site** voor de naam, slogan en taal, en naar **Uiterlijk** voor kleuren en indeling.
5. Schrijf de tekst van je startpagina bij **Site**, en voeg pagina's en nieuws toe.

## Bijhouden

```bash
cd ~/guildop && bash scripts/update.sh
```

Dit maakt een back-up van de database, haalt de nieuwste versie op, bouwt opnieuw en herstart. Lees eerst de [wijzigingen](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md) als je wilt weten wat er verandert.

## Hoe nu verder

- [Het dashboard](/docs/admin)
- [Opdrachten](/docs/commands)
- [Modules](/docs/modules)
- [Instellingen in .env](/docs/config)

# Erste Schritte

GuildOP ist ein Discord-Bot mit Website, gebaut für **einen Server**. Er ist kostenlos und Open Source (MIT). Diese Seite bringt dich von null zu einem laufenden Bot.

## Was du brauchst

- Einen Discord-Server, auf dem du Eigentümer oder Admin bist.
- Einen kleinen Linux-Server (Ubuntu) und eine Domain, oder eine [gehostete Instanz](https://guildop.xyz/host), wenn du keinen Server betreiben willst.
- Etwa zehn Minuten.

## 1. Die Discord-Anwendung erstellen

1. Öffne das [Discord Developer Portal](https://discord.com/developers/applications) und erstelle eine Anwendung.
2. Schalte unter **Bot** den **Server Members Intent** ein. Kopiere das Bot-Token.
3. Kopiere unter **OAuth2** die Client-ID und das Client-Secret. Füge diese Weiterleitungs-URL hinzu: `https://YOUR-DOMAIN/api/auth/callback`.
4. Lade den Bot mit den Scopes `bot` und `applications.commands` auf deinen Server ein, mit der Berechtigung **Administrator** oder den Berechtigungen, die deine Module nennen.

## 2. Installieren

Auf dem Server, als normaler Benutzer mit sudo:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

Die Einrichtung fragt nach deiner Domain und den Discord-Werten, schreibt `.env`, baut die Website und startet den Dienst. HTTPS wird für dich eingerichtet.

## 3. Die ersten Handgriffe

1. Öffne deine Website und melde dich mit Discord an. Du musst Mitglied des Servers sein.
2. Öffne das **Dashboard**. Admins sind Personen mit der Berechtigung Administrator oder „Server verwalten“ auf deinem Discord-Server, dazu alle IDs in `ADMIN_USER_IDS`.
3. Geh zu **Module** und schalte ein, was du willst: Willkommensnachrichten, automatische Rollen, Level, Moderation.
4. Stelle unter **Website** Name, Slogan und Sprache ein und unter **Darstellung** Farben und Layout.
5. Schreib den Text deiner Startseite unter **Website** und füge Seiten und Neuigkeiten hinzu.

## Auf dem neuesten Stand bleiben

```bash
cd ~/guildop && bash scripts/update.sh
```

Das sichert die Datenbank, holt die neueste Version, baut neu und startet neu. Lies vorher das [Änderungsprotokoll](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md), wenn du wissen willst, was sich ändert.

## Wie es weitergeht

- [Das Dashboard](/docs/admin)
- [Befehle](/docs/commands)
- [Module](/docs/modules)
- [Einstellungen in .env](/docs/config)

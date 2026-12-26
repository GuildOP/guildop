# Fehlersuche und FAQ

## Der Bot ist offline und im Log steht „disallowed intents“

Developer Portal, deine Anwendung, Bot: **Server Members Intent** einschalten, speichern, dann neu starten.

## „Invalid redirect_uri“ beim Anmelden

Die Weiterleitungs-URL im Developer Portal muss genau `https://YOUR-DOMAIN/api/auth/callback` sein, ohne Schrägstrich am Ende.

## „Du musst Mitglied unseres Discord-Servers sein“

Du musst auf dem Server sein, dessen ID `GUILD_ID` ist.

## Die Website lädt nicht über HTTPS

Warte nach der Einrichtung eine Minute. Wenn du Cloudflare nutzt, prüf, ob der Eintrag auf die IP deines Servers zeigt. Schau dann in die Logs des Proxys.

## Eine Rolle zeigt im Dashboard ein Schloss

Die Rolle liegt über der eigenen Rolle des Bots. Zieh in Discord unter Servereinstellungen, Rollen die Rolle **GuildOP** darüber.

## Feeds sind leer oder zeigen keinen Text

Feeds zeigen nur Kanäle, die alle lesen können. Um Nachrichten von Menschen zu zeigen, setz `MESSAGE_CONTENT=1` und schalte im Developer Portal den **Message Content Intent** ein.

## Ein Slash-Befehl fehlt

Schalte das Modul unter **Dashboard, Module** ein, warte eine Minute und lade Discord neu. Siehe [Befehle](/docs/commands).

## Funktioniert es auf mehr als einem Server?

Eine Installation ist absichtlich für einen Hauptserver gedacht, dazu bis zu zwei weitere Server für Module. Die Website gehört zum Hauptserver.

## Was speichert es über Mitglieder?

Die Datenschutzseite deiner Website listet es genau auf, anhand der eingeschalteten Module. Mitglieder können ihre Daten mit `/privacy` oder in ihrem Profil herunterladen oder löschen. Es gibt keine Tracker, und die einzigen Cookies sind für die Anmeldung. Siehe [Datenschutz und Law 25](/docs/privacy).

## Wo melde ich einen Fehler oder bekomme Hilfe?

Öffne ein [Issue auf GitHub](https://github.com/GuildOP/guildop/issues) oder komm über die Startseite auf den Discord. Du willst mitbauen? Siehe [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md).

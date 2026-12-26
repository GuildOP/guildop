# Befehle

Slash-Befehle werden pro Server registriert, nur für die eingeschalteten Module. Tipp in Discord `/`, um sie zu sehen.

## Eingebaut

| Befehl | Modul | Wer | Was er macht |
| --- | --- | --- | --- |
| `/rank [user]` | Level | Alle | Zeigt dein Level und deine XP, oder die von jemand anderem |
| `/leaderboard` | Level | Alle | Die Mitglieder mit den meisten XP |
| `/privacy` | Datenschutz | Alle | Die Richtlinie lesen, eigene Daten herunterladen oder löschen |
| `/embed` | Embed-Editor | Server verwalten | Öffnet den Embed-Editor |
| **In GuildOP bearbeiten** | Embed-Editor | Server verwalten | Rechtsklick auf eine Nachricht des Bots, dann Apps, um sie zu bearbeiten |
| `/warn user [reason]` | Moderation | Mitglieder moderieren | Verwarnt ein Mitglied und legt einen Fall an |
| `/warnings user` | Moderation | Mitglieder moderieren | Zeigt den Verlauf eines Mitglieds |
| `/timeout user duration [reason]` | Moderation | Mitglieder moderieren | Gibt einem Mitglied einen Timeout: `10m`, `1h30`, `2d`, höchstens 28 Tage |
| `/untimeout user` | Moderation | Mitglieder moderieren | Beendet einen Timeout |
| `/kick user [reason]` | Moderation | Mitglieder kicken | Kickt ein Mitglied |
| `/ban user [reason] [duration] [delete_days]` | Moderation | Mitglieder bannen | Bannt für immer oder für eine Weile (`7d`) und kann Nachrichten der letzten 0 bis 7 Tage löschen |
| `/unban user` | Moderation | Mitglieder bannen | Entbannt jemanden anhand der ID |
| `/purge count [user] [only]` | Moderation | Nachrichten verwalten | Löscht aktuelle Nachrichten, von einer Person oder einer Art |
| `/slowmode duration [channel]` | Moderation | Kanäle verwalten | Lässt Leute zwischen zwei Nachrichten warten |
| `/lock [channel]`, `/unlock [channel]` | Moderation | Kanäle verwalten | Schließt einen Kanal und stellt ihn danach genau so wieder her, wie er war |
| `/note user text` | Moderation | Mitglieder moderieren | Notiz für das Team, das Mitglied erfährt nichts davon |
| `/nick user [name]` | Moderation | Nicknames verwalten | Ändert oder entfernt einen Nicknamen |
| `/case show`, `reason`, `delete` | Moderation | Mitglieder moderieren | Liest, korrigiert oder löscht einen Fall. Für fremde Fälle braucht man „Server verwalten“ |
| **Verwarnen**, **Verlauf** | Moderation | Mitglieder moderieren | Rechtsklick auf ein Mitglied, dann Apps |
| `/xp action user amount` | Level | Server verwalten | Gibt, nimmt oder setzt XP |
| `/help` | Alltagsbefehle | Alle | Was der Bot für dich tun kann |
| `/settings` | Alltagsbefehle | Alle | Deine Sprache und einfacher Text |
| `/userinfo`, `/serverinfo`, `/avatar` | Alltagsbefehle | Alle | Über ein Mitglied, den Server, ein Bild |
| `/afk [reason]` | Alltagsbefehle | Alle | Sagt, dass du weg bist, wenn dich jemand erwähnt |
| `/report user` | Alltagsbefehle | Alle | Meldet etwas privat an das Team. Auch: Rechtsklick auf eine Nachricht, Apps |
| `/say [channel]` | Alltagsbefehle | Server verwalten | Schreibt als Bot |

Moderationsbefehle sind durch Discord-Berechtigungen begrenzt, also sehen sie nur Leute, die ohnehin moderieren dürfen. Sie schreiben in den Moderationskanal, den du wählst, und können dem Mitglied eine private Nachricht senden.

## Aus Modulen

Die meisten Module aus dem Store arbeiten mit Panels und Knöpfen, die du vom Dashboard aus postest. Diese bringen einen Befehl mit:

| Befehl | Modul |
| --- | --- |
| `/ticket` | Tickets |
| `/remind`, `/reminders` | Erinnerungen |
| `/birthday` | Geburtstage |
| `/suggest` | Vorschläge |
| `/poll` | Umfragen |
| `/giveaway` | Gewinnspiele |
| `/event` | Events |
| `/activity` | Aktivitätsbericht |
| `/quarantine`, `/release` | Anti-Nuke |
| `/bastion` | Bastion |
| `/farm` | Bauernhof |
| `/game` | Minispiele |
| `/invites` | Einladungs-Tracker |
| `/garage` | Mechaniker |
| `/role` | Rollen-Aktionen |

Mit **Eigene Befehle** erstellst du deine eigenen.

## Willkommen und automatische Rollen

Sie haben keine Befehle. Willkommensnachrichten und automatische Rollen wirken, wenn jemand kommt oder geht.

## Du siehst einen Befehl nicht?

1. Prüf, ob das Modul unter **Dashboard, Module** eingeschaltet ist.
2. Gib Discord eine Minute und lade dann mit `Ctrl+R` neu.
3. Prüf, ob der Bot mit dem Scope `applications.commands` eingeladen wurde.

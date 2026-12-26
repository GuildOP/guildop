# Das Dashboard

Alles rund um Bot und Website verwaltest du über **Dashboard** in der oberen Leiste. Nur Admins deines Discord-Servers sehen es.

## Module

Jede Funktion ist ein Modul, das du ein- oder ausschalten und über ein Formular einstellen kannst. Kanäle und Rollen wählst du aus Listen. Ein Schloss neben einer Rolle bedeutet, dass die Rolle über der eigenen Rolle des Bots liegt: Zieh in Discord die Rolle **GuildOP** über die Rollen, die er vergeben soll.

Den Kanal oder die Rolle gibt es noch nicht? **Erstellen** neben einer Liste legt sie auf deinem Server an und wählt sie für dich aus. **Alles erstellen** oben in einem Modul legt alle Kanäle und Rollen an, die das Modul noch braucht, und zeigt dir vorher die Liste. Kanäle für das Team sind privat.

**Textvorschläge** unter einem Nachrichtenfeld gibt dir fertige Texte in der Sprache deiner Website. Wähl einen aus und ändere dann, was du willst.

## Modul-Store

Installiere weitere Module aus dem offiziellen Katalog mit einem Klick. Bei jedem siehst du vor der Installation die Befehle, die nötigen Bot-Berechtigungen und die Einrichtungsschritte. Starte danach den Bot neu (der Store sagt dir, wann) und schalte das Modul unter **Module** ein. Siehe [Module](/docs/modules).

## Darstellung

Wähl den Standardmodus (dunkel, halbdunkel oder hell), eine Farbvorlage oder deine eigene Akzentfarbe, das Layout (obere Leiste oder Seitenleiste), runde Ecken, Schriftart und den Stil des Kopfbereichs. Besucher können den Modus trotzdem für sich ändern.

## Website

Name der Website, Slogan, Beschreibung, Fußzeile, Sprache, Discord-Einladungslink, Team-Seite und Mitgliederliste. Den **Text der Startseite** schreibst du hier in Markdown.

## Sprachen

Website und Bot sprechen 15 Sprachen, und [eine weitere](https://github.com/GuildOP/guildop/blob/main/docs/translate.md) braucht nur eine einzige Datei. Deine eigenen Texte (Startseite, Seiten, Neuigkeiten, Nachrichten der Module) bleiben so, wie du sie geschrieben hast. Willst du sie auch in einer anderen Sprache, wähl diese Sprache oben unter **Website**, **Seiten** oder **Neuigkeiten** und tipp die Übersetzung ein. Was du leer lässt, zeigt deinen Originaltext.

Jede Sprache hat ihre eigene Adresse (`/de/`, `/es/`…), damit Suchmaschinen deine Website in jeder davon finden.

## Embeds

Ein visueller Editor für gestaltete Discord-Nachrichten, mit Live-Vorschau, Vorlagen, Feldern, Link-Knöpfen und mehreren Embeds pro Nachricht. Sende in einen Kanal oder importiere eine Nachricht des Bots und bearbeite sie. In Discord öffnen ihn auch `/embed` oder der Rechtsklick auf **In GuildOP bearbeiten**.

## Feeds

Zeig die neuesten Nachrichten eines öffentlichen Discord-Kanals auf der Startseite, der Neuigkeiten-Seite oder einer eigenen Seite. Angeboten werden nur Kanäle, die alle lesen können, private Kanäle bleiben also privat. Um Nachrichten von Menschen zu zeigen, schalte `MESSAGE_CONTENT` ein (siehe [Einstellungen](/docs/config)).

## Neuigkeiten und Seiten

Beiträge und eigene Seiten schreibst du in Markdown, auch mit Tabellen und Codeblöcken. Den Bereich Neuigkeiten und die Team-Seite kannst du umbenennen.

## Mitglieder und Datenschutz

Mitglieder melden sich mit Discord an und bekommen ein Profil. Dort können sie ihre eigenen Daten herunterladen oder löschen. Eine Datenschutzseite wird für dich erstellt; bearbeite sie unter **Seiten**, wenn du änderst, was du sammelst.

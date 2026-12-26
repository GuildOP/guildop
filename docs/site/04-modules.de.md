# Module

Ein Modul ist eine Funktion des Bots. Du schaltest Module unter **Dashboard, Module** ein oder aus, und jedes hat sein eigenes Einstellungsformular.

## Eingebaut

- **Protokolle.** Vollständige Serverprotokolle in sieben Kanälen, mit einem Klick angelegt. Jeder Eintrag aus dem Audit-Log von Discord landet im richtigen Kanal, und was das Audit-Log nicht festhält, wird auch gepostet. Siehe „Protokolle“ weiter unten.
- **Willkommen und Abschied.** Eine Nachricht in einem Kanal, wenn jemand kommt oder geht, als Text oder Karte, dazu auf Wunsch eine private Nachricht an das neue Mitglied. Platzhalter wie der Name des Mitglieds oder des Servers werden im Formular erklärt.
- **Automatische Rollen.** Gib neuen Mitgliedern Rollen und neuen Bots andere Rollen.
- **Level.** Mitglieder sammeln XP durch Chatten, mit Mindest- und Höchstwert pro Nachricht, Wartezeit, Level-Meldungen, Rollen als Belohnung und Kanälen ohne XP. Level stehen im Profil und in der Rangliste.
- **Moderation.** Verwarnen, Timeout, kicken, auf Zeit oder für immer bannen, aufräumen, einen Kanal sperren und verlangsamen. Fallverlauf, Protokollkanal und automatische Strafen nach einer Anzahl von Verwarnungen.
- **Alltagsbefehle.** `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report` und `/say`. Jeder lässt sich ausschalten. Wähl den Kanal, der die Meldungen bekommt.
- **Datenschutz.** Fügt `/privacy` hinzu: Mitglieder lesen die Richtlinie, laden ihre Daten herunter und löschen sie. Standardmäßig an. Siehe [Datenschutz und Law 25](/docs/privacy).
- **Embed-Editor.** Fügt `/embed` und eine Rechtsklick-Aktion hinzu. Siehe [das Dashboard](/docs/admin).

## Protokolle

Öffne **Dashboard, Module, Protokolle** und drück auf **Kategorie und Kanäle erstellen**. GuildOP baut eine private Kategorie `📋┆LOGS` mit sieben Kanälen, die nur das Team sieht (Rollen mit „Server verwalten“, „Mitglieder moderieren“ oder „Administrator“) und nur lesen kann, und schaltet das Modul ein. Ein zweiter Durchlauf nutzt, was schon da ist.

| Kanal | Was dort landet |
| --- | --- |
| `💬┆message-logs` | Gelöschte und bearbeitete Nachrichten mit ihrem Text, Massenlöschungen, Angeheftetes, von Moderatoren entfernte Nachrichten |
| `👥┆member-logs` | Ankünfte und Abgänge, Nicknames, vergebene oder entfernte Rollen, hinzugefügte Bots |
| `🔨┆mod-logs` | Banns, Entbannungen, Kicks, Timeouts, Bereinigungen, AutoMod-Regeln und -Sperren |
| `🎙┆voice-logs` | Beitreten, Verlassen und Wechseln, Stummschaltungen, Streams und Kamera |
| `📁┆channel-logs` | Kanäle, Threads, Kanalberechtigungen, Stages |
| `🎭┆role-logs` | Erstellte, bearbeitete und gelöschte Rollen, mit den Änderungen |
| `⚙┆server-logs` | Servereinstellungen, Einladungen, Webhooks, Emojis, Sticker, Events, Integrationen und jeder andere Eintrag im Audit-Log |

Jeder Eintrag aus dem Audit-Log wird gepostet, nichts geht verloren: Eine Aktion ohne eigenen Kanal landet in `server-logs`. Jeder Eintrag zeigt, wer es war, das Ziel, den Grund und die Änderung. Du kannst jede Protokollart auf einen vorhandenen Kanal legen, Kanäle ignorieren und Bots ignorieren.

Der Bot braucht die Berechtigung **Audit-Log anzeigen** und für die Einrichtung mit einem Klick **Kanäle verwalten**. Den Text einer Nachricht gibt es nur für Nachrichten, die gesendet wurden, während der Bot lief, und mit `MESSAGE_CONTENT=1` (siehe [Einstellungen](/docs/config)).

## Der Modul-Store

Öffne **Dashboard, Modul-Store**. Der Katalog kommt aus dem öffentlichen Repository [guildop-modules](https://github.com/GuildOP/guildop-modules) und hat 45 Module:

### Sicherheit

| Modul | Was er macht |
| --- | --- |
| Anti-Nuke | Stoppt ein Admin-Konto, das plötzlich Kanäle oder Rollen löscht oder reihenweise Leute bannt. |
| Anti-Raid | Erkennt Beitrittswellen, verdächtige Konten und Massenerwähnungen. Pausiert Einladungen, bannt eine ganze Welle mit einem Klick und kann den Server sperren. |
| Bann-Einsprüche | Gebannte legen per Privatnachricht oder über ein Panel Einspruch ein, das Team stimmt ab, und der Bann wird aufgehoben, wenn genug Ja-Stimmen da sind oder die Zeit abgelaufen ist. |
| AutoMod | Löscht Nachrichten mit gesperrten Wörtern, Einladungen, Links, zu vielen Erwähnungen, Großbuchstaben oder Emojis, Wiederholungen oder Spam und kann dem Mitglied einen Timeout geben. |
| Discord-AutoMod | Richtet das eigene AutoMod von Discord ein: Schlechte Nachrichten werden gestoppt, bevor sie jemand sieht, auch wenn der Bot aus ist. |
| Honeypot | Ein Fallenkanal: Spam-Bots und gestohlene Konten, die darin schreiben, werden sofort entfernt. |
| Protokolle | Protokolliert Nachrichten, Mitglieder, Rollen, Kanäle, Banns, Sprachkanäle und Threads in einem Kanal. |
| Rollen-Backup | Sichert täglich jede Rolle und wer sie hat, und stellt sie nach einem Unfall oder Angriff wieder her. |
| Rollen-Aktionen | Lässt ausgewählte Teammitglieder bestimmte Rollen geben oder entfernen, ohne die Berechtigung „Rollen verwalten“. |
| Verifizierung | Neue sehen nur einen Kanal, bis sie sich verifizieren, mit einem Klick, einer kleinen Rechenaufgabe oder einem Code. Komplette Einrichtung mit einem Klick, Mindestalter des Kontos, Protokoll und auf Wunsch Entfernen von Mitgliedern, die sich nie verifizieren. |
| Wortfilter | Entfernt Nachrichten mit verbotenen Wörtern. Durchschaut Akzente, l33t und unsichtbare Zeichen. |

### Community

| Modul | Was er macht |
| --- | --- |
| Aktivitätsbericht | Zählt Nachrichten und Sprachzeit und veröffentlicht täglich eine Rangliste. Nachrichtentexte werden nicht gespeichert. |
| Geburtstage | Geburtstage mit Mitglieder-Panel, Glückwunschkarte, Geburtstagsrolle für den Tag und einer Liste der nächsten. |
| Geständnisse | Anonyme Nachrichten mit einem Knopf für anonyme Antworten. Du entscheidest, ob das Team sehen kann, wer geschrieben hat. |
| Events | Erstellt echte Discord-Events, einmalig oder wöchentlich, kündigt sie an und erinnert vor dem Beginn. |
| Gewinnspiele | Gewinnspiele aus dem Panel: Live-Karte, Bonuslose, Rollenbedingungen, automatische Auslosung und Neuauslosung. |
| Einladungs-Tracker | Zeigt, wer wen eingeladen hat, führt eine Rangliste, gibt Rollen für eine Anzahl Einladungen und erstellt Einladungen, die Rollen geben. |
| Kick-Benachrichtigungen | Meldet, wenn Kick-Streamer live gehen, hält die Karte aktuell und schließt sie danach. |
| Umfragen | Umfragen mit /poll oder aus dem Panel: Live-Ergebnisse auf einer Karte oder die eigenen Umfragen von Discord. Mehrfachauswahl, verborgene Ergebnisse, automatisches Ende. |
| Starboard | Nachrichten mit genug ⭐-Reaktionen werden in einem Starboard-Kanal veröffentlicht. |
| Vorschläge | Vorschläge mit Formular-Knopf, Live-Abstimmung, Prüf-Knöpfen fürs Team, Threads und Ergebniskanal. |
| Temporäre Sprachkanäle | Betritt einen Kanal und bekomme deinen eigenen. Knöpfe zum Umbenennen, Begrenzen, Sperren. Er verschwindet, wenn er leer ist. |
| Twitch-Benachrichtigungen | Meldet, wenn Twitch-Streamer live gehen, hält die Karte aktuell und schließt sie danach. |

### Support

| Modul | Was er macht |
| --- | --- |
| Formulare | Bewerbungen und Formulare: Text, Auswahl, Menüs, Kästchen, Mitglieder und Dateien. Das Team nimmt mit einem Knopf an oder lehnt ab, die Rollen folgen. |
| Tickets | Tickets in privaten Kanälen oder Threads: Arten mit eigenen Fragen, Übernahme, Priorität, Antworten und Protokolle auf der Website, Wiederherstellung und automatisches Schließen. |
| Sprach-Support | Ein Warteraum ruft das Team, das die Person mit einem Knopf in einen freien Support-Raum holt. |

### Werkzeug

| Modul | Was er macht |
| --- | --- |
| Schlüsselwörter | Der Bot antwortet oder gibt eine Rolle, wenn eine Nachricht ein von dir gewähltes Wort enthält, etwa $rules. |
| Server-Baukasten | Baut einen ganzen Satz Kanäle aus einer Vorlage oder deiner eigenen Liste, exportiert deinen Aufbau und sperrt Kanäle. |
| Zählerkanäle | Sprachkanäle, deren Name eine Live-Zahl zeigt: Mitglieder, online, Boosts, Leute mit einer Rolle. |
| Serverübergreifende Rollen | Eine Rolle auf einem Server gibt eine Rolle auf einem anderen. Für Communitys mit mehr als einem Server. |
| Eigene Befehle | Erstelle deine eigenen Slash-Befehle: Text oder Karte, Bild, Rollen zum Geben oder Entfernen, wer sie benutzen darf. |
| GitHub-Feed | Veröffentlicht neue Commits und Releases jedes öffentlichen Repositorys. Kein Schlüssel nötig. |
| Erinnerungen | Mitglieder stellen Erinnerungen mit /remind, per Rechtsklick auf eine Nachricht oder über einen Panel-Knopf. Einmal, täglich oder wöchentlich. |
| Rollen-Knöpfe | Rollen-Panels mit Knöpfen oder Auswahlmenü, mehrere Panels, exklusiver Modus und Beschreibungen. Komplett im Panel gebaut. |
| Tags (FAQ) | Ein FAQ-Panel: Fragen und Antworten mit Bildern, als Auswahlmenü, Knöpfe oder aufklappbare Abschnitte. |

### Spiele

| Modul | Was er macht |
| --- | --- |
| AMP-Server | Live-Status deiner CubeCoders-AMP-Spielserver, mit Knöpfen zum Starten, Stoppen und Neustarten für ausgewählte Rollen. |
| Bastion | Burgspiel: Sammle Gold, baue, stelle eine Armee auf und überfalle die anderen Mitglieder. |
| E-Sport-Teams | Teamkarten mit Aufstellung, Betreuern und Links, dazu Ankündigungen von Spielen und Ergebnissen. |
| Bauernhof | Bauernhofspiel: pflanzen, ernten, verkaufen, Felder kaufen und in der Rangliste aufsteigen. |
| FiveM-Server | Live-Tafel deines FiveM-Servers: online oder nicht, Spieler, Beitritts-Knopf, Meldung bei Ausfall. |
| Kostenlose Spiele | Kündigt Spiele an, die du auf Epic, Steam, GOG, Ubisoft und itch.io kostenlos behalten kannst. |
| Minispiele | Münzwurf, Würfel, magische Kugel, Schere Stein Papier, Tic-Tac-Toe, Quiz und eine Rangliste. |
| Mechaniker | Werkstattspiel: Repariere Autos, während du weg bist, werde bezahlt, kaufe Hebebühnen und Werkzeug. |
| Patchnotes | Veröffentlicht die Patchnotes deiner Steam-Spiele, sobald sie da sind. |
| RedM-Server | Live-Tafel deines RedM-Servers: online oder nicht, Spieler, Beitritts-Knopf, Meldung bei Ausfall. |

So installierst du: Drück auf **Installieren**, starte neu, wenn du gefragt wirst, schalte das Modul unter **Module** ein und füll sein Formular aus. Manche Module brauchen zusätzliche Bot-Berechtigungen oder einen Intent. AutoMod braucht zum Beispiel `MESSAGE_CONTENT=1`. Die Store-Seite nennt das vor der Installation.

## Selbst eins schreiben

Ein Modul ist ein Ordner mit einer `module.json` und einer `index.js`. Es kann Befehle hinzufügen, auf Ereignisse reagieren, Knöpfe und Menüs bedienen, Aufgaben im Hintergrund ausführen und eigene Einstellungen und Datenbanktabellen haben. Kopier ein kleines wie `tags` aus dem Katalog und ändere es. Die vollständige Referenz ist [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Leg deinen Ordner zum Ausprobieren in `data/modules/` und öffne einen Pull Request im Katalog, um ihn zu teilen.

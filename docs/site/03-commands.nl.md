# Opdrachten

Slash-opdrachten worden per server aangemeld, alleen voor de modules die aanstaan. Typ `/` in Discord om ze te zien.

## Ingebouwd

| Opdracht | Module | Wie | Wat hij doet |
| --- | --- | --- | --- |
| `/rank [user]` | Levels | Iedereen | Toont je level en XP, of die van iemand anders |
| `/leaderboard` | Levels | Iedereen | De leden met de meeste XP |
| `/privacy` | Privacy | Iedereen | Het beleid lezen, je eigen gegevens downloaden of wissen |
| `/embed` | Embed-editor | Server beheren | Opent de embed-editor |
| **Bewerken in GuildOP** | Embed-editor | Server beheren | Klik met rechts op een bericht van de bot, dan Apps, om het te bewerken |
| `/warn user [reason]` | Moderatie | Leden modereren | Waarschuwt een lid en bewaart een dossier |
| `/warnings user` | Moderatie | Leden modereren | Toont de geschiedenis van een lid |
| `/timeout user duration [reason]` | Moderatie | Leden modereren | Geeft een lid een time-out: `10m`, `1h30`, `2d`, hooguit 28 dagen |
| `/untimeout user` | Moderatie | Leden modereren | Beëindigt een time-out |
| `/kick user [reason]` | Moderatie | Leden kicken | Kickt een lid |
| `/ban user [reason] [duration] [delete_days]` | Moderatie | Leden verbannen | Verbant voorgoed of voor een tijdje (`7d`), en kan berichten van 0 tot 7 dagen verwijderen |
| `/unban user` | Moderatie | Leden verbannen | Heft de ban van iemand op, met zijn ID |
| `/purge count [user] [only]` | Moderatie | Berichten beheren | Verwijdert recente berichten, van één persoon of één soort |
| `/slowmode duration [channel]` | Moderatie | Kanalen beheren | Laat mensen wachten tussen twee berichten |
| `/lock [channel]`, `/unlock [channel]` | Moderatie | Kanalen beheren | Sluit een kanaal en zet het daarna precies terug zoals het was |
| `/note user text` | Moderatie | Leden modereren | Notitie voor het team, het lid krijgt niets te horen |
| `/nick user [name]` | Moderatie | Bijnamen beheren | Verandert of verwijdert een bijnaam |
| `/case show`, `reason`, `delete` | Moderatie | Leden modereren | Leest, verbetert of verwijdert een dossier. Voor het dossier van een ander is Server beheren nodig |
| **Waarschuwen**, **Geschiedenis** | Moderatie | Leden modereren | Klik met rechts op een lid, dan Apps |
| `/xp action user amount` | Levels | Server beheren | Geeft XP, haalt het weg of stelt het in |
| `/help` | Dagelijkse opdrachten | Iedereen | Wat de bot voor je kan doen |
| `/settings` | Dagelijkse opdrachten | Iedereen | Je taal en eenvoudige tekst |
| `/userinfo`, `/serverinfo`, `/avatar` | Dagelijkse opdrachten | Iedereen | Over een lid, de server, een afbeelding |
| `/afk [reason]` | Dagelijkse opdrachten | Iedereen | Zegt dat je weg bent als iemand je vermeldt |
| `/report user` | Dagelijkse opdrachten | Iedereen | Meldt iets privé aan het team. Ook: klik met rechts op een bericht, Apps |
| `/say [channel]` | Dagelijkse opdrachten | Server beheren | Schrijft als de bot |

Moderatieopdrachten worden beperkt door Discord-rechten, dus alleen mensen die al mogen modereren zien ze. Ze schrijven naar het moderatiekanaal dat je kiest, en kunnen het lid een privébericht sturen.

## Uit modules

De meeste modules uit de winkel werken met panelen en knoppen die je vanuit het dashboard plaatst. Deze voegen een opdracht toe:

| Opdracht | Module |
| --- | --- |
| `/ticket` | Tickets |
| `/remind`, `/reminders` | Herinneringen |
| `/birthday` | Verjaardagen |
| `/suggest` | Suggesties |
| `/poll` | Peilingen |
| `/giveaway` | Winacties |
| `/event` | Evenementen |
| `/activity` | Activiteitenrapport |
| `/quarantine`, `/release` | Anti-nuke |
| `/bastion` | Bastion |
| `/farm` | Boerderij |
| `/game` | Minigames |
| `/invites` | Uitnodigingentracker |
| `/garage` | Monteur |
| `/role` | Rolacties |

Met **Eigen opdrachten** maak je er zelf.

## Welkom en automatische rollen

Deze hebben geen opdrachten. Welkomstberichten en automatische rollen werken als iemand binnenkomt of vertrekt.

## Zie je een opdracht niet?

1. Kijk of de module aanstaat bij **Dashboard, Modules**.
2. Geef Discord een minuut en herlaad met `Ctrl+R`.
3. Kijk of de bot is uitgenodigd met de scope `applications.commands`.

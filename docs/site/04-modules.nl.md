# Modules

Een module is één functie van de bot. Je zet modules aan of uit bij **Dashboard, Modules**, en elke module heeft zijn eigen instellingen.

## Ingebouwd

- **Logs.** Volledige serverlogs in zeven kanalen, gemaakt met één klik. Elke regel uit het auditlogboek van Discord komt in het juiste kanaal, en wat daar niet in staat wordt ook geplaatst. Zie "Logs" hieronder.
- **Welkom en afscheid.** Een bericht in een kanaal als iemand binnenkomt of vertrekt, als tekst of kaart, plus een optioneel privébericht aan het nieuwe lid. Invulvelden zoals de naam van het lid en de server worden bij de instellingen uitgelegd.
- **Automatische rollen.** Geef nieuwe leden rollen en nieuwe bots andere rollen.
- **Levels.** Leden verdienen XP door te chatten, met een minimum en maximum per bericht, een wachttijd, levelmeldingen, rollen als beloning en kanalen zonder XP. Levels staan op het profiel en in de ranglijst.
- **Moderatie.** Waarschuwen, time-out, kicken, tijdelijk of voorgoed verbannen, opruimen, een kanaal sluiten en vertragen. Dossiergeschiedenis, logkanaal en automatische straffen na een aantal waarschuwingen.
- **Dagelijkse opdrachten.** `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report` en `/say`. Elke opdracht kan uit. Kies het kanaal dat de meldingen krijgt.
- **Privacy.** Voegt `/privacy` toe: leden lezen het beleid, downloaden hun gegevens en wissen ze. Staat standaard aan. Zie [Privacy en Wet 25](/docs/privacy).
- **Embed-editor.** Voegt `/embed` en een rechtermuisactie toe. Zie [het dashboard](/docs/admin).

## Logs

Open **Dashboard, Modules, Logs** en druk op **Categorie en kanalen maken**. GuildOP maakt een privécategorie `📋┆LOGS` met zeven kanalen, alleen zichtbaar voor het team (rollen met Server beheren, Leden modereren of Beheerder) en alleen-lezen, en zet de module aan. Doe je het nog eens, dan gebruikt hij wat er al is.

| Kanaal | Wat daar komt |
| --- | --- |
| `💬┆message-logs` | Verwijderde en bewerkte berichten met hun tekst, massaverwijderingen, vastgezette berichten, berichten weggehaald door een moderator |
| `👥┆member-logs` | Wie komt en gaat, bijnamen, gegeven of verwijderde rollen, toegevoegde bots |
| `🔨┆mod-logs` | Bans, opgeheven bans, kicks, time-outs, opschoningen, regels en blokkades van AutoMod |
| `🎙┆voice-logs` | Binnenkomen, vertrekken en verplaatsen, dempen, streams en camera |
| `📁┆channel-logs` | Kanalen, threads, kanaalrechten, podia |
| `🎭┆role-logs` | Rollen gemaakt, bewerkt en verwijderd, met de wijzigingen |
| `⚙┆server-logs` | Serverinstellingen, uitnodigingen, webhooks, emoji's, stickers, evenementen, integraties en elke andere regel uit het auditlogboek |

Elke regel uit het auditlogboek wordt geplaatst, er gaat niets verloren: een actie zonder eigen kanaal gaat naar `server-logs`. Elke regel toont wie het deed, bij wie, waarom en wat er veranderde. Je kunt elk soort log naar een bestaand kanaal sturen, kanalen negeren en bots negeren.

De bot heeft het recht **Auditlogboek weergeven** nodig, en **Kanalen beheren** voor het maken met één klik. De tekst van berichten is er alleen voor berichten die zijn verstuurd terwijl de bot draaide, en met `MESSAGE_CONTENT=1` (zie [Instellingen](/docs/config)).

## De modulewinkel

Open **Dashboard, Modulewinkel**. De catalogus komt uit de openbare repository [guildop-modules](https://github.com/GuildOP/guildop-modules) en heeft 45 modules:

### Veiligheid

| Module | Wat hij doet |
| --- | --- |
| Anti-nuke | Stopt een beheerdersaccount dat plots kanalen of rollen verwijdert of mensen achter elkaar verbant. |
| Anti-raid | Herkent golven van nieuwe leden, verdachte accounts en massavermeldingen. Pauzeert uitnodigingen, verbant een hele golf met één klik en kan de server vergrendelen. |
| Beroep tegen verbanningen | Verbannen mensen gaan in beroep via een privébericht of een paneel, het team stemt, en de verbanning vervalt als genoeg mensen ja zeggen of als de tijd om is. |
| AutoMod | Verwijdert berichten met geblokkeerde woorden, uitnodigingen, links, te veel vermeldingen, hoofdletters of emoji's, herhalingen of spam, en kan het lid een time-out geven. |
| Discord AutoMod | Stelt de eigen AutoMod van Discord in: slechte berichten worden gestopt voordat iemand ze ziet, ook als de bot uit staat. |
| Honeypot | Een valkanaal: spambots en gestolen accounts die erin schrijven, worden meteen verwijderd. |
| Logboeken | Houdt berichten, leden, rollen, kanalen, verbanningen, spraak en threads bij in één kanaal. |
| Rollenback-up | Bewaart elke dag alle rollen en wie ze heeft, en zet ze terug na een ongeluk of een aanval. |
| Rolacties | Laat gekozen teamleden bepaalde rollen geven of verwijderen, zonder de rechten voor Rollen beheren. |
| Verificatie | Nieuwe leden zien één kanaal tot ze zich verifiëren, met één klik, een kleine som of een code. Volledig instellen met één klik, minimale leeftijd van het account, logboeken en optioneel verwijderen van wie zich nooit verifieert. |
| Woordfilter | Verwijdert berichten met verboden woorden. Kijkt door accenten, l33t en onzichtbare tekens heen. |

### Community

| Module | Wat hij doet |
| --- | --- |
| Activiteitenrapport | Telt berichten en spraaktijd en plaatst elke dag een ranglijst. De tekst van berichten wordt niet bewaard. |
| Verjaardagen | Verjaardagen met een ledenpaneel, een aankondigingskaart, een verjaardagsrol voor de dag en een lijst van de volgende. |
| Bekentenissen | Anonieme berichten met een knop om anoniem te antwoorden. Jij kiest of het team kan zien wie er schreef. |
| Evenementen | Maakt echte Discord-evenementen, eenmalig of elke week, kondigt ze aan en herinnert mensen voor het begin. |
| Winacties | Winacties vanuit het paneel: live kaart, extra loten, vereiste rollen, automatische trekking en opnieuw trekken. |
| Uitnodigingentracker | Zegt wie wie heeft uitgenodigd, rangschikt de wervers, geeft rollen voor een aantal uitnodigingen en maakt uitnodigingen die rollen geven. |
| Kick-meldingen | Meldt wanneer Kick-streamers live gaan, houdt de kaart actueel en sluit hem daarna. |
| Peilingen | Peilingen met /poll of vanuit het paneel: live resultaten op een kaart, of de eigen peilingen van Discord. Meerdere keuzes, verborgen resultaten, automatisch sluiten. |
| Starboard | Berichten met genoeg ⭐-reacties worden in een starboardkanaal geplaatst. |
| Suggesties | Suggesties met een formulierknop, live stemmen, beoordelingsknoppen voor het team, threads en een resultatenkanaal. |
| Tijdelijke spraakkanalen | Ga een kanaal in en krijg je eigen kanaal. Knoppen om te hernoemen, begrenzen, vergrendelen. Het verdwijnt als het leeg is. |
| Twitch-meldingen | Meldt wanneer Twitch-streamers live gaan, houdt de kaart actueel en sluit hem daarna. |

### Hulp

| Module | Wat hij doet |
| --- | --- |
| Formulieren | Aanmeldingen en formulieren: tekst, keuzes, menu's, vakjes, leden en bestanden. Het team accepteert of weigert met een knop, de rollen volgen. |
| Tickets | Tickets in privékanalen of threads: soorten met eigen vragen, toewijzing, prioriteit, antwoorden en transcripten op de site, terugzetten en automatisch sluiten. |
| Spraaksupport | Een wachtkamer roept het team, dat de persoon met één knop naar een vrije supportruimte haalt. |

### Gereedschap

| Module | Wat hij doet |
| --- | --- |
| Triggerwoorden | De bot antwoordt of geeft een rol als een bericht een door jou gekozen woord bevat, zoals $rules. |
| Serverbouwer | Bouwt een volledige set kanalen uit een sjabloon of je eigen lijst, exporteert je indeling en vergrendelt kanalen. |
| Tellerkanalen | Spraakkanalen met een live getal in hun naam: leden, online, boosts, mensen met een rol. |
| Rollen tussen servers | Een rol op de ene server geeft een rol op een andere. Voor community's met meer dan één server. |
| Eigen opdrachten | Maak je eigen slash-opdrachten: tekst of kaart, afbeelding, rollen om te geven of te verwijderen, wie ze mag gebruiken. |
| GitHub-nieuws | Plaatst de nieuwe commits en releases van elke openbare repository. Geen sleutel nodig. |
| Herinneringen | Leden stellen herinneringen in met /remind, een rechtsklik op een bericht of een paneelknop. Eenmalig, elke dag of elke week. |
| Rolknoppen | Rollenpanelen met knoppen of een keuzemenu, meerdere panelen, exclusieve modus en beschrijvingen. Volledig in het paneel gebouwd. |
| Tags (FAQ) | Een FAQ-paneel: vragen en antwoorden met afbeeldingen, als keuzemenu, knoppen of uitklapbare delen. |

### Games

| Module | Wat hij doet |
| --- | --- |
| AMP-servers | Live status van je AMP-gameservers van CubeCoders, met knoppen om te starten, stoppen en herstarten voor gekozen rollen. |
| Bastion | Kasteelspel: verzamel goud, bouw, vorm een leger en val de andere leden aan. |
| Esportteams | Teamkaarten met selectie, begeleiding en links, plus aankondigingen van wedstrijden en uitslagen. |
| Boerderij | Boerderijspel: plant, oogst, verkoop, koop akkers en klim in de ranglijst. |
| FiveM-server | Live bord van je FiveM-server: online of niet, spelers, deelnameknop, melding als hij uitvalt. |
| Gratis games | Kondigt de games aan die je gratis mag houden op Epic, Steam, GOG, Ubisoft en itch.io. |
| Minigames | Kop of munt, dobbelstenen, magische bal, steen papier schaar, boter-kaas-en-eieren, quiz en een ranglijst. |
| Monteur | Garagespel: repareer auto's terwijl je weg bent, word betaald, koop werkplekken en gereedschap. |
| Patchnotes | Plaatst de patchnotes van je Steam-games zodra ze uit zijn. |
| RedM-server | Live bord van je RedM-server: online of niet, spelers, deelnameknop, melding als hij uitvalt. |

Installeren: druk op **Installeren**, herstart als dat gevraagd wordt, zet de module aan bij **Modules** en vul het formulier in. Sommige modules hebben extra rechten of een intent nodig. AutoMod heeft bijvoorbeeld `MESSAGE_CONTENT=1` nodig. De winkel noemt dit voor je installeert.

## Zelf een module schrijven

Een module is een map met een `module.json` en een `index.js`. Hij kan opdrachten toevoegen, op gebeurtenissen reageren, knoppen en menu's afhandelen, taken op de achtergrond draaien en eigen instellingen en tabellen hebben. Kopieer een kleine zoals `tags` uit de catalogus en pas hem aan. De volledige uitleg staat in [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Zet je map in `data/modules/` om hem te proberen, en open een pull request in de catalogus om hem te delen.

# Problemen en veelgestelde vragen

## De bot is offline en het log zegt "disallowed intents"

Developer Portal, je applicatie, Bot: zet **Server Members Intent** aan, sla op en herstart.

## "Invalid redirect_uri" bij het inloggen

De redirect-URL in de Developer Portal moet precies `https://YOUR-DOMAIN/api/auth/callback` zijn, zonder schuine streep aan het eind.

## "Je moet lid zijn van onze Discord-server"

Je moet op de server zitten waarvan de ID `GUILD_ID` is.

## De site laadt niet via HTTPS

Wacht een minuut na de installatie. Gebruik je Cloudflare, kijk dan of het record naar het IP van je server wijst. Bekijk daarna de logs van de proxy.

## Een rol toont een slotje in het dashboard

De rol staat boven de eigen rol van de bot. Sleep in Discord bij Serverinstellingen, Rollen de rol **GuildOP** erboven.

## Kanalen op de site zijn leeg of tonen geen tekst

Alleen kanalen die iedereen kan lezen worden getoond. Om berichten van mensen te tonen, zet je `MESSAGE_CONTENT=1` en zet je **Message Content Intent** aan in de Developer Portal.

## Er ontbreekt een slash-opdracht

Zet de module aan bij **Dashboard, Modules**, wacht een minuut en herlaad Discord. Zie [Opdrachten](/docs/commands).

## Werkt het op meer dan één server?

Eén installatie is bewust voor één hoofdserver, plus hooguit twee extra servers voor modules. De website hoort bij de hoofdserver.

## Wat bewaart het over leden?

De privacypagina van je site somt het precies op, aan de hand van de modules die aanstaan. Leden kunnen hun gegevens downloaden of wissen met `/privacy` of via hun profiel. Er zijn geen trackers, en de enige cookies zijn om in te loggen. Zie [Privacy en Wet 25](/docs/privacy).

## Waar meld ik een bug of vraag ik hulp?

Open een [issue op GitHub](https://github.com/GuildOP/guildop/issues) of kom op de Discord via de startpagina. Wil je helpen bouwen? Zie [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md).

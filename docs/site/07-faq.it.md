# Problemi e domande frequenti

## Il bot è offline e il log dice "disallowed intents"

Developer Portal, la tua applicazione, Bot: attiva **Server Members Intent**, salva, poi riavvia.

## "Invalid redirect_uri" durante l'accesso

L'URL di reindirizzamento nel Developer Portal deve essere esattamente `https://YOUR-DOMAIN/api/auth/callback`, senza barra finale.

## "Devi essere membro del nostro server Discord"

Devi essere nel server il cui ID è `GUILD_ID`.

## Il sito non si carica in HTTPS

Aspetta un minuto dopo l'installazione. Se usi Cloudflare, controlla che il record punti all'IP del tuo server. Poi guarda i log del proxy.

## Un ruolo mostra un lucchetto nel pannello

Il ruolo è sopra quello del bot. In Discord, Impostazioni server, Ruoli, trascina il ruolo **GuildOP** più in alto.

## I canali sul sito sono vuoti o senza testo

Si vedono solo i canali che tutti possono leggere. Per mostrare i messaggi delle persone, metti `MESSAGE_CONTENT=1` e attiva **Message Content Intent** nel Developer Portal.

## Manca un comando slash

Attiva il modulo in **Pannello di controllo, Moduli**, aspetta un minuto e ricarica Discord. Vedi [Comandi](/docs/commands).

## Funziona su più di un server?

Un'installazione serve un solo server principale, per scelta, più fino a due server aggiuntivi per i moduli. Il sito appartiene al server principale.

## Cosa conserva sui membri?

La pagina sulla privacy del tuo sito lo elenca con precisione, in base ai moduli attivi. I membri possono scaricare o cancellare i loro dati con `/privacy` o dal profilo. Non ci sono tracker, e gli unici cookie servono per l'accesso. Vedi [Privacy e Legge 25](/docs/privacy).

## Dove segnalo un bug o chiedo aiuto?

Apri una [issue su GitHub](https://github.com/GuildOP/guildop/issues) o entra nel Discord dalla home page. Vuoi dare una mano a costruirlo? Vedi [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md).

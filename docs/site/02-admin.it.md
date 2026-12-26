# Il pannello di controllo

Tutto ciò che riguarda il bot e il sito si gestisce dal **Pannello di controllo**, nella barra in alto. Lo vedono solo gli admin del tuo server Discord.

## Moduli

Ogni funzione è un modulo che puoi attivare o disattivare e configurare con un modulo da compilare. Canali e ruoli si scelgono da elenchi. Un lucchetto accanto a un ruolo significa che quel ruolo è sopra il ruolo del bot: in Discord, trascina il ruolo **GuildOP** sopra i ruoli che deve dare.

Il canale o il ruolo non esiste ancora? **Crea**, accanto a un elenco, lo crea nel tuo server e lo sceglie per te. **Crea tutto**, in cima a un modulo, crea tutti i canali e i ruoli che gli mancano, mostrandoti prima l'elenco. I canali per lo staff sono privati.

**Testi suggeriti**, sotto un campo messaggio, ti dà testi pronti nella lingua del tuo sito. Scegline uno e cambia quello che vuoi.

## Negozio dei moduli

Installa altri moduli dal catalogo ufficiale con un clic. Ognuno mostra i comandi, i permessi che servono al bot e i passi di configurazione prima dell'installazione. Dopo, riavvia il bot (il negozio ti dice quando) e attiva il modulo in **Moduli**. Vedi [Moduli](/docs/modules).

## Aspetto

Scegli la modalità predefinita (scura, semiscura o chiara), una combinazione di colori o il tuo colore, la disposizione (barra in alto o laterale), gli angoli, il carattere e lo stile della testata. Ogni visitatore può comunque cambiare modalità per sé.

## Sito

Nome del sito, motto, descrizione, piè di pagina, lingua, link di invito a Discord, pagina dello staff ed elenco dei membri. Il **testo della home page** si scrive qui in Markdown.

## Lingue

Il sito e il bot parlano 15 lingue, e per [aggiungerne una](https://github.com/GuildOP/guildop/blob/main/docs/translate.md) basta un solo file. I tuoi testi (home page, pagine, novità, messaggi dei moduli) restano come li hai scritti. Per averli anche in un'altra lingua, scegli quella lingua in cima a **Sito**, **Pagine** o **Novità** e scrivi la traduzione. Quello che lasci vuoto mostra il tuo testo originale.

Ogni lingua ha il suo indirizzo (`/de/`, `/es/`…), così i motori di ricerca trovano il tuo sito in ognuna.

## Embed

Un editor visuale per messaggi Discord curati, con anteprima dal vivo, modelli, campi, pulsanti con link e più embed per messaggio. Pubblica in un canale, oppure importa un messaggio del bot e modificalo. In Discord lo aprono anche `/embed` e l'azione del tasto destro **Modifica in GuildOP**.

## Canali sul sito

Mostra gli ultimi messaggi di un canale Discord pubblico nella home page, nella pagina delle novità o in una pagina propria. Vengono proposti solo i canali che tutti possono leggere, quindi quelli privati non escono mai. Per mostrare i messaggi scritti dalle persone, attiva `MESSAGE_CONTENT` (vedi [Impostazioni](/docs/config)).

## Novità e pagine

Le novità e le pagine personalizzate si scrivono in Markdown, con tabelle e blocchi di codice. Puoi rinominare la sezione delle novità e la pagina dello staff.

## Membri e privacy

I membri accedono con Discord e hanno un profilo. Da lì possono scaricare o eliminare i propri dati. Una pagina sulla privacy viene creata per te; modificala in **Pagine** se cambi ciò che raccogli.

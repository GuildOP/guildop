# Moduli

Un modulo è una funzione del bot. Attivi o disattivi i moduli in **Pannello di controllo, Moduli**, e ognuno ha le sue impostazioni.

## Inclusi

- **Registri.** Registri completi del server in sette canali, creati con un clic. Ogni voce del registro di controllo di Discord va nel canale giusto, e viene pubblicato anche ciò che quel registro non annota. Vedi "Registri" più sotto.
- **Benvenuto e addio.** Un messaggio in un canale quando qualcuno entra o esce, come testo o scheda, più un messaggio privato facoltativo al nuovo membro. I segnaposto, come il nome del membro o del server, sono spiegati nelle impostazioni.
- **Ruoli automatici.** Dai ruoli ai nuovi membri e ruoli diversi ai nuovi bot.
- **Livelli.** I membri guadagnano XP chattando, con un minimo e un massimo per messaggio, un tempo di attesa, annunci di livello, ruoli premio e canali che non danno XP. I livelli si vedono nel profilo e nella classifica.
- **Moderazione.** Avverti, timeout, espelli, banna per un po' o per sempre, pulisci, chiudi e rallenta un canale. Cronologia dei casi, canale di registro e sanzioni automatiche dopo un certo numero di avvertimenti.
- **Comandi di tutti i giorni.** `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report` e `/say`. Ognuno si può disattivare. Scegli il canale che riceve le segnalazioni.
- **Privacy.** Aggiunge `/privacy`: i membri leggono l'informativa, scaricano i loro dati e li cancellano. Attivo in partenza. Vedi [Privacy e Legge 25](/docs/privacy).
- **Editor degli embed.** Aggiunge `/embed` e un'azione del tasto destro. Vedi [il pannello di controllo](/docs/admin).

## Registri

Apri **Pannello di controllo, Moduli, Registri** e premi **Crea categoria e canali**. GuildOP crea una categoria privata `📋┆LOGS` con sette canali, visibili solo allo staff (ruoli con Gestisci server, Modera i membri o Amministratore) in sola lettura, e attiva il modulo. Se lo ripeti, riusa ciò che esiste già.

| Canale | Cosa ci finisce |
| --- | --- |
| `💬┆message-logs` | Messaggi eliminati e modificati con il loro testo, eliminazioni in massa, messaggi fissati, messaggi tolti da un moderatore |
| `👥┆member-logs` | Entrate e uscite, soprannomi, ruoli dati o tolti, bot aggiunti |
| `🔨┆mod-logs` | Ban, ban tolti, espulsioni, timeout, sfoltimenti, regole e blocchi di AutoMod |
| `🎙┆voice-logs` | Entrare, uscire e spostarsi, microfoni e audio disattivati, dirette e videocamera |
| `📁┆channel-logs` | Canali, thread, permessi dei canali, stage |
| `🎭┆role-logs` | Ruoli creati, modificati ed eliminati, con le modifiche |
| `⚙┆server-logs` | Impostazioni del server, inviti, webhook, emoji, sticker, eventi, integrazioni e ogni altra voce del registro di controllo |

Ogni voce del registro di controllo viene pubblicata, non si perde nulla: un'azione senza canale dedicato va in `server-logs`. Ogni voce mostra chi è stato, il bersaglio, il motivo e cosa è cambiato. Puoi indirizzare ogni tipo di registro a un canale che hai già, ignorare alcuni canali e ignorare i bot.

Al bot serve il permesso **Visualizza registro di controllo**, e **Gestisci canali** per la creazione con un clic. Il testo dei messaggi c'è solo per quelli inviati mentre il bot era attivo e con `MESSAGE_CONTENT=1` (vedi [Impostazioni](/docs/config)).

## Il negozio dei moduli

Apri **Pannello di controllo, Negozio dei moduli**. Il catalogo viene dal repository pubblico [guildop-modules](https://github.com/GuildOP/guildop-modules) e ha 45 moduli:

### Sicurezza

| Modulo | Cosa fa |
| --- | --- |
| Anti-nuke | Ferma un account admin che all'improvviso elimina canali o ruoli, o banna persone in serie. |
| Anti-raid | Rileva ondate di arrivi, account sospetti e menzioni di massa. Sospende gli inviti, banna un'intera ondata con un clic e può bloccare il server. |
| Ricorsi contro i ban | Chi è bannato fa ricorso da un messaggio privato o da un pannello, lo staff vota, e il ban viene tolto quando ci sono abbastanza sì o quando il tempo scade. |
| AutoMod | Elimina i messaggi con parole bloccate, inviti, link, troppe menzioni, maiuscole o emoji, ripetizioni o spam, e può mettere il membro in timeout. |
| AutoMod di Discord | Configura l'AutoMod di Discord: i messaggi cattivi vengono fermati prima che qualcuno li veda, anche con il bot spento. |
| Honeypot | Un canale trappola: i bot di spam e gli account rubati che ci scrivono vengono rimossi subito. |
| Registri | Registra messaggi, membri, ruoli, canali, ban, voce e thread in un canale. |
| Backup dei ruoli | Salva ogni giorno tutti i ruoli e chi li ha, e li riporta dopo un incidente o un attacco. |
| Azioni sui ruoli | Permette a persone scelte dello staff di dare o togliere ruoli precisi, senza il permesso Gestire i ruoli. |
| Verifica | I nuovi arrivati vedono un solo canale finché non si verificano, con un clic, una piccola somma o un codice. Configurazione completa con un clic, età minima dell'account, registri e rimozione facoltativa di chi non si verifica mai. |
| Filtro parole | Rimuove i messaggi con parole vietate. Riconosce accenti, l33t e caratteri invisibili. |

### Community

| Modulo | Cosa fa |
| --- | --- |
| Rapporto attività | Conta i messaggi e il tempo in voce, poi pubblica una classifica ogni giorno. Il testo dei messaggi non viene salvato. |
| Compleanni | Compleanni con pannello per i membri, scheda di auguri, ruolo di compleanno per il giorno e lista dei prossimi. |
| Confessioni | Messaggi anonimi con un pulsante per rispondere in anonimo. Scegli tu se lo staff può vedere chi ha scritto. |
| Eventi | Crea veri eventi Discord, una volta o ogni settimana, li annuncia e avvisa prima dell'inizio. |
| Giveaway | Giveaway dal pannello: scheda in diretta, partecipazioni extra, ruoli richiesti, estrazione automatica e nuova estrazione. |
| Tracciatore di inviti | Dice chi ha invitato chi, classifica chi invita di più, dà ruoli per un certo numero di inviti e crea inviti che danno ruoli. |
| Avvisi Kick | Annuncia quando gli streamer di Kick vanno in diretta, tiene aggiornata la scheda, poi la chiude. |
| Sondaggi | Sondaggi con /poll o dal pannello: risultati in diretta su una scheda, o i sondaggi di Discord. Più scelte, risultati nascosti, chiusura automatica. |
| Starboard | I messaggi con abbastanza reazioni ⭐ vengono pubblicati in un canale starboard. |
| Suggerimenti | Suggerimenti con pulsante e modulo da compilare, voti in diretta, pulsanti di revisione per lo staff, thread e canale dei risultati. |
| Voce temporanea | Entra in un canale e ottieni il tuo. Pulsanti per rinominare, limitare, bloccare. Sparisce quando è vuoto. |
| Avvisi Twitch | Annuncia quando gli streamer di Twitch vanno in diretta, tiene aggiornata la scheda, poi la chiude. |

### Assistenza

| Modulo | Cosa fa |
| --- | --- |
| Moduli da compilare | Candidature e moduli da compilare: testo, scelte, menu, caselle, membri e file. Lo staff accetta o rifiuta con un pulsante, i ruoli seguono. |
| Ticket | Ticket in canali privati o thread: tipi con le proprie domande, presa in carico, priorità, risposte e trascrizioni sul sito, ripristino e chiusura automatica. |
| Supporto vocale | Una sala d'attesa chiama lo staff, che porta la persona in una stanza di supporto libera con un pulsante. |

### Attrezzi

| Modulo | Cosa fa |
| --- | --- |
| Parole chiave | Il bot risponde, o dà un ruolo, quando un messaggio contiene una parola scelta da te, come $rules. |
| Costruttore del server | Crea una serie completa di canali da un modello o da una tua lista, esporta la tua struttura, blocca i canali. |
| Canali contatore | Canali vocali il cui nome mostra un numero in diretta: membri, online, boost, persone con un ruolo. |
| Ruoli tra server | Un ruolo su un server dà un ruolo su un altro. Per comunità con più di un server. |
| Comandi personalizzati | Crea i tuoi comandi slash: testo o scheda, immagine, ruoli da dare o togliere, chi può usarli. |
| Novità da GitHub | Pubblica i nuovi commit e le nuove release di qualsiasi repository pubblico. Non serve una chiave. |
| Promemoria | I membri creano promemoria con /remind, un clic destro su un messaggio o un pulsante del pannello. Una volta, ogni giorno o ogni settimana. |
| Pulsanti dei ruoli | Pannelli di ruoli con pulsanti o menu, più pannelli, modalità esclusiva e descrizioni. Si costruisce tutto nel pannello. |
| Tag (FAQ) | Un pannello FAQ: domande e risposte con immagini, come menu, pulsanti o sezioni che si aprono. |

### Giochi

| Modulo | Cosa fa |
| --- | --- |
| Server AMP | Stato in diretta dei tuoi server di gioco AMP di CubeCoders, con pulsanti per avviare, fermare e riavviare per i ruoli scelti. |
| Bastione | Gioco di castelli: raccogli oro, costruisci, forma un esercito e attacca gli altri membri. |
| Squadre esport | Schede di squadra con formazione, staff e link, più annunci di partite e risultati. |
| Fattoria | Gioco agricolo: pianta, raccogli, vendi, compra campi e sali in classifica. |
| Server FiveM | Bacheca in diretta del tuo server FiveM: online o no, giocatori, pulsante per entrare, avviso quando cade. |
| Giochi gratis | Annuncia i giochi da tenere gratis su Epic, Steam, GOG, Ubisoft e itch.io. |
| Minigiochi | Testa o croce, dadi, palla magica, sasso carta forbici, tris, quiz e una classifica. |
| Meccanico | Gioco dell'officina: ripara auto mentre non ci sei, fatti pagare, compra postazioni e attrezzi. |
| Note di rilascio | Pubblica le note di rilascio dei tuoi giochi Steam appena escono. |
| Server RedM | Bacheca in diretta del tuo server RedM: online o no, giocatori, pulsante per entrare, avviso quando cade. |

Per installare: premi **Installa**, riavvia quando ti viene chiesto, attiva il modulo in **Moduli** e compila le sue impostazioni. Alcuni moduli richiedono permessi in più o un intent. Per esempio AutoMod richiede `MESSAGE_CONTENT=1`. La pagina del negozio lo indica prima dell'installazione.

## Scriverne uno tuo

Un modulo è una cartella con un `module.json` e un `index.js`. Può aggiungere comandi, reagire a eventi, gestire pulsanti e menu, eseguire attività in background e avere impostazioni e tabelle proprie. Copiane uno piccolo come `tags` dal catalogo e cambialo. Il riferimento completo è [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Metti la tua cartella in `data/modules/` per provarlo e apri una pull request sul catalogo per condividerlo.

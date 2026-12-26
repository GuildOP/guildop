# Comandi

I comandi slash sono registrati per server, solo per i moduli attivi. Scrivi `/` in Discord per vederli.

## Inclusi

| Comando | Modulo | Chi | Cosa fa |
| --- | --- | --- | --- |
| `/rank [user]` | Livelli | Tutti | Mostra il tuo livello e i tuoi XP, o quelli di qualcun altro |
| `/leaderboard` | Livelli | Tutti | I membri con più XP |
| `/privacy` | Privacy | Tutti | Leggi l'informativa, scarica o cancella i tuoi dati |
| `/embed` | Editor degli embed | Gestisci server | Apre l'editor degli embed |
| **Modifica in GuildOP** | Editor degli embed | Gestisci server | Tasto destro su un messaggio del bot, poi App, per modificarlo |
| `/warn user [reason]` | Moderazione | Modera i membri | Avverte un membro e registra un caso |
| `/warnings user` | Moderazione | Modera i membri | Mostra la cronologia di un membro |
| `/timeout user duration [reason]` | Moderazione | Modera i membri | Mette un membro in timeout: `10m`, `1h30`, `2d`, al massimo 28 giorni |
| `/untimeout user` | Moderazione | Modera i membri | Termina un timeout |
| `/kick user [reason]` | Moderazione | Espelli membri | Espelle un membro |
| `/ban user [reason] [duration] [delete_days]` | Moderazione | Banna membri | Banna per sempre o per un po' (`7d`), e può eliminare i messaggi degli ultimi 0-7 giorni |
| `/unban user` | Moderazione | Banna membri | Toglie il ban a qualcuno, dal suo ID |
| `/purge count [user] [only]` | Moderazione | Gestisci messaggi | Elimina i messaggi recenti, di una persona o di un tipo |
| `/slowmode duration [channel]` | Moderazione | Gestisci canali | Fa aspettare le persone tra due messaggi |
| `/lock [channel]`, `/unlock [channel]` | Moderazione | Gestisci canali | Chiude un canale, poi lo rimette esattamente com'era |
| `/note user text` | Moderazione | Modera i membri | Nota per lo staff, il membro non viene avvisato |
| `/nick user [name]` | Moderazione | Gestisci soprannomi | Cambia o toglie un soprannome |
| `/case show`, `reason`, `delete` | Moderazione | Modera i membri | Legge, corregge o elimina un caso. Per il caso di un'altra persona serve Gestisci server |
| **Avverti**, **Cronologia** | Moderazione | Modera i membri | Tasto destro su un membro, poi App |
| `/xp action user amount` | Livelli | Gestisci server | Dà, toglie o imposta gli XP |
| `/help` | Comandi di tutti i giorni | Tutti | Cosa può fare il bot per te |
| `/settings` | Comandi di tutti i giorni | Tutti | La tua lingua e il testo semplice |
| `/userinfo`, `/serverinfo`, `/avatar` | Comandi di tutti i giorni | Tutti | Su un membro, sul server, un'immagine |
| `/afk [reason]` | Comandi di tutti i giorni | Tutti | Dice che sei assente quando qualcuno ti menziona |
| `/report user` | Comandi di tutti i giorni | Tutti | Avvisa lo staff in privato. Anche: tasto destro su un messaggio, App |
| `/say [channel]` | Comandi di tutti i giorni | Gestisci server | Scrive come il bot |

I comandi di moderazione sono limitati dai permessi di Discord, quindi li vede solo chi può già moderare. Scrivono nel canale di registro che scegli e possono inviare un messaggio privato al membro.

## Dai moduli

La maggior parte dei moduli del negozio funziona con pannelli e pulsanti che pubblichi dal pannello di controllo. Questi aggiungono un comando:

| Comando | Modulo |
| --- | --- |
| `/ticket` | Ticket |
| `/remind`, `/reminders` | Promemoria |
| `/birthday` | Compleanni |
| `/suggest` | Suggerimenti |
| `/poll` | Sondaggi |
| `/giveaway` | Giveaway |
| `/event` | Eventi |
| `/activity` | Rapporto attività |
| `/quarantine`, `/release` | Anti-nuke |
| `/bastion` | Bastione |
| `/farm` | Fattoria |
| `/game` | Minigiochi |
| `/invites` | Tracciatore di inviti |
| `/garage` | Meccanico |
| `/role` | Azioni sui ruoli |

**Comandi personalizzati** ti permette di creare i tuoi.

## Benvenuto e ruoli automatici

Non hanno comandi. I messaggi di benvenuto e i ruoli automatici agiscono quando qualcuno entra o esce.

## Non vedi un comando?

1. Controlla che il modulo sia attivo in **Pannello di controllo, Moduli**.
2. Aspetta un minuto, poi ricarica Discord con `Ctrl+R`.
3. Controlla che il bot sia stato invitato con lo scope `applications.commands`.

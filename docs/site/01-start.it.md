# Per iniziare

GuildOP è un bot Discord con un sito web, fatto per **un solo server**. È gratuito e open source (MIT). Questa pagina ti porta da zero a un bot funzionante.

## Cosa ti serve

- Un server Discord di cui sei proprietario o admin.
- Un piccolo server Linux (Ubuntu) e un dominio, oppure un'[istanza ospitata](https://guildop.xyz/host) se preferisci non gestirne uno.
- Circa dieci minuti.

## 1. Crea l'applicazione Discord

1. Apri il [Discord Developer Portal](https://discord.com/developers/applications) e crea un'applicazione.
2. In **Bot**, attiva **Server Members Intent**. Copia il token del bot.
3. In **OAuth2**, copia l'ID client e il segreto client. Aggiungi questo URL di reindirizzamento: `https://YOUR-DOMAIN/api/auth/callback`.
4. Invita il bot nel tuo server con gli scope `bot` e `applications.commands` e il permesso **Amministratore**, oppure i permessi indicati dai tuoi moduli.

## 2. Installa

Sul server, come utente normale con sudo:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

L'installazione chiede il dominio e i valori di Discord, scrive `.env`, compila il sito e avvia il servizio. HTTPS viene configurato per te.

## 3. Primi passi

1. Apri il tuo sito e accedi con Discord. Devi essere membro del server.
2. Apri il **Pannello di controllo**. Sono admin le persone con il permesso Amministratore o Gestisci server nel tuo server Discord, più gli ID in `ADMIN_USER_IDS`.
3. Vai in **Moduli** e attiva quello che vuoi: messaggi di benvenuto, ruoli automatici, livelli, moderazione.
4. Vai in **Sito** per nome, motto e lingua, e in **Aspetto** per colori e disposizione.
5. Scrivi il testo della tua home page in **Sito** e aggiungi pagine e novità.

## Tenerlo aggiornato

```bash
cd ~/guildop && bash scripts/update.sh
```

Salva una copia del database, scarica l'ultima versione, ricompila e riavvia. Leggi prima il [registro delle modifiche](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md) se vuoi sapere cosa cambia.

## E adesso

- [Il pannello di controllo](/docs/admin)
- [Comandi](/docs/commands)
- [Moduli](/docs/modules)
- [Impostazioni in .env](/docs/config)

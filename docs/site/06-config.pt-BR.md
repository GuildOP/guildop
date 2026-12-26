# Configurações no .env

O arquivo `.env` na pasta do GuildOP guarda as configurações. Reinicie depois de mudar: `sudo systemctl restart guildop`. O script de instalação escreve o arquivo para você.

## Obrigatório

| Nome | O que é |
| --- | --- |
| `PUBLIC_URL` | O endereço do seu site, por exemplo `https://bot.example.com` |
| `DISCORD_TOKEN` | O token do bot. Mantenha em segredo |
| `DISCORD_CLIENT_ID` | O ID do aplicativo |
| `DISCORD_CLIENT_SECRET` | O segredo do cliente OAuth2. Mantenha em segredo |
| `GUILD_ID` | O ID do seu servidor do Discord |

## Opcional

| Nome | Padrão | O que faz |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | vazio | Até mais dois servidores (por exemplo, um da equipe), separados por vírgulas. Cada um tem as próprias configurações de módulos. O site pertence ao servidor principal |
| `ADMIN_USER_IDS` | vazio | IDs de usuários do Discord que são admins mesmo sem a permissão Administrador |
| `DEFAULT_LOCALE` | `en` | O idioma do site e das mensagens que todos leem: `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id`, ou [um que você adicionar](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). Cada visitante pode trocar para si |
| `MESSAGE_CONTENT` | `0` | Coloque `1` para mostrar mensagens escritas por pessoas no site e nos registros. Antes, ative **Message Content Intent** no Developer Portal |
| `LOCAL_HOSTS` | vazio | Endereços na sua máquina ou rede que os módulos podem chamar, separados por vírgulas (um painel AMP, um servidor de jogo). Todo o resto que é privado é recusado |
| `BACKUP_KEEP` | `14` | Quantas cópias diárias do banco de dados guardar. `0` desativa |
| `HOSTED_BY` | vazio | Se você hospeda o GuildOP para outra pessoa: o seu nome e onde ficam os servidores, mostrados na política de privacidade |
| `ANNOUNCE_INSTANCE` | `1` | Coloque `0` para pular a mensagem de olá, enviada uma única vez. Veja abaixo |
| `GITHUB_WEBHOOK_SECRET` | vazio | O segredo do webhook do GitHub. Veja [GitHub no Discord](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | vazio | O canal que recebe as mudanças no código |
| `GITHUB_RELEASES_CHANNEL_ID` | vazio | O canal que recebe as novas versões |

## Avançado

| Nome | Padrão | O que faz |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | O endereço em que o app escuta. O seu servidor web encaminha o domínio para ele |
| `PORT` | `3000` | A porta em que ele escuta |
| `DATA_DIR` | `data` | Onde ficam o banco de dados SQLite e os módulos instalados. Faça cópia desta pasta |
| `NODE_ENV` | `production` | `development` ativa o login de teste local |

## Backups

O GuildOP copia o banco de dados para `data/backups/` todo dia e guarda as últimas 14 cópias (`BACKUP_KEEP`). `npm run backup` faz uma agora, e o dono do servidor do Discord pode baixar uma em **Painel, Privacidade**. As cópias ficam na mesma máquina: leve uma para outro lugar de vez em quando, junto com `data/secret.key`, que abre as chaves digitadas nas configurações dos módulos.

## A mensagem de olá

Na primeira vez que uma nova instalação fica online, ela envia uma mensagem à comunidade do GuildOP: um ID de instalação aleatório, a versão, o nome do seu servidor e o número de membros. Nada mais. Coloque `ANNOUNCE_INSTANCE=0` antes do primeiro início para pular. O código está em `server/hello.js`.

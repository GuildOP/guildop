# Comandos

Os comandos de barra são registrados por servidor, só para os módulos ativados. Digite `/` no Discord para vê-los.

## Já incluídos

| Comando | Módulo | Quem | O que faz |
| --- | --- | --- | --- |
| `/rank [user]` | Níveis | Todos | Mostra o seu nível e XP, ou os de outra pessoa |
| `/leaderboard` | Níveis | Todos | Os membros com mais XP |
| `/privacy` | Privacidade | Todos | Leia a política, baixe ou apague os seus dados |
| `/embed` | Editor de embeds | Gerenciar servidor | Abre o editor de embeds |
| **Editar no GuildOP** | Editor de embeds | Gerenciar servidor | Clique direito em uma mensagem do bot, depois Aplicativos, para editar |
| `/warn user [reason]` | Moderação | Moderar membros | Adverte um membro e registra um caso |
| `/warnings user` | Moderação | Moderar membros | Mostra o histórico de um membro |
| `/timeout user duration [reason]` | Moderação | Moderar membros | Coloca um membro de castigo: `10m`, `1h30`, `2d`, no máximo 28 dias |
| `/untimeout user` | Moderação | Moderar membros | Encerra um castigo |
| `/kick user [reason]` | Moderação | Expulsar membros | Expulsa um membro |
| `/ban user [reason] [duration] [delete_days]` | Moderação | Banir membros | Bane para sempre ou por um tempo (`7d`), e pode apagar de 0 a 7 dias de mensagens |
| `/unban user` | Moderação | Banir membros | Desbane alguém, pelo ID |
| `/purge count [user] [only]` | Moderação | Gerenciar mensagens | Apaga mensagens recentes, de uma pessoa ou de um tipo |
| `/slowmode duration [channel]` | Moderação | Gerenciar canais | Faz as pessoas esperarem entre duas mensagens |
| `/lock [channel]`, `/unlock [channel]` | Moderação | Gerenciar canais | Fecha um canal e depois deixa exatamente como era |
| `/note user text` | Moderação | Moderar membros | Nota da equipe, o membro não é avisado |
| `/nick user [name]` | Moderação | Gerenciar apelidos | Muda ou remove um apelido |
| `/case show`, `reason`, `delete` | Moderação | Moderar membros | Lê, corrige ou apaga um caso. O caso de outra pessoa exige Gerenciar servidor |
| **Advertir**, **Histórico** | Moderação | Moderar membros | Clique direito em um membro, depois Aplicativos |
| `/xp action user amount` | Níveis | Gerenciar servidor | Dá, tira ou define XP |
| `/help` | Comandos do dia a dia | Todos | O que o bot pode fazer por você |
| `/settings` | Comandos do dia a dia | Todos | O seu idioma e o texto simples |
| `/userinfo`, `/serverinfo`, `/avatar` | Comandos do dia a dia | Todos | Sobre um membro, o servidor, uma imagem |
| `/afk [reason]` | Comandos do dia a dia | Todos | Diz que você está ausente quando alguém menciona você |
| `/report user` | Comandos do dia a dia | Todos | Avisa a equipe em particular. Também: clique direito em uma mensagem, Aplicativos |
| `/say [channel]` | Comandos do dia a dia | Gerenciar servidor | Escreve como o bot |

Os comandos de moderação são limitados pelas permissões do Discord, então só quem já pode moderar os vê. Eles escrevem no canal de registro que você escolher e podem enviar uma mensagem privada ao membro.

## Dos módulos

A maioria dos módulos da loja funciona com painéis e botões que você publica pelo painel. Estes adicionam um comando:

| Comando | Módulo |
| --- | --- |
| `/ticket` | Tickets |
| `/remind`, `/reminders` | Lembretes |
| `/birthday` | Aniversários |
| `/suggest` | Sugestões |
| `/poll` | Enquetes |
| `/giveaway` | Sorteios |
| `/event` | Eventos |
| `/activity` | Relatório de atividade |
| `/quarantine`, `/release` | Anti-nuke |
| `/bastion` | Bastião |
| `/farm` | Fazenda |
| `/game` | Minijogos |
| `/invites` | Rastreador de convites |
| `/garage` | Mecânico |
| `/role` | Ações de cargos |

**Comandos personalizados** deixa você criar os seus.

## Boas-vindas e cargos automáticos

Não têm comandos. As mensagens de boas-vindas e os cargos automáticos agem quando alguém entra ou sai.

## Não está vendo um comando?

1. Confira se o módulo está ativado em **Painel, Módulos**.
2. Espere um minuto e recarregue o Discord com `Ctrl+R`.
3. Confira se o bot foi convidado com o escopo `applications.commands`.

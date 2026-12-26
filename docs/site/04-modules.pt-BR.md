# Módulos

Um módulo é uma função do bot. Você ativa ou desativa módulos em **Painel, Módulos**, e cada um tem o seu próprio formulário de configurações.

## Já incluídos

- **Registros.** Registros completos do servidor em sete canais, criados com um clique. Cada entrada do registro de auditoria do Discord vai para o canal certo, e o que ele não guarda também é publicado. Veja "Registros" abaixo.
- **Boas-vindas e despedida.** Uma mensagem em um canal quando alguém entra ou sai, em texto ou cartão, e uma mensagem privada opcional para o novo membro. As variáveis, como o nome do membro e do servidor, são explicadas no formulário.
- **Cargos automáticos.** Dê cargos aos novos membros e cargos diferentes aos novos bots.
- **Níveis.** Os membros ganham XP conversando, com mínimo e máximo por mensagem, tempo de espera, avisos de nível, cargos de recompensa e canais que não dão XP. Os níveis aparecem no perfil e no ranking.
- **Moderação.** Advertir, castigar, expulsar, banir por um tempo ou para sempre, limpar, fechar e desacelerar um canal. Histórico de casos, canal de registro e punições automáticas depois de certo número de advertências.
- **Comandos do dia a dia.** `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report` e `/say`. Cada um pode ser desativado. Escolha o canal que recebe as denúncias.
- **Privacidade.** Adiciona `/privacy`: os membros leem a política, baixam os seus dados e os apagam. Ativado por padrão. Veja [Privacidade e Lei 25](/docs/privacy).
- **Editor de embeds.** Adiciona `/embed` e uma ação do botão direito. Veja [o painel](/docs/admin).

## Registros

Abra **Painel, Módulos, Registros** e clique em **Criar categoria e canais**. O GuildOP cria uma categoria privada `📋┆LOGS` com sete canais, visíveis só para a equipe (cargos com Gerenciar servidor, Moderar membros ou Administrador) e somente leitura, e ativa o módulo. Se repetir, ele reaproveita o que já existe.

| Canal | O que vai para lá |
| --- | --- |
| `💬┆message-logs` | Mensagens apagadas e editadas com o texto, exclusões em massa, mensagens fixadas, mensagens removidas por um moderador |
| `👥┆member-logs` | Entradas e saídas, apelidos, cargos dados ou retirados, bots adicionados |
| `🔨┆mod-logs` | Banimentos, desbanimentos, expulsões, castigos, limpezas de inativos, regras e bloqueios do AutoMod |
| `🎙┆voice-logs` | Entrar, sair e trocar de canal, microfones e áudios silenciados, transmissões e câmera |
| `📁┆channel-logs` | Canais, tópicos, permissões de canal, palcos |
| `🎭┆role-logs` | Cargos criados, editados e apagados, com as mudanças |
| `⚙┆server-logs` | Configurações do servidor, convites, webhooks, emojis, figurinhas, eventos, integrações e qualquer outra entrada do registro de auditoria |

Toda entrada do registro de auditoria é publicada, nada se perde: uma ação sem canal próprio vai para `server-logs`. Cada entrada mostra quem fez, o alvo, o motivo e o que mudou. Você pode apontar qualquer tipo de registro para um canal que já tem, ignorar canais e ignorar bots.

O bot precisa da permissão **Ver o registro de auditoria**, e de **Gerenciar canais** para a criação com um clique. O texto das mensagens só existe para as enviadas com o bot ligado e com `MESSAGE_CONTENT=1` (veja [Configurações](/docs/config)).

## A loja de módulos

Abra **Painel, Loja de módulos**. O catálogo vem do repositório público [guildop-modules](https://github.com/GuildOP/guildop-modules) e tem 45 módulos:

### Segurança

| Módulo | O que faz |
| --- | --- |
| Anti-nuke | Para uma conta de admin que de repente apaga canais ou cargos, ou bane pessoas em série. |
| Anti-raid | Detecta ondas de chegadas, contas suspeitas e menções em massa. Pausa os convites, bane uma onda inteira em um clique e pode trancar o servidor. |
| Recursos de banimento | Pessoas banidas recorrem por mensagem privada ou por um painel, a equipe vota, e o banimento cai quando há votos sim suficientes ou quando o tempo acaba. |
| AutoMod | Apaga mensagens com palavras bloqueadas, convites, links, menções, maiúsculas ou emojis demais, repetições ou spam, e pode dar castigo ao membro. |
| AutoMod do Discord | Configura o AutoMod do próprio Discord: mensagens ruins são barradas antes que alguém veja, mesmo com o bot desligado. |
| Honeypot | Um canal armadilha: bots de spam e contas roubadas que escrevem nele são removidos na hora. |
| Registros | Registra mensagens, membros, cargos, canais, banimentos, voz e tópicos em um canal. |
| Backup de cargos | Salva todo dia cada cargo e quem o tem, e traz tudo de volta após um acidente ou um ataque. |
| Ações de cargos | Permite que pessoas escolhidas da equipe deem ou removam cargos específicos, sem a permissão Gerenciar cargos. |
| Verificação | Recém-chegados veem só um canal até se verificarem, com um clique, uma pequena soma ou um código. Configuração completa em um clique, idade mínima da conta, registros e remoção opcional de quem nunca se verifica. |
| Filtro de palavras | Remove mensagens com palavras proibidas. Reconhece acentos, l33t e caracteres invisíveis. |

### Comunidade

| Módulo | O que faz |
| --- | --- |
| Relatório de atividade | Conta mensagens e tempo de voz e publica um ranking por dia. Nenhum texto de mensagem é guardado. |
| Aniversários | Aniversários com painel para membros, cartão de anúncio, cargo de aniversário no dia e lista dos próximos. |
| Confissões | Mensagens anônimas com um botão de resposta anônima. Você escolhe se a equipe pode ver quem escreveu. |
| Eventos | Cria eventos de verdade no Discord, uma vez ou toda semana, anuncia e lembra as pessoas antes do início. |
| Sorteios | Sorteios iniciados no painel: cartão ao vivo, entradas extras, cargos exigidos, sorteio automático e novo sorteio. |
| Rastreador de convites | Diz quem convidou quem, classifica quem mais convida, dá cargos por número de convites e cria convites que dão cargos. |
| Alertas da Kick | Anuncia quando streamers da Kick entram ao vivo, mantém o cartão atualizado e depois o fecha. |
| Enquetes | Enquetes com /poll ou pelo painel: resultados ao vivo em um cartão, ou as enquetes do próprio Discord. Várias opções, resultados ocultos, fechamento automático. |
| Starboard | Mensagens com reações ⭐ suficientes são publicadas em um canal de starboard. |
| Sugestões | Sugestões com botão e formulário, votos ao vivo, botões de avaliação para a equipe, tópicos e canal de resultados. |
| Voz temporária | Entre em um canal e ganhe o seu. Botões para renomear, limitar, trancar. Some quando fica vazio. |
| Alertas da Twitch | Anuncia quando streamers da Twitch entram ao vivo, mantém o cartão atualizado e depois o fecha. |

### Suporte

| Módulo | O que faz |
| --- | --- |
| Formulários | Inscrições e formulários: texto, opções, menus, caixas para marcar, membros e arquivos. A equipe aceita ou recusa com um botão, e os cargos vêm junto. |
| Tickets | Tickets em canais privados ou tópicos: tipos com perguntas próprias, responsável, prioridade, respostas e transcrições no site, restauração e fechamento automático. |
| Suporte por voz | Uma sala de espera chama a equipe, que leva a pessoa a uma sala de suporte livre com um botão. |

### Ferramentas

| Módulo | O que faz |
| --- | --- |
| Palavras-gatilho | O bot responde, ou dá um cargo, quando uma mensagem tem uma palavra escolhida por você, como $rules. |
| Construtor do servidor | Cria um conjunto completo de canais a partir de um modelo ou da sua lista, exporta sua estrutura e tranca canais. |
| Canais contadores | Canais de voz cujo nome mostra um número ao vivo: membros, online, boosts, pessoas com um cargo. |
| Cargos entre servidores | Um cargo em um servidor dá um cargo em outro. Para comunidades com mais de um servidor. |
| Comandos personalizados | Crie seus próprios comandos de barra: texto ou cartão, imagem, cargos a dar ou remover, quem pode usar. |
| Novidades do GitHub | Publica os novos commits e releases de qualquer repositório público. Não precisa de chave. |
| Lembretes | Os membros criam lembretes com /remind, clique direito em uma mensagem ou um botão do painel. Uma vez, todo dia ou toda semana. |
| Botões de cargos | Painéis de cargos com botões ou menu, vários painéis, modo exclusivo e descrições. Tudo é montado no painel. |
| Tags (FAQ) | Um painel de FAQ: perguntas e respostas com imagens, como menu, botões ou seções que se abrem. |

### Jogos

| Módulo | O que faz |
| --- | --- |
| Servidores AMP | Status ao vivo dos seus servidores de jogo AMP da CubeCoders, com botões de iniciar, parar e reiniciar para os cargos escolhidos. |
| Bastião | Jogo de castelo: junte ouro, construa, monte um exército e ataque os outros membros. |
| Times de esports | Cartões de time com elenco, equipe e links, além de anúncios de partidas e resultados. |
| Fazenda | Jogo de fazenda: plante, colha, venda, compre lotes e suba no ranking. |
| Servidor de FiveM | Quadro ao vivo do seu servidor de FiveM: online ou não, jogadores, botão de entrar, alerta quando cai. |
| Jogos grátis | Anuncia os jogos grátis para sempre na Epic, Steam, GOG, Ubisoft e itch.io. |
| Minijogos | Cara ou coroa, dados, bola mágica, pedra papel tesoura, jogo da velha, quiz e um ranking. |
| Mecânico | Jogo de oficina: conserte carros enquanto está fora, receba, compre vagas e ferramentas. |
| Notas de atualização | Publica as notas de atualização dos seus jogos da Steam assim que saem. |
| Servidor de RedM | Quadro ao vivo do seu servidor de RedM: online ou não, jogadores, botão de entrar, alerta quando cai. |

Para instalar: clique em **Instalar**, reinicie quando for pedido, ative o módulo em **Módulos** e preencha o formulário. Alguns módulos precisam de mais permissões ou de um intent. Por exemplo, o AutoMod precisa de `MESSAGE_CONTENT=1`. A página da loja mostra isso antes da instalação.

## Escreva o seu

Um módulo é uma pasta com um `module.json` e um `index.js`. Ele pode adicionar comandos, reagir a eventos, tratar botões e menus, executar tarefas em segundo plano e ter as próprias configurações e tabelas. Copie um pequeno, como `tags`, do catálogo e mude. A referência completa é [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Coloque a sua pasta em `data/modules/` para testar e abra um pull request no catálogo para compartilhar.

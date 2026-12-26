# Problemas e perguntas frequentes

## O bot está offline e o log diz "disallowed intents"

Developer Portal, seu aplicativo, Bot: ative **Server Members Intent**, salve e reinicie.

## "Invalid redirect_uri" ao entrar

A URL de redirecionamento no Developer Portal deve ser exatamente `https://YOUR-DOMAIN/api/auth/callback`, sem barra no final.

## "Você precisa ser membro do nosso servidor do Discord"

Você precisa estar no servidor cujo ID é `GUILD_ID`.

## O site não carrega com HTTPS

Espere um minuto depois da instalação. Se usa o Cloudflare, confira se o registro aponta para o IP do seu servidor. Depois veja os logs do proxy.

## Um cargo mostra um cadeado no painel

O cargo está acima do cargo do bot. No Discord, Configurações do servidor, Cargos, arraste o cargo **GuildOP** para cima dele.

## Os canais do site estão vazios ou sem texto

Só aparecem canais que todos podem ler. Para mostrar mensagens de pessoas, coloque `MESSAGE_CONTENT=1` e ative **Message Content Intent** no Developer Portal.

## Falta um comando de barra

Ative o módulo em **Painel, Módulos**, espere um minuto e recarregue o Discord. Veja [Comandos](/docs/commands).

## Funciona em mais de um servidor?

Uma instalação atende um servidor principal, de propósito, e até dois servidores extras para os módulos. O site pertence ao servidor principal.

## O que ele guarda sobre os membros?

A página de privacidade do seu site lista tudo com exatidão, a partir dos módulos ativados. Os membros podem baixar ou apagar os dados com `/privacy` ou pelo perfil. Não há rastreadores, e os únicos cookies são para entrar. Veja [Privacidade e Lei 25](/docs/privacy).

## Onde relato um bug ou peço ajuda?

Abra uma [issue no GitHub](https://github.com/GuildOP/guildop/issues) ou entre no Discord pela página inicial. Quer ajudar a construir? Veja [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md).

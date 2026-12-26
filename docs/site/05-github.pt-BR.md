# GitHub no Discord

O GuildOP pode publicar no Discord a atividade do seu repositório: commits enviados a um branch, pull requests aceitos e versões publicadas. É opcional e fica desligado até você definir um segredo.

## Configure

1. Crie dois canais de texto, por exemplo `#changelog` e `#patch-notes`. Dê ao bot permissão para ver e enviar mensagens neles.
2. Copie os IDs (modo desenvolvedor do Discord, clique direito no canal, Copiar ID do canal).
3. Adicione estas linhas ao `.env` e reinicie o GuildOP:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` é opcional. Sem ele, as versões vão para o canal de mudanças.
4. No seu repositório ou organização do GitHub, abra Settings, Webhooks, Add webhook:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: o mesmo texto de `GITHUB_WEBHOOK_SECRET`
   - Events: Pushes, Pull requests, Releases

O GitHub envia um ping quando você salva. Uma marca verde significa que o segredo confere.

## O que é publicado

| Evento do GitHub | Canal | Mensagem |
| --- | --- | --- |
| Push em um branch | mudanças | Uma seção por commit: hash curto, título, corpo, autor e número de arquivos |
| Pull request aceito | mudanças | Título, descrição, linhas alteradas |
| Versão publicada | versões | Nome e notas da versão |

Rascunhos, branches apagados e pull requests fechados sem merge são ignorados. As mensagens nunca mencionam ninguém.

## Solução de problemas

- **Xis vermelho no GitHub, 401.** O segredo é diferente. Copie de novo, sem espaços e sem o prefixo `GITHUB_WEBHOOK_SECRET=`.
- **Xis vermelho, 404.** `GITHUB_WEBHOOK_SECRET` está vazio no `.env`, ou o serviço não foi reiniciado.
- **Verde, mas nada no Discord.** Confira os IDs dos canais e se o bot pode enviar mensagens neles.

# O painel

Tudo sobre o seu bot e o seu site é gerenciado no **Painel**, na barra de cima. Só os admins do seu servidor do Discord veem.

## Módulos

Cada função é um módulo que você pode ativar ou desativar e configurar com um formulário. Canais e cargos são escolhidos em listas. Um cadeado ao lado de um cargo significa que ele está acima do cargo do bot: no Discord, arraste o cargo **GuildOP** para cima dos cargos que ele deve dar.

O canal ou o cargo ainda não existe? **Criar**, ao lado de uma lista, cria no seu servidor e já escolhe para você. **Criar tudo**, no topo de um módulo, cria todos os canais e cargos que ainda faltam, mostrando a lista antes. Os canais da equipe são privados.

**Sugestões de texto**, abaixo de um campo de mensagem, traz textos prontos no idioma do seu site. Escolha um e mude o que quiser.

## Loja de módulos

Instale mais módulos do catálogo oficial com um clique. Cada um mostra os comandos, as permissões que o bot precisa e os passos de configuração antes da instalação. Depois, reinicie o bot (a loja avisa quando) e ative o módulo em **Módulos**. Veja [Módulos](/docs/modules).

## Aparência

Escolha o modo padrão (escuro, semiescuro ou claro), uma paleta ou a sua própria cor, o layout (barra superior ou lateral), os cantos arredondados, a fonte e o estilo do topo. Cada visitante ainda pode trocar o modo para si.

## Site

Nome do site, slogan, descrição, rodapé, idioma, link de convite do Discord, página da equipe e lista de membros. O **texto da página inicial** é escrito aqui em Markdown.

## Idiomas

O site e o bot falam 15 idiomas, e [adicionar outro](https://github.com/GuildOP/guildop/blob/main/docs/translate.md) exige um único arquivo. Os seus próprios textos (página inicial, páginas, notícias, mensagens dos módulos) ficam como você escreveu. Para tê-los também em outro idioma, escolha esse idioma no topo de **Site**, **Páginas** ou **Notícias** e digite a tradução. O que você deixar vazio mostra o texto original.

Cada idioma tem o seu próprio endereço (`/de/`, `/es/`…), para os buscadores encontrarem o seu site em cada um.

## Embeds

Um editor visual de mensagens ricas do Discord, com prévia ao vivo, modelos, campos, botões com link e vários embeds por mensagem. Publique em um canal, ou importe uma mensagem do bot e edite. No Discord, `/embed` ou a ação do botão direito **Editar no GuildOP** também abrem o editor.

## Canais no site

Mostre as últimas mensagens de um canal público do Discord na página inicial, na de notícias ou em uma página própria. Só aparecem canais que todos podem ler, então os privados nunca vazam. Para mostrar mensagens escritas por pessoas, ative `MESSAGE_CONTENT` (veja [Configurações](/docs/config)).

## Notícias e páginas

As notícias e as páginas próprias são escritas em Markdown, com tabelas e blocos de código. Você pode renomear a seção de notícias e a página da equipe.

## Membros e privacidade

Os membros entram com o Discord e ganham um perfil. Nele podem baixar ou apagar os próprios dados. Uma página de privacidade é criada para você; edite em **Páginas** se mudar o que coleta.

# Primeiros passos

O GuildOP é um bot do Discord com um site, feito para **um único servidor**. É grátis e de código aberto (MIT). Esta página leva você do zero a um bot funcionando.

## Do que você precisa

- Um servidor do Discord em que você seja dono ou admin.
- Um pequeno servidor Linux (Ubuntu) e um domínio, ou uma [instância hospedada](https://guildop.xyz/host) se preferir não cuidar de um.
- Uns dez minutos.

## 1. Crie o aplicativo do Discord

1. Abra o [Discord Developer Portal](https://discord.com/developers/applications) e crie um aplicativo.
2. Em **Bot**, ative **Server Members Intent**. Copie o token do bot.
3. Em **OAuth2**, copie o ID do cliente e o segredo do cliente. Adicione esta URL de redirecionamento: `https://YOUR-DOMAIN/api/auth/callback`.
4. Convide o bot para o seu servidor com os escopos `bot` e `applications.commands` e a permissão **Administrador**, ou as permissões que os seus módulos indicam.

## 2. Instale

No servidor, como usuário normal com sudo:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

A instalação pede o seu domínio e os valores do Discord, escreve o `.env`, compila o site e inicia o serviço. O HTTPS é configurado para você.

## 3. Primeiros ajustes

1. Abra o seu site e entre com o Discord. Você precisa ser membro do servidor.
2. Abra o **Painel**. São admins as pessoas com a permissão Administrador ou Gerenciar servidor no seu servidor do Discord, mais os IDs em `ADMIN_USER_IDS`.
3. Vá em **Módulos** e ative o que quiser: mensagens de boas-vindas, cargos automáticos, níveis, moderação.
4. Vá em **Site** para definir nome, slogan e idioma, e em **Aparência** para cores e layout.
5. Escreva o texto da página inicial em **Site** e adicione páginas e notícias.

## Mantendo tudo atualizado

```bash
cd ~/guildop && bash scripts/update.sh
```

Isso faz uma cópia do banco de dados, baixa a versão mais recente, recompila e reinicia. Leia antes o [registro de mudanças](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md) se quiser saber o que muda.

## E agora

- [O painel](/docs/admin)
- [Comandos](/docs/commands)
- [Módulos](/docs/modules)
- [Configurações no .env](/docs/config)

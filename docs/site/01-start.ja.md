# はじめに

GuildOP は、**1 つのサーバー**のために作られた、ウェブサイト付きの Discord ボットです。無料のオープンソース（MIT）です。このページでは、何もない状態からボットが動くまでを案内します。

## 必要なもの

- 自分がオーナーまたは管理者の Discord サーバー。
- 小さな Linux サーバー（Ubuntu）とドメイン名。サーバーを管理したくない場合は[ホスティング版](https://guildop.xyz/host)。
- 10 分ほどの時間。

## 1. Discord アプリを作成する

1. [Discord Developer Portal](https://discord.com/developers/applications) を開き、アプリを作成します。
2. **Bot** で **Server Members Intent** をオンにします。ボットのトークンをコピーします。
3. **OAuth2** でクライアント ID とクライアントシークレットをコピーします。次のリダイレクト URL を追加します: `https://YOUR-DOMAIN/api/auth/callback`。
4. スコープ `bot` と `applications.commands`、そして**管理者**権限（または使うモジュールに書かれている権限）を付けて、ボットをサーバーに招待します。

## 2. インストールする

サーバーで、sudo を使える一般ユーザーとして:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

セットアップがドメインと Discord の情報をたずね、`.env` を書き、サイトをビルドしてサービスを開始します。HTTPS も自動で設定されます。

## 3. 最初の設定

1. サイトを開き、Discord でログインします。サーバーのメンバーである必要があります。
2. **ダッシュボード**を開きます。管理者は、Discord サーバーで「管理者」または「サーバー管理」の権限を持つ人と、`ADMIN_USER_IDS` にある ID の人です。
3. **モジュール**で、使いたいものをオンにします: ウェルカムメッセージ、自動ロール、レベル、モデレーション。
4. **サイト**で名前、キャッチフレーズ、言語を、**外観**で色とレイアウトを設定します。
5. **サイト**でホームページの文章を書き、ページとニュースを追加します。

## 最新に保つ

```bash
cd ~/guildop && bash scripts/update.sh
```

データベースのバックアップ、最新版の取得、ビルド、再起動を行います。変更点を知りたい場合は、先に[変更履歴](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md)を読んでください。

## 次に読むもの

- [ダッシュボード](/docs/admin)
- [コマンド](/docs/commands)
- [モジュール](/docs/modules)
- [.env の設定](/docs/config)

# .env の設定

GuildOP のフォルダーにある `.env` ファイルに設定が入っています。変えたら再起動してください: `sudo systemctl restart guildop`。セットアップのスクリプトが自動で書いてくれます。

## 必須

| 名前 | 内容 |
| --- | --- |
| `PUBLIC_URL` | サイトのアドレス。例: `https://bot.example.com` |
| `DISCORD_TOKEN` | ボットのトークン。秘密にしてください |
| `DISCORD_CLIENT_ID` | アプリケーション ID |
| `DISCORD_CLIENT_SECRET` | OAuth2 のクライアントシークレット。秘密にしてください |
| `GUILD_ID` | Discord サーバーの ID |

## 任意

| 名前 | 初期値 | できること |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | 空 | 追加のサーバーを 2 つまで（たとえばスタッフ用サーバー）、カンマ区切りで。それぞれにモジュールの設定があります。ウェブサイトはメインサーバーのものです |
| `ADMIN_USER_IDS` | 空 | 「管理者」権限がなくても管理者になる Discord ユーザー ID |
| `DEFAULT_LOCALE` | `en` | サイトと、全員が読むメッセージの言語: `en`、`fr`、`es`、`pt-BR`、`de`、`it`、`nl`、`pl`、`tr`、`ru`、`ja`、`ko`、`zh-CN`、`vi`、`id`、または[自分で追加した言語](https://github.com/GuildOP/guildop/blob/main/docs/translate.md)。訪問者は自分用に切り替えられます |
| `MESSAGE_CONTENT` | `0` | 人が書いたメッセージをサイトとログに表示するには `1` にします。先に Developer Portal で **Message Content Intent** をオンにしてください |
| `LOCAL_HOSTS` | 空 | モジュールが呼び出してよい、自分のマシンやネットワークのアドレス。カンマ区切り（AMP パネル、ゲームサーバー）。それ以外の非公開アドレスは拒否されます |
| `BACKUP_KEEP` | `14` | データベースの毎日のコピーを何個残すか。`0` でオフになります |
| `HOSTED_BY` | 空 | ほかの人のために GuildOP をホストしている場合: あなたの名前とサーバーの場所。プライバシーポリシーに表示されます |
| `ANNOUNCE_INSTANCE` | `1` | `0` にすると、1 回だけのあいさつメッセージを送りません。下を見てください |
| `GITHUB_WEBHOOK_SECRET` | 空 | GitHub の Webhook のシークレット。[Discord で GitHub を見る](/docs/github)を参照 |
| `GITHUB_CHANGELOG_CHANNEL_ID` | 空 | コードの変更が届くチャンネル |
| `GITHUB_RELEASES_CHANNEL_ID` | 空 | 新しいバージョンが届くチャンネル |

## 詳細設定

| 名前 | 初期値 | できること |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | アプリが待ち受けるアドレス。ウェブサーバーがドメインをここに転送します |
| `PORT` | `3000` | アプリが待ち受けるポート |
| `DATA_DIR` | `data` | SQLite データベースとインストール済みモジュールの場所。このフォルダーをバックアップしてください |
| `NODE_ENV` | `production` | `development` にすると、ローカルのテスト用ログインが使えます |

## バックアップ

GuildOP は毎日データベースを `data/backups/` にコピーし、最新の 14 個を残します（`BACKUP_KEEP`）。`npm run backup` ですぐに作成でき、Discord サーバーのオーナーは**ダッシュボード、プライバシー**からダウンロードできます。コピーは同じマシンにあります。ときどき 1 つを別の場所に移し、モジュール設定に入力したキーを開く `data/secret.key` も一緒に保管してください。

## あいさつメッセージ

新しくインストールしたものが初めてオンラインになると、GuildOP コミュニティにメッセージを 1 通送ります。内容は、ランダムなインストール ID、バージョン、サーバー名、メンバー数だけです。送りたくない場合は、最初の起動の前に `ANNOUNCE_INSTANCE=0` を設定してください。コードは `server/hello.js` にあります。

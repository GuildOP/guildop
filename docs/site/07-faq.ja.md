# トラブル対処とよくある質問

## ボットがオフラインで、ログに "disallowed intents" と出る

Developer Portal、あなたのアプリ、Bot で **Server Members Intent** をオンにし、保存して再起動してください。

## ログイン時に "Invalid redirect_uri" と出る

Developer Portal のリダイレクト URL は、`https://YOUR-DOMAIN/api/auth/callback` と完全に同じにしてください。最後にスラッシュは付けません。

## 「私たちの Discord サーバーのメンバーである必要があります」

ID が `GUILD_ID` のサーバーに参加している必要があります。

## サイトが HTTPS で開かない

セットアップのあと 1 分待ってください。Cloudflare を使っている場合は、レコードがサーバーの IP を指しているか確認します。それからプロキシのログを見てください。

## ダッシュボードでロールに鍵マークが付く

そのロールがボット自身のロールより上にあります。Discord のサーバー設定、ロールで、**GuildOP** ロールをその上にドラッグしてください。

## サイトのチャンネルが空、または文章が出ない

表示されるのは全員が読めるチャンネルだけです。人のメッセージを表示するには、`MESSAGE_CONTENT=1` を設定し、Developer Portal で **Message Content Intent** をオンにします。

## スラッシュコマンドが見つからない

**ダッシュボード、モジュール**でそのモジュールをオンにし、1 分待って Discord を再読み込みしてください。[コマンド](/docs/commands)を見てください。

## 複数のサーバーで使えますか？

1 つのインストールは、あえて 1 つのメインサーバーのためのものです。モジュール用にあと 2 つまで追加できます。ウェブサイトはメインサーバーのものです。

## メンバーについて何を保存しますか？

サイトのプライバシーページに、オンにしたモジュールに応じて正確に書かれています。メンバーは `/privacy` かプロフィールから、自分のデータをダウンロードまたは消去できます。トラッカーはなく、Cookie はログイン用だけです。[プライバシーと法律 25](/docs/privacy) を見てください。

## バグの報告や質問はどこでできますか？

[GitHub で issue](https://github.com/GuildOP/guildop/issues) を作るか、ホームページから Discord に参加してください。開発を手伝いたいですか？[CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md) を見てください。

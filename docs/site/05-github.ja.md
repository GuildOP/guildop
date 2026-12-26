# Discord で GitHub を見る

GuildOP は、リポジトリの動きを Discord に投稿できます: ブランチへのコミット、マージされたプルリクエスト、公開されたリリース。使うかどうかは自由で、シークレットを設定するまではオフです。

## 設定する

1. テキストチャンネルを 2 つ作ります。たとえば `#changelog` と `#patch-notes`。ボットがそこを見て、メッセージを送れるようにします。
2. それぞれの ID をコピーします（Discord の開発者モードで、チャンネルを右クリックし、「チャンネル ID をコピー」）。
3. 次の行を `.env` に追加し、GuildOP を再起動します:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` は省略できます。ない場合、リリースは変更履歴のチャンネルに入ります。
4. GitHub のリポジトリまたは組織で、Settings、Webhooks、Add webhook を開きます:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: `GITHUB_WEBHOOK_SECRET` と同じ文字列
   - Events: Pushes, Pull requests, Releases

保存すると GitHub が ping を送ります。緑のチェックが付けば、シークレットは合っています。

## 投稿される内容

| GitHub のイベント | チャンネル | メッセージ |
| --- | --- | --- |
| ブランチへのプッシュ | 変更履歴 | コミットごとに 1 項目: 短いハッシュ、タイトル、本文、作者、ファイル数 |
| プルリクエストのマージ | 変更履歴 | タイトル、説明、変更された行数 |
| リリースの公開 | リリース | リリースの名前と説明 |

下書き、削除されたブランチ、マージせずに閉じたプルリクエストは無視されます。メッセージが誰かに通知を送ることはありません。

## 困ったとき

- **GitHub で赤い × 印、401**。シークレットが違います。空白と `GITHUB_WEBHOOK_SECRET=` の部分を入れずに、もう一度コピーしてください。
- **赤い × 印、404**。`.env` の `GITHUB_WEBHOOK_SECRET` が空か、サービスが再起動されていません。
- **緑なのに Discord に何も出ない**。チャンネル ID と、ボットがそのチャンネルに送信できるかを確認してください。

# 在 Discord 里看 GitHub

GuildOP 可以把你仓库的动态发到 Discord：推送到分支的提交、合并的拉取请求和发布的版本。这是可选功能，设置密钥之前一直关闭。

## 设置方法

1. 创建两个文字频道，比如 `#changelog` 和 `#patch-notes`。允许机器人在那里查看和发送消息。
2. 复制它们的 ID（打开 Discord 开发者模式，右键点击频道，复制频道 ID）。
3. 把这些行加到 `.env`，然后重启 GuildOP：

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` 可以不填。不填时，发布的版本会进入更新日志频道。
4. 在你的 GitHub 仓库或组织里，打开 Settings、Webhooks、Add webhook：
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret：与 `GITHUB_WEBHOOK_SECRET` 相同的文字
   - Events: Pushes, Pull requests, Releases

保存时 GitHub 会发送一个 ping。出现绿色对勾就表示密钥正确。

## 会发布什么

| GitHub 事件 | 频道 | 消息 |
| --- | --- | --- |
| 推送到分支 | 更新日志 | 每个提交一段：短哈希、标题、正文、作者和文件数 |
| 拉取请求已合并 | 更新日志 | 标题、说明、改动的行数 |
| 版本已发布 | 版本发布 | 版本名称和说明 |

草稿、被删除的分支以及未合并就关闭的拉取请求会被忽略。这些消息绝不会提醒任何人。

## 疑难解答

- **GitHub 上显示红叉，401。** 密钥不一致。请重新复制，不要带空格，也不要带 `GITHUB_WEBHOOK_SECRET=` 前缀。
- **红叉，404。** `.env` 里的 `GITHUB_WEBHOOK_SECRET` 是空的，或者服务没有重启。
- **是绿色，但 Discord 里什么都没有。** 检查频道 ID，以及机器人能否在这些频道发送消息。

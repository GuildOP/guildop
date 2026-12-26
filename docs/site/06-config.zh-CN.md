# .env 设置

GuildOP 文件夹里的 `.env` 文件保存着设置。修改后请重启：`sudo systemctl restart guildop`。安装脚本会替你写好它。

## 必填

| 名称 | 说明 |
| --- | --- |
| `PUBLIC_URL` | 你网站的网址，例如 `https://bot.example.com` |
| `DISCORD_TOKEN` | 机器人令牌，请保密 |
| `DISCORD_CLIENT_ID` | 应用 ID |
| `DISCORD_CLIENT_SECRET` | OAuth2 客户端密钥，请保密 |
| `GUILD_ID` | 你的 Discord 服务器 ID |

## 可选

| 名称 | 默认值 | 作用 |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | 空 | 最多再加两个服务器（比如管理团队服务器），用逗号分隔。每个服务器都有自己的模块设置。网站属于主服务器 |
| `ADMIN_USER_IDS` | 空 | 即使没有“管理员”权限也算管理员的 Discord 用户 ID |
| `DEFAULT_LOCALE` | `en` | 网站以及所有人都会看到的消息所用的语言：`en`、`fr`、`es`、`pt-BR`、`de`、`it`、`nl`、`pl`、`tr`、`ru`、`ja`、`ko`、`zh-CN`、`vi`、`id`，或[你自己添加的语言](https://github.com/GuildOP/guildop/blob/main/docs/translate.md)。访客可以为自己切换 |
| `MESSAGE_CONTENT` | `0` | 设为 `1` 即可在网站和日志里显示人们写的消息。请先在 Developer Portal 打开 **Message Content Intent** |
| `LOCAL_HOSTS` | 空 | 允许模块访问的本机或内网地址，用逗号分隔（AMP 面板、游戏服务器）。其他私有地址一律拒绝 |
| `BACKUP_KEEP` | `14` | 保留多少份每日数据库副本。`0` 表示关闭 |
| `HOSTED_BY` | 空 | 如果你为别人托管 GuildOP：你的名字和服务器所在地，会显示在隐私政策里 |
| `ANNOUNCE_INSTANCE` | `1` | 设为 `0` 可跳过只发一次的问候消息。见下文 |
| `GITHUB_WEBHOOK_SECRET` | 空 | GitHub Webhook 的密钥。参见[在 Discord 里看 GitHub](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | 空 | 接收代码改动的频道 |
| `GITHUB_RELEASES_CHANNEL_ID` | 空 | 接收新版本的频道 |

## 高级

| 名称 | 默认值 | 作用 |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | 应用监听的地址。你的网页服务器会把域名转发到这里 |
| `PORT` | `3000` | 应用监听的端口 |
| `DATA_DIR` | `data` | SQLite 数据库和已安装模块的位置。请备份这个文件夹 |
| `NODE_ENV` | `production` | 设为 `development` 会打开本地测试登录 |

## 备份

GuildOP 每天把数据库复制到 `data/backups/`，并保留最近 14 份（`BACKUP_KEEP`）。`npm run backup` 可以立即做一份，Discord 服务器的所有者也能在**控制面板、隐私**里下载。副本和数据库在同一台机器上：请不时拿一份存到别处，并带上 `data/secret.key`，它能解开你在模块设置里输入的密钥。

## 问候消息

新安装的机器人第一次上线时，会向 GuildOP 社区发送一条消息：随机的安装 ID、版本、你的服务器名称和成员数量，仅此而已。想跳过，请在第一次启动前设置 `ANNOUNCE_INSTANCE=0`。代码在 `server/hello.js`。

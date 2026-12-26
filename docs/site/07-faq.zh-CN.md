# 疑难解答与常见问题

## 机器人离线，日志里写着 "disallowed intents"

打开 Developer Portal、你的应用、Bot：打开 **Server Members Intent**，保存，然后重启。

## 登录时出现 "Invalid redirect_uri"

Developer Portal 里的重定向 URL 必须与 `https://YOUR-DOMAIN/api/auth/callback` 完全一致，末尾不能有斜杠。

## “你必须是我们 Discord 服务器的成员”

你必须在 ID 为 `GUILD_ID` 的那个服务器里。

## 网站无法通过 HTTPS 打开

安装后等一分钟。如果你用 Cloudflare，请检查记录是否指向你服务器的 IP。然后查看代理的日志。

## 控制面板里某个身份组带着锁

这个身份组排在机器人自己的身份组之上。在 Discord 的服务器设置、身份组里，把 **GuildOP** 身份组拖到它上方。

## 网站上的频道是空的，或没有文字

只会显示所有人都能阅读的频道。要显示人们的消息，请设置 `MESSAGE_CONTENT=1`，并在 Developer Portal 打开 **Message Content Intent**。

## 少了一个斜杠命令

在**控制面板、模块**里打开对应的模块，等一分钟，再重新加载 Discord。参见[命令](/docs/commands)。

## 能用在多个服务器上吗？

一次安装特意只服务一个主服务器，另外最多可为模块再加两个服务器。网站属于主服务器。

## 它会保存成员的哪些信息？

你网站的隐私页面会根据已打开的模块准确列出。成员可以用 `/privacy` 或在个人资料里下载或清除自己的数据。没有跟踪器，唯一的 Cookie 用于登录。参见[隐私与第 25 号法案](/docs/privacy)。

## 在哪里报告错误或寻求帮助？

在 [GitHub 上提交 issue](https://github.com/GuildOP/guildop/issues)，或从首页加入 Discord。想帮忙开发？请看 [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md)。

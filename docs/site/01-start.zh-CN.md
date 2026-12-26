# 快速开始

GuildOP 是一个带网站的 Discord 机器人，专为**一个服务器**打造。它免费且开源（MIT）。本页带你从零开始，直到机器人运行起来。

## 你需要准备

- 一个你是所有者或管理员的 Discord 服务器。
- 一台小型 Linux 服务器（Ubuntu）和一个域名；如果不想自己维护，也可以用[托管版](https://guildop.xyz/host)。
- 大约十分钟。

## 1. 创建 Discord 应用

1. 打开 [Discord Developer Portal](https://discord.com/developers/applications)，创建一个应用。
2. 在 **Bot** 中打开 **Server Members Intent**，然后复制机器人令牌。
3. 在 **OAuth2** 中复制客户端 ID 和客户端密钥。添加这个重定向 URL：`https://YOUR-DOMAIN/api/auth/callback`。
4. 用作用域 `bot` 和 `applications.commands` 以及**管理员**权限（或你的模块列出的权限）把机器人邀请到你的服务器。

## 2. 安装

在服务器上，用一个有 sudo 权限的普通用户运行：

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

安装程序会询问你的域名和 Discord 信息，写好 `.env`，构建网站并启动服务。HTTPS 会自动配置好。

## 3. 第一步设置

1. 打开你的网站，用 Discord 登录。你必须是该服务器的成员。
2. 打开**控制面板**。管理员是在你的 Discord 服务器上拥有“管理员”或“管理服务器”权限的人，以及 `ADMIN_USER_IDS` 里的所有 ID。
3. 进入**模块**，打开你想要的功能：欢迎消息、自动身份组、等级、管理。
4. 在**网站**里设置名称、标语和语言，在**外观**里设置颜色和布局。
5. 在**网站**里写首页文字，再添加页面和新闻。

## 保持更新

```bash
cd ~/guildop && bash scripts/update.sh
```

这条命令会备份数据库、下载最新版本、构建并重启。如果想知道有什么变化，请先看[更新日志](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md)。

## 接下来看什么

- [控制面板](/docs/admin)
- [命令](/docs/commands)
- [模块](/docs/modules)
- [.env 设置](/docs/config)

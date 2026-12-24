# Commands

Slash commands are registered per server, only for the modules that are turned on. Type `/` in Discord to see them.

## Built in

| Command | Module | Who | What it does |
| --- | --- | --- | --- |
| `/rank [user]` | Levels | Everyone | Shows your level and XP, or someone else's |
| `/leaderboard` | Levels | Everyone | Top members by XP |
| `/privacy` | Privacy | Everyone | Read the policy, download or erase your own data |
| `/embed` | Embed editor | Manage Server | Opens the embed editor |
| **Edit in GuildOP** | Embed editor | Manage Server | Right-click a bot message, then Apps, to edit it |
| `/warn user [reason]` | Moderation | Moderate Members | Warns a member and keeps a case |
| `/warnings user` | Moderation | Moderate Members | Shows a member's history |
| `/timeout user minutes [reason]` | Moderation | Moderate Members | Times a member out, up to 40320 minutes |
| `/kick user [reason]` | Moderation | Moderate Members | Kicks a member |
| `/ban user [reason] [delete_days]` | Moderation | Moderate Members | Bans a member and can delete 0 to 7 days of messages |

Moderation commands are limited by Discord permissions, so only people who can already moderate see them. They write to the moderation log channel you choose, and can send the member a private message.

## From modules

Most modules from the store work with panels and buttons that you post from the admin. These add a command:

| Command | Module |
| --- | --- |
| `/activity` | Activity report |
| `/quarantine`, `/release` | Anti-nuke |
| `/bastion` | Bastion |
| `/farm` | Farm |
| `/game` | Mini-games |
| `/invites` | Invite tracker |
| `/garage` | Mechanic |
| `/role` | Role actions |

**Custom commands** lets you create your own.

## Welcome and auto roles

These have no commands. Welcome messages and auto roles act when someone joins or leaves.

## Not seeing a command?

1. Check the module is turned on in **Admin, Modules**.
2. Give Discord a minute, then reload with `Ctrl+R`.
3. Check the bot was invited with the `applications.commands` scope.

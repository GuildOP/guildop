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
| `/timeout user duration [reason]` | Moderation | Moderate Members | Times a member out: `10m`, `1h30`, `2d`, 28 days at most |
| `/untimeout user` | Moderation | Moderate Members | Ends a timeout |
| `/kick user [reason]` | Moderation | Kick Members | Kicks a member |
| `/ban user [reason] [duration] [delete_days]` | Moderation | Ban Members | Bans for good, or for a while (`7d`), and can delete 0 to 7 days of messages |
| `/unban user` | Moderation | Ban Members | Unbans someone, by their ID |
| `/purge count [user] [only]` | Moderation | Manage Messages | Deletes recent messages, of one person or one kind |
| `/slowmode duration [channel]` | Moderation | Manage Channels | Makes people wait between two messages |
| `/lock [channel]`, `/unlock [channel]` | Moderation | Manage Channels | Closes a channel, then puts it back exactly as it was |
| `/note user text` | Moderation | Moderate Members | Staff note, the member is not told |
| `/nick user [name]` | Moderation | Manage Nicknames | Changes or removes a nickname |
| `/case show`, `reason`, `delete` | Moderation | Moderate Members | Reads, corrects or deletes a case. Someone else's case needs Manage Server |
| **Warn**, **History** | Moderation | Moderate Members | Right-click a member, then Apps |
| `/xp action user amount` | Levels | Manage Server | Gives, removes or sets XP |
| `/help` | Everyday commands | Everyone | What the bot can do for you |
| `/settings` | Everyday commands | Everyone | Your language and simple text |
| `/userinfo`, `/serverinfo`, `/avatar` | Everyday commands | Everyone | About a member, the server, a picture |
| `/afk [reason]` | Everyday commands | Everyone | Says you are away when someone mentions you |
| `/report user` | Everyday commands | Everyone | Tells the staff in private. Also: right-click a message, Apps |
| `/say [channel]` | Everyday commands | Manage Server | Writes as the bot |

Moderation commands are limited by Discord permissions, so only people who can already moderate see them. They write to the moderation log channel you choose, and can send the member a private message.

## From modules

Most modules from the store work with panels and buttons that you post from the dashboard. These add a command:

| Command | Module |
| --- | --- |
| `/ticket` | Tickets |
| `/remind`, `/reminders` | Reminders |
| `/birthday` | Birthdays |
| `/suggest` | Suggestions |
| `/poll` | Polls |
| `/giveaway` | Giveaways |
| `/event` | Events |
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

1. Check the module is turned on in **Dashboard, Modules**.
2. Give Discord a minute, then reload with `Ctrl+R`.
3. Check the bot was invited with the `applications.commands` scope.

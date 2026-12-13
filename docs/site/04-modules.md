# Modules

A module is one feature of the bot. You turn modules on or off in **Admin, Modules**, and each one has its own settings form.

## Built in

- **Logging.** Full server logs in seven channels, built with one click. Every entry of Discord's audit log is posted in the right channel, and what the audit log does not record is posted too. See "Logging" below.
- **Welcome and goodbye.** A message in a channel when someone joins or leaves, as plain text or a card, plus an optional private message to the new member. Placeholders such as the member name and the server name are explained in the form.
- **Auto roles.** Give roles to new members and different roles to new bots.
- **Levels.** Members earn XP by chatting, with minimum and maximum XP per message, a cooldown, level-up announcements, role rewards and channels that give no XP. Levels show on the member profile and the leaderboard.
- **Moderation.** Warn, timeout, kick and ban with a case history and a log channel.
- **Embed editor.** Adds `/embed` and a right-click action. See [the admin panel](/docs/admin).

## Logging

Open **Admin, Modules, Logging** and press **Create category and channels**. GuildOP builds a private `📋┆LOGS` category with seven channels, visible only to staff (roles with Manage Server, Moderate Members or Administrator) and read-only for them, and turns the module on. Running it again reuses what exists.

| Channel | What goes there |
| --- | --- |
| `💬┆message-logs` | Deleted and edited messages with their text, bulk deletes, pins, messages removed by a moderator |
| `👥┆member-logs` | Joins and leaves, nicknames, roles given or removed, bots added |
| `🔨┆mod-logs` | Bans, unbans, kicks, timeouts, prunes, AutoMod rules and blocks |
| `🎙┆voice-logs` | Joining, leaving and moving, mutes, deafens, streams and camera |
| `📁┆channel-logs` | Channels, threads, permission overwrites, stages |
| `🎭┆role-logs` | Roles created, edited and deleted, with the changes |
| `⚙┆server-logs` | Server settings, invites, webhooks, emojis, stickers, events, integrations, and any other audit log entry |

Every audit log entry is posted, so nothing is dropped: an action that has no dedicated channel goes to `server-logs`. Each entry shows who did it, the target, the reason and what changed. You can point any log type to a channel you already have, ignore some channels, and ignore bots.

The bot needs the **View Audit Log** permission, and **Manage Channels** for the one-click setup. Message text is only available for messages sent while the bot was running, and with `MESSAGE_CONTENT=1` (see [Settings](/docs/config)).

## The module store

Open **Admin, Module store**. The catalog comes from the public repository [guildop-modules](https://github.com/GuildOP/guildop-modules) and currently has twelve modules:

| Module | What it does |
| --- | --- |
| Suggestions | Members suggest, everyone votes with buttons, staff approve or deny |
| Polls | Quick polls with buttons |
| Tickets | Private support channels with a close button |
| Giveaways | Timed prizes with a fair draw |
| Starboard | Popular messages are pinned to a showcase channel |
| Birthdays | Announcements and an optional role for the day |
| Reminders | `/remind` in a channel or by direct message |
| Role buttons | Members pick roles from a message |
| Logs | Edits, deletions, joins and leaves in a log channel |
| Automod | Blocked words, invites, links and mention spam |
| Verification | A button that gives new members their role |
| Tags | Saved answers for common questions |

To install: press **Install**, restart when asked, then turn the module on in **Modules** and fill its form. Some modules need extra bot permissions or an intent. For example Automod needs `MESSAGE_CONTENT=1`. The store page lists these before you install.

## Writing your own

A module is a folder with a `module.json` and an `index.js`. It can add commands, react to events, handle buttons and menus, run background jobs and keep its own settings and database tables. Copy a small one such as `tags` from the catalog and change it. The full reference is [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Put your folder in `data/modules/` to try it, and open a pull request on the catalog to share it.

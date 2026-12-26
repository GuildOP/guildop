# Modules

A module is one feature of the bot. You turn modules on or off in **Dashboard, Modules**, and each one has its own settings form.

## Built in

- **Logging.** Full server logs in seven channels, built with one click. Every entry of Discord's audit log is posted in the right channel, and what the audit log does not record is posted too. See "Logging" below.
- **Welcome and goodbye.** A message in a channel when someone joins or leaves, as plain text or a card, plus an optional private message to the new member. Placeholders such as the member name and the server name are explained in the form.
- **Auto roles.** Give roles to new members and different roles to new bots.
- **Levels.** Members earn XP by chatting, with minimum and maximum XP per message, a cooldown, level-up announcements, role rewards and channels that give no XP. Levels show on the member profile and the leaderboard.
- **Moderation.** Warn, timeout, kick, ban for a while or for good, clean, lock and slow down a channel. Case history, log channel and automatic sanctions after a number of warnings.
- **Everyday commands.** `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report` and `/say`. Each one can be turned off. Pick the channel that receives the reports.
- **Privacy.** Adds `/privacy`: members read the policy, download their data and erase it. On by default. See [Privacy and Law 25](/docs/privacy).
- **Embed editor.** Adds `/embed` and a right-click action. See [the dashboard](/docs/admin).

## Logging

Open **Dashboard, Modules, Logging** and press **Create category and channels**. GuildOP builds a private `📋┆LOGS` category with seven channels, visible only to staff (roles with Manage Server, Moderate Members or Administrator) and read-only for them, and turns the module on. Running it again reuses what exists.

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

Open **Dashboard, Module store**. The catalog comes from the public repository [guildop-modules](https://github.com/GuildOP/guildop-modules) and has 45 modules:

### Safety

| Module | What it does |
| --- | --- |
| Anti-nuke | Stops an admin account that suddenly deletes channels or roles, or bans people in series. |
| Anti-raid | Detects waves of arrivals, suspicious accounts and mass mentions. Pauses invites, bans a whole wave in one press and can lock the server. |
| Ban appeals | Banned people appeal from a private message or a panel, the staff votes, and the ban is lifted when enough say yes or when the time is up. |
| AutoMod | Deletes messages with blocked words, invites, links, too many mentions, capitals or emojis, repeats or spam, and can time the member out. |
| Discord AutoMod | Sets up Discord's own AutoMod: bad messages are stopped before anyone sees them, even when the bot is off. |
| Honeypot | A trap channel: spam bots and stolen accounts that write in it are removed at once. |
| Logs | Logs messages, members, roles, channels, bans, voice and threads in one channel. |
| Role backup | Saves every role and who has it, each day, and brings them back after an accident or an attack. |
| Role actions | Lets chosen staff give or remove precise roles, without the Manage Roles permission. |
| Verification | Newcomers see one channel until they verify, with one click, a small sum or a code. Full setup in one press, account age rule, logs and optional removal of members who never verify. |
| Word filter | Removes messages with forbidden words. Sees through accents, l33t and invisible characters. |

### Community

| Module | What it does |
| --- | --- |
| Activity report | Counts messages and voice time, then posts a daily ranking. No message text is kept. |
| Birthdays | Birthdays with a member panel, announcement card, birthday role for the day and a list of the next ones. |
| Confessions | Anonymous messages with an anonymous reply button. You choose whether the staff can see who wrote. |
| Events | Creates real Discord events, once or every week, announces them and reminds people before they start. |
| Giveaways | Giveaways started from the panel: live card, bonus entries, role requirements, auto draw and reroll. |
| Invite tracker | Says who invited whom, ranks the recruiters, gives roles for a number of invites, and makes invites that give roles. |
| Kick alerts | Announces when Kick streamers go live, keeps the card fresh, then closes it. |
| Polls | Polls with /poll or from the panel: live results on a card, or Discord's own polls. Multiple choices, hidden results, automatic closing. |
| Starboard | Messages that get enough ⭐ reactions are posted to a starboard channel. |
| Suggestions | Suggestions with a form button, live votes, staff review buttons, threads and result channel. |
| Temporary voice | Join a channel, get your own. Buttons to rename, limit, lock. It disappears when empty. |
| Twitch alerts | Announces when Twitch streamers go live, keeps the card fresh, then closes it. |

### Support

| Module | What it does |
| --- | --- |
| Forms | Applications and forms: text, choices, menus, boxes to check, members and files. The staff accepts or denies with a button, roles follow. |
| Tickets | Tickets in private channels or threads: types with their own questions, claim, priority, answers and transcripts on the site, restoring and automatic closing. |
| Voice support | A waiting room calls the staff, who take the person into a free support room with one button. |

### Tools

| Module | What it does |
| --- | --- |
| Word triggers | The bot answers, or gives a role, when a message holds a word you chose, like $rules. |
| Server builder | Builds a full set of channels from a template or from your own list, exports your layout, locks channels. |
| Counter channels | Voice channels whose name shows a live number: members, online, boosts, people with a role. |
| Cross-server roles | A role on one server gives a role on another. For communities with more than one server. |
| Custom commands | Create your own slash commands: text or card, picture, roles to give or remove, who may use it. |
| GitHub feed | Posts the new commits and releases of any public repository. No key needed. |
| Reminders | Members set reminders with /remind, a right-click on a message, or a panel button. Once, every day or every week. |
| Role buttons | Role panels with buttons or a dropdown, several panels, exclusive mode and descriptions. Built entirely in the panel. |
| Tags (FAQ) | A FAQ panel: questions and answers with images, as a dropdown, buttons or sections that fold open. |

### Games

| Module | What it does |
| --- | --- |
| AMP servers | Live status of your CubeCoders AMP game servers, with start, stop and restart buttons for chosen roles. |
| Bastion | Castle game: collect gold, build, raise an army and raid the other members. |
| Esport teams | Team cards with roster, staff and links, plus match and result announcements. |
| Farm | Farming game: plant, harvest, sell, buy plots and climb the ranking. |
| FiveM server | Live board of your FiveM server: online or not, players, join button, alert when it falls. |
| Free games | Announces the games that are free to keep on Epic, Steam, GOG, Ubisoft and itch.io. |
| Mini-games | Coin flip, dice, magic ball, rock paper scissors, tic-tac-toe, trivia and a ranking. |
| Mechanic | Garage game: repair cars while you are away, get paid, buy bays and tools. |
| Patch notes | Posts the patch notes of your Steam games as soon as they are out. |
| RedM server | Live board of your RedM server: online or not, players, join button, alert when it falls. |

To install: press **Install**, restart when asked, then turn the module on in **Modules** and fill its form. Some modules need extra bot permissions or an intent. For example Automod needs `MESSAGE_CONTENT=1`. The store page lists these before you install.

## Writing your own

A module is a folder with a `module.json` and an `index.js`. It can add commands, react to events, handle buttons and menus, run background jobs and keep its own settings and database tables. Copy a small one such as `tags` from the catalog and change it. The full reference is [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Put your folder in `data/modules/` to try it, and open a pull request on the catalog to share it.

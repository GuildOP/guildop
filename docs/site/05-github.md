# GitHub in Discord

GuildOP can post your repository activity in Discord: commits pushed to a branch, merged pull requests, and published releases. It is optional and stays off until you set a secret.

## Set it up

1. Create two text channels, for example `#changelog` and `#patch-notes`. Give the bot permission to view and send messages there.
2. Copy their IDs (Discord developer mode, right-click the channel, Copy Channel ID).
3. Add these lines to `.env`, then restart GuildOP:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` is optional. Without it, releases go to the changelog channel.
4. In your GitHub repository or organization, open Settings, Webhooks, Add webhook:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: the same string as `GITHUB_WEBHOOK_SECRET`
   - Events: Pushes, Pull requests, Releases

GitHub sends a ping when you save. A green check means the secret matches.

## What gets posted

| GitHub event | Channel | Message |
| --- | --- | --- |
| Push to a branch | changelog | One section per commit: short hash, title, body, author and file counts |
| Pull request merged | changelog | Title, description, lines changed |
| Release published | releases | Release name and notes |

Drafts, deleted branches and closed pull requests that were not merged are ignored. Messages never ping anyone.

## Troubleshooting

- **Red cross in GitHub, 401.** The secret differs. Copy it again with no spaces and no `GITHUB_WEBHOOK_SECRET=` prefix.
- **Red cross, 404.** `GITHUB_WEBHOOK_SECRET` is empty in `.env`, or the service was not restarted.
- **Green but nothing in Discord.** Check the channel IDs and that the bot can send messages in those channels.

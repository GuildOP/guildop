# Security

Found a vulnerability? Please **do not open a public issue**. Use GitHub's private reporting:
https://github.com/GuildOP/guildop/security/advisories/new

Tell us what you found, how to reproduce it, and which version you run. We answer within a few days.

## What GuildOP protects
- Sign-in uses Discord OAuth2. Sessions are random tokens stored hashed, in an HttpOnly cookie.
- Only members of your server can sign in; admin rights come from Discord permissions.
- Writes are checked against the site origin, validated with schemas, and rate limited.
- Channel feeds only read channels that everyone can see.

Your `.env` holds the bot token and client secret. Keep it private (`setup.sh` makes it readable only by you).

# Security

Found a vulnerability? Please **do not open a public issue**. Use GitHub's private reporting:
https://github.com/GuildOP/guildop/security/advisories/new

Tell us what you found, how to reproduce it, and which version you run. We answer within a few days.

## What GuildOP protects
- Sign-in uses Discord OAuth2. Sessions are random tokens stored hashed, in an HttpOnly, Secure, `__Host-` cookie.
- Only members of your server can sign in; admin rights come from Discord permissions.
- Writes are checked against the site origin, validated with schemas, and rate limited.
- Channel feeds only read channels that everyone can see.
- Someone with Manage Server cannot use the panel to get a role above their own.
- API keys and passwords typed in module settings are encrypted (AES-256-GCM) with `data/secret.key`, and never sent back to the browser. Back that file up with the database.
- Modules call the internet through one function that refuses private addresses, redirects, slow answers and large answers.
- `npm test` checks all of the above.

## What it does not protect
- A module is code that runs with the rights of the bot. Install only modules you trust: the store lists the official ones.
- Whoever controls the machine, the `.env` file or a Discord account with Administrator controls the bot. Turn on two-factor sign-in.
- No software is unhackable. Keep GuildOP and the system up to date, and keep backups.

Your `.env` holds the bot token and client secret. Keep it private (`setup.sh` makes it readable only by you).

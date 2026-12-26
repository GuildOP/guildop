import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { config } from './config.js';

mkdirSync(config.dataDir, { recursive: true });
export const db = new DatabaseSync(join(config.dataDir, 'guildop.sqlite'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');

// Statements are compiled once and reused: this is the hot path of every message and request.
const statements = new Map();
const prepare = (sql) => {
  let s = statements.get(sql);
  if (!s) {
    if (statements.size >= 500) statements.delete(statements.keys().next().value);
    statements.set(sql, (s = db.prepare(sql)));
  }
  return s;
};
// Runs schema changes. Compiled statements may describe the old shape of a table, so they are dropped.
export const execSchema = (sql) => { statements.clear(); db.exec(sql); };

export const run = (sql, ...p) => prepare(sql).run(...p);
export const get = (sql, ...p) => prepare(sql).get(...p);
export const all = (sql, ...p) => prepare(sql).all(...p);
export const tx = (fn) => {
  db.exec('BEGIN');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
};

// Each entry runs once, in order. Never edit an old entry: add a new one.
const migrations = [
  `
  CREATE TABLE users (
    id TEXT PRIMARY KEY, username TEXT NOT NULL, avatar TEXT,
    created_at INTEGER NOT NULL, last_login INTEGER NOT NULL
  );
  CREATE TABLE sessions (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL
  );
  CREATE INDEX sessions_user ON sessions(user_id);
  CREATE TABLE profiles (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    bio TEXT NOT NULL DEFAULT '', accent TEXT, links TEXT NOT NULL DEFAULT '[]',
    show_stats INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL
  );
  CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE module_config (
    guild_id TEXT NOT NULL, module TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 0,
    config TEXT NOT NULL DEFAULT '{}', PRIMARY KEY (guild_id, module)
  );
  CREATE TABLE pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
    body TEXT NOT NULL DEFAULT '', published INTEGER NOT NULL DEFAULT 0,
    in_nav INTEGER NOT NULL DEFAULT 0, position INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL
  );
  CREATE TABLE posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
    excerpt TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', cover TEXT,
    author_id TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 0,
    published_at INTEGER, updated_at INTEGER NOT NULL
  );
  CREATE TABLE forum_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0, staff_only INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE forum_threads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL REFERENCES forum_categories(id) ON DELETE CASCADE,
    author_id TEXT NOT NULL, title TEXT NOT NULL, pinned INTEGER NOT NULL DEFAULT 0,
    locked INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, last_post_at INTEGER NOT NULL
  );
  CREATE INDEX threads_cat ON forum_threads(category_id, pinned DESC, last_post_at DESC);
  CREATE TABLE forum_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    thread_id INTEGER NOT NULL REFERENCES forum_threads(id) ON DELETE CASCADE,
    author_id TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL, edited_at INTEGER
  );
  CREATE INDEX posts_thread ON forum_posts(thread_id, id);
  CREATE TABLE levels (
    guild_id TEXT NOT NULL, user_id TEXT NOT NULL, xp INTEGER NOT NULL DEFAULT 0,
    level INTEGER NOT NULL DEFAULT 0, messages INTEGER NOT NULL DEFAULT 0,
    last_xp_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (guild_id, user_id)
  );
  CREATE INDEX levels_rank ON levels(guild_id, xp DESC);
  CREATE TABLE mod_actions (
    id INTEGER PRIMARY KEY AUTOINCREMENT, guild_id TEXT NOT NULL, user_id TEXT NOT NULL,
    mod_id TEXT NOT NULL, action TEXT NOT NULL, reason TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL
  );
  CREATE INDEX mod_user ON mod_actions(guild_id, user_id);
  `,
  `
  DROP TABLE forum_posts;
  DROP TABLE forum_threads;
  DROP TABLE forum_categories;
  CREATE TABLE feeds (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, channel_id TEXT NOT NULL,
    placement TEXT NOT NULL DEFAULT 'news', limit_n INTEGER NOT NULL DEFAULT 10, position INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE embeds (
    id INTEGER PRIMARY KEY AUTOINCREMENT, guild_id TEXT NOT NULL, name TEXT NOT NULL,
    channel_id TEXT, message_id TEXT, payload TEXT NOT NULL, created_by TEXT NOT NULL, updated_at INTEGER NOT NULL
  );
  `,
  `
  CREATE TABLE module_migrations (module TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (module, n));
  `,
  `
  CREATE TABLE module_posts (
    guild_id TEXT NOT NULL, module TEXT NOT NULL, key TEXT NOT NULL, channel_id TEXT NOT NULL, message_id TEXT NOT NULL,
    PRIMARY KEY (guild_id, module, key)
  );
  `,
  // Privacy (Law 25): where modules keep data about people, who left when, and the incident register.
  `
  CREATE TABLE user_data (
    module TEXT NOT NULL, tbl TEXT NOT NULL, col TEXT NOT NULL, on_delete TEXT NOT NULL DEFAULT 'delete',
    label TEXT NOT NULL DEFAULT '{}', PRIMARY KEY (tbl, col)
  );
  CREATE TABLE departures (guild_id TEXT NOT NULL, user_id TEXT NOT NULL, left_at INTEGER NOT NULL, PRIMARY KEY (guild_id, user_id));
  CREATE TABLE incidents (
    id INTEGER PRIMARY KEY AUTOINCREMENT, happened_at TEXT NOT NULL, known_at TEXT NOT NULL,
    description TEXT NOT NULL, data TEXT NOT NULL DEFAULT '', people INTEGER NOT NULL DEFAULT 0,
    serious INTEGER NOT NULL DEFAULT 0, notified TEXT NOT NULL DEFAULT '', measures TEXT NOT NULL DEFAULT '',
    created_by TEXT NOT NULL, created_at INTEGER NOT NULL
  );
  CREATE INDEX mod_age ON mod_actions(created_at);
  `,
  // 1.9: what a member chose for themselves (/settings), away messages, locked channels and who may be told what.
  `
  CREATE TABLE member_prefs (user_id TEXT PRIMARY KEY, locale TEXT, simple INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE afk (guild_id TEXT NOT NULL, user_id TEXT NOT NULL, reason TEXT NOT NULL DEFAULT '', since INTEGER NOT NULL, PRIMARY KEY (guild_id, user_id));
  CREATE TABLE temp_bans (guild_id TEXT NOT NULL, user_id TEXT NOT NULL, until INTEGER NOT NULL, PRIMARY KEY (guild_id, user_id));
  CREATE TABLE channel_locks (channel_id TEXT PRIMARY KEY, guild_id TEXT NOT NULL, send TEXT, threads TEXT);
  `,
  // The texts of the site in other languages (see translations.js).
  `
  CREATE TABLE translations (kind TEXT NOT NULL, ref TEXT NOT NULL, locale TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (kind, ref, locale));
  `,
  // What the bot itself could do in a channel before /lock, to put it back.
  'ALTER TABLE channel_locks ADD COLUMN own TEXT;',
  // 1.9.2: an entry of the menu that opens another website (a store) instead of a page.
  "ALTER TABLE pages ADD COLUMN link TEXT NOT NULL DEFAULT '';",
];

const version = get('PRAGMA user_version').user_version;
for (let v = version; v < migrations.length; v++) {
  tx(() => {
    execSchema(migrations[v]);
    db.exec(`PRAGMA user_version = ${v + 1}`);
  });
}

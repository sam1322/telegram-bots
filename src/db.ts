import { Database } from "bun:sqlite";

export const db = new Database("hn-bot.db");

export const setupDb = () => {
  db.run(`
    CREATE TABLE IF NOT EXISTS seen_stories (
      id          INTEGER PRIMARY KEY,
      title       TEXT NOT NULL,
      url         TEXT NOT NULL,
      score       INTEGER NOT NULL,
      sent_at     TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS preferences (
      key         TEXT PRIMARY KEY,
      value       TEXT
    )
  `);
};

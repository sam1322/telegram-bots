import { Database } from "bun:sqlite";
import type { Story } from "./hn";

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

export function isStorySeen(id: number): boolean {
  const row = db.query("SELECT id FROM seen_stories WHERE id = ?").get(id);
  return row !== null;
}

export function markStorySeen(story: {
  id: number;
  title: string;
  url: string;
  score: number;
}) {
  db.run(
    "INSERT INTO seen_stories (id, title, url, score) VALUES (?, ?, ?, ?)",
    [story.id, story.title, story.url, story.score],
  );
}

export function getUnseenStories(stories: Story[]) {
  return stories.filter((s) => !isStorySeen(s.id));
}

export function getSeenCount(): number {
  const row = db.query("SELECT COUNT(*) as count FROM seen_stories").get() as {
    count: number;
  };
  return row.count;
}

export function clearSeenHistory() {
  db.run("DELETE FROM seen_stories");
}

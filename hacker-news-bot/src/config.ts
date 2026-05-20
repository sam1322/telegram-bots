export const BOT_TOKEN = Bun.env.BOT_TOKEN;
export const CHAT_ID = Bun.env.CHAT_ID;
export const MIN_SCORE = parseInt(Bun.env.MIN_SCORE || "100");
export const STORIES_PER_SEND = parseInt(Bun.env.STORIES_PER_SEND || "5");
export const CRON_SCHEDULE = Bun.env.CRON_SCHEDULE || "0 9 * * *";

if (!BOT_TOKEN) {
  console.error("❌ Missing BOT_TOKEN in .env file");
  process.exit(1);
}

if (!CHAT_ID) {
  console.error("❌ Missing CHAT_ID in .env file");
  process.exit(1);
}

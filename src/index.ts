import { Telegraf } from "telegraf";
import {
  BOT_TOKEN,
  CRON_SCHEDULE,
  MIN_SCORE,
  STORIES_PER_SEND,
} from "./config";
import {
  clearSeenHistory,
  getSeenCount,
  getUnseenStories,
  markStorySeen,
  setupDb,
} from "./db";
import { formatDigest, formatEmpty } from "./formatter";
import { getHotStories, getTopStories, searchStories } from "./hn";
import setupScheduler from "./scheduler";

setupDb();

export const bot = new Telegraf(BOT_TOKEN || "");
setupScheduler(bot);
console.log("starting the bot");

bot.start((ctx) => {
  ctx.reply(
    "Welcome! Commands:\n/top - top stories\n/hot - hot stories\n/search <query> - search HN\n/reset - reset seen history\n/stats - your stats\n/schedule - daily digest schedule",
  );
});

bot.command("top", async (ctx) => {
  try {
    const stories = await getTopStories(STORIES_PER_SEND);
    // const unseen = getUnseenStories(stories);
    const unseen = stories;
    // if (unseen.length === 0) {
    //   return ctx.reply(formatEmpty());
    // }

    // unseen.forEach(markStorySeen);
    ctx.reply(formatDigest(unseen), { parse_mode: "Markdown" });
  } catch (err) {
    ctx.reply("Something went wrong fetching stories.");
    console.error(err);
  }
});

bot.command("hot", async (ctx) => {
  try {
    const stories = await getHotStories(MIN_SCORE, STORIES_PER_SEND);
    // const unseen = getUnseenStories(stories);
    const unseen = stories;
    // if (unseen.length === 0) {
    //   return ctx.reply(formatEmpty());
    // }

    // unseen.forEach(markStorySeen);
    ctx.reply(formatDigest(unseen), { parse_mode: "Markdown" });
  } catch (err) {
    ctx.reply("Something went wrong fetching stories.");
    console.error(err);
  }
});

bot.command("search", async (ctx) => {
  const query = ctx.message.text.split(" ").slice(1).join(" ");
  if (!query) return ctx.reply("Usage: /search <topic>");
  try {
    const stories = await searchStories(query, STORIES_PER_SEND);
    ctx.reply(formatDigest(stories), { parse_mode: "Markdown" });
  } catch (err) {
    ctx.reply("Something went wrong fetching stories.");
    console.error(err);
  }
});

bot.command("reset", (ctx) => {
  clearSeenHistory();
  ctx.reply("✅ History cleared. Next /top will show fresh stories.");
});

bot.command("stats", (ctx) => {
  ctx.reply(`Seen stories: ${getSeenCount()}`);
});

bot.command("schedule", (ctx) => {
  ctx.reply(`Daily digest runs at: ${CRON_SCHEDULE}`);
});

bot.launch();

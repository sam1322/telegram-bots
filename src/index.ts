import { Telegraf } from "telegraf";
import { BOT_TOKEN, STORIES_PER_SEND } from "./config";
import { getUnseenStories, markStorySeen, setupDb } from "./db";
import { formatDigest, formatEmpty } from "./formatter";
import { getTopStories } from "./hn";

setupDb();

const bot = new Telegraf(BOT_TOKEN || "");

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

bot.launch();

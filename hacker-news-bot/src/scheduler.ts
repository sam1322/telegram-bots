import { Cron } from "croner";
import { CHAT_ID, CRON_SCHEDULE, STORIES_PER_SEND } from "./config";
import { getTopStories } from "./hn";
import { formatDigest } from "./formatter";
import type { Telegraf } from "telegraf";

// Basic: Run a function at the interval defined by a cron expression

export default function setupScheduler(bot: Telegraf) {
  const job = new Cron(CRON_SCHEDULE, async () => {
    console.log("Running Scheduled Digest");
    try {
      const stories = await getTopStories(STORIES_PER_SEND);
      // const unseen = getUnseenStories(stories);
      const unseen = stories;
      // if (unseen.length === 0) {
      //   return ctx.reply(formatEmpty());
      // }

      // unseen.forEach(markStorySeen);
      bot.telegram.sendMessage(CHAT_ID as string, formatDigest(unseen), {
        parse_mode: "Markdown",
      });
    } catch (err) {
      bot.telegram.sendMessage(
        CHAT_ID as string,
        "Something went wrong fetching stories.",
      );
      console.error(err);
    }
  });
}

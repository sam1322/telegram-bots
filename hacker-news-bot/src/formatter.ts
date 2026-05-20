// src/formatter.ts

import type { Story } from "./hn";

function escapeMarkdown(text: string): string {
  return text.replace(/[_*[\]()~`>#+\-=|{}.!]/g, "\\$&");
}

export function formatStory(story: Story, index: number): string {
  const safeTitle = escapeMarkdown(story.title);
  return `${index}. [${safeTitle}](${story.url})
   💬 ${story.descendants} comments  ⭐ ${story.score} points  by ${escapeMarkdown(story.by)}
   [Discussion](https://news.ycombinator.com/item?id=${story.id})
  `;
}

export const formatDigest = (stories: Story[]) => {
  const header = "🔥 Top HN Stories\n\n";
  const body = stories.map((s, i) => formatStory(s, i + 1)).join("\n\n");
  const footer = "\n\n---\nUse /top to check for new stories";
  return header + body + footer;
};
export const formatEmpty = () => "✅ All caught up! Check back later";

export const formatStats = (count: number) =>
  `You've read ${count} stories so far`;

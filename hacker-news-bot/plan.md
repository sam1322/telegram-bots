## HN Telegram Bot - Complete Build Plan

---

## Project Overview

```
A Telegram bot that fetches top stories from Hacker News
and sends them to you in a controlled way so you never
feel overwhelmed or behind on reading
```

---

## Tech Stack

```
Runtime          →  Bun
Language         →  TypeScript
Bot Framework    →  Telegraf
HTTP Client      →  Bun fetch (built in)
Database         →  bun:sqlite (built in)
Scheduler        →  croner
Hosting          →  Railway.app
External APIs    →  HN Official API + Algolia HN API
```

---

## Project Structure

```
hn-bot/
├── src/
│   ├── index.ts          # entry point, bot setup, commands
│   ├── hn.ts             # all HN API logic
│   ├── db.ts             # database setup and queries
│   ├── scheduler.ts      # cron job setup
│   ├── formatter.ts      # format messages for telegram
│   └── config.ts         # all env vars in one place
├── .env
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## Environment Variables

```
BOT_TOKEN         # from telegram @BotFather
CHAT_ID           # your personal telegram chat id
MIN_SCORE         # minimum story score to show (default 100)
STORIES_PER_SEND  # how many stories per request (default 5)
CRON_SCHEDULE     # when to send daily digest (default 9am)
```

---

## Database Design

```sql
-- track stories that have been sent to you
CREATE TABLE IF NOT EXISTS seen_stories (
  id          INTEGER PRIMARY KEY,   -- HN story id
  title       TEXT,                  -- story title
  url         TEXT,                  -- story url
  score       INTEGER,               -- score at time of sending
  sent_at     TEXT DEFAULT CURRENT_TIMESTAMP
);

-- store user preferences for future expansion
CREATE TABLE IF NOT EXISTS preferences (
  key         TEXT PRIMARY KEY,
  value       TEXT
);
```

---

## HN API Layer (hn.ts)

### Functions to Build

```
getTopStoryIds()
→ hits HN API topstories endpoint
→ returns array of story IDs
→ these are already ranked by HN algorithm

getStoryById(id)
→ fetches single story details
→ returns title, url, score, by, descendants(comments)

getTopStories(limit)
→ uses getTopStoryIds + getStoryById
→ runs requests in parallel with Promise.all
→ returns top N stories

getHotStories(minScore, limit)
→ same as getTopStories
→ but filters out anything below minScore
→ good for finding only truly viral stories

searchStories(query, limit)
→ uses Algolia HN API instead
→ endpoint: https://hn.algolia.com/api/v1/search
→ lets you search by keyword
→ useful for /search command
```

---

## Database Layer (db.ts)

### Functions to Build

```
setupDb()
→ creates tables if they dont exist
→ call this once on bot startup

isStorySeen(storyId)
→ checks seen_stories table
→ returns true/false

markStorySeen(story)
→ inserts story into seen_stories
→ store id, title, url, score

getUnseenStories(allStories)
→ takes array of stories
→ filters out ones already in seen_stories
→ returns only fresh unseen ones

clearSeenHistory()
→ deletes all rows from seen_stories
→ used by /reset command

getSeenCount()
→ returns how many stories you've seen total
→ used by /stats command
```

---

## Message Formatter (formatter.ts)

### Functions to Build

```
formatStory(story, index)
→ takes single story object
→ returns nicely formatted string
→ should include:
   - index number
   - title as clickable link
   - score
   - comment count
   - author
   - link to HN comments page

formatDigest(stories)
→ takes array of stories
→ adds header like "🔥 Top HN Stories"
→ loops through formatStory for each
→ adds footer with tip like "use /top for more"

formatEmpty()
→ message to send when no new stories
→ something like "✅ All caught up! Check back later"

formatStats(count)
→ message showing how many stories seen total
```

---

## Bot Commands (index.ts)

### Commands to Implement

```
/start
→ welcome message
→ explain all available commands

/top
→ fetches top stories from HN
→ filters out seen ones
→ sends up to STORIES_PER_SEND unseen stories
→ marks them as seen immediately
→ if nothing new, send formatEmpty message

/hot
→ same as /top but only stories above MIN_SCORE
→ good for when you want only the best stuff

/search [query]
→ takes a search term after the command
→ example: /search javascript
→ uses Algolia API to find relevant stories
→ sends top 5 results
→ does NOT mark as seen (its a search)

/reset
→ clears all seen_stories from database
→ confirms with message "history cleared"
→ next /top will show fresh stories

/stats
→ shows how many stories youve seen total
→ shows when bot was last active
→ fun to have

/schedule
→ shows when the daily digest is scheduled
→ lets you know bot is alive and running
```

---

## Scheduler (scheduler.ts)

### Logic to Build

```
setupScheduler(bot, chatId)
→ sets up a cron job using croner
→ default runs at 9am every day
→ fetches unseen stories (max STORIES_PER_SEND)
→ if there are unseen stories, sends digest
→ if nothing new, stays silent (dont spam yourself)
→ logs to console when it runs
```

---

## Anti Pileup Strategy

```
This is the core logic that makes the bot actually useful

1. Every story sent gets marked as seen immediately
2. /top always caps at STORIES_PER_SEND (default 5)
3. Daily digest also caps at STORIES_PER_SEND
4. If you miss 3 days you still only get 5 stories max
5. You read at your own pace using /top repeatedly
6. /reset gives you a fresh start whenever you want
7. High score filter means only best stories get through
```

---

## Error Handling

```
Wrap all HN API calls in try/catch
→ HN API can be slow sometimes
→ if it fails, send user a friendly message
→ log the actual error to console

Handle Telegram API errors
→ invalid chat id
→ message too long (telegram has 4096 char limit)
→ split long messages if needed

Handle empty responses
→ if HN returns no stories
→ send friendly empty state message
```

---

## Config (config.ts)

```
Single file that reads all Bun.env values
Export them as constants
All other files import from here
Never access Bun.env directly outside this file
Throw clear errors if required vars are missing
```

---

## Build Order (Do This Sequence)

```
Step 1  →  Setup project, install deps, tsconfig
Step 2  →  Build config.ts, validate env vars work
Step 3  →  Build db.ts, test tables get created
Step 4  →  Build hn.ts, test API calls return data
Step 5  →  Build formatter.ts, test output looks good
Step 6  →  Build index.ts with just /start and /top
Step 7  →  Test the bot manually in telegram
Step 8  →  Add remaining commands one by one
Step 9  →  Build scheduler.ts, test cron fires
Step 10 →  Deploy to Railway
```

---

## Railway Deployment Notes

```
Add all env vars in Railway dashboard
Set start command to: bun run src/index.ts
No port needed, this is not a web server
Bot uses long polling so it stays alive
Railway free tier is enough for this
```

---

## Future Ideas (Not Now)

```
Filter by topic/keyword preferences
Multiple users support
Weekly summary of what you read
Upvote stories directly from telegram
Get notified when a story hits X comments
```

---



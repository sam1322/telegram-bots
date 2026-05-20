# Anki Bot — Complete Build Plan

---

## Project Overview

```
A Telegram bot that keeps you accountable for your daily
Anki reviews. It nudges you every morning, tracks your
streak, and shows a heatmap so you never miss a day.

Focused on Telugu language learning at launch.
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
Hosting          →  Oracle ARM VM (Docker)
```

---

## Project Structure

```
anki-bot/
├── src/
│   ├── index.ts          # entry point, bot setup, commands
│   ├── db.ts             # database setup and queries
│   ├── scheduler.ts      # daily nudge cron job
│   ├── formatter.ts      # heatmap, streak messages, formatting
│   └── config.ts         # all env vars in one place
├── .env
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
└── plan.md
```

---

## Environment Variables

```
BOT_TOKEN             # from telegram @BotFather
CHAT_ID               # your personal telegram chat id
NUDGE_HOUR            # hour to send daily nudge (default 8, 24h format)
NUDGE_MINUTE          # minute to send daily nudge (default 0)
```

---

## Database Design

```sql
-- every day's check-in record
CREATE TABLE IF NOT EXISTS checkins (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  date       TEXT UNIQUE NOT NULL,           -- '2026-05-19'
  status     INTEGER NOT NULL,              -- 1 = yes, 0 = no
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- flexible settings store (nudge time, future config)
CREATE TABLE IF NOT EXISTS config (
  key   TEXT PRIMARY KEY,
  value TEXT
);
```

**How it works:**
- `date` is UNIQUE — you can only have one check-in per day
- Sending `/yes` a second time just updates `status` and `updated_at` (no duplicate row)
- `config` stores `nudge_hour` and `nudge_minute` set via `/settime`

---

## Configuration Layer (config.ts)

```
Read BOT_TOKEN, CHAT_ID from Bun.env
Throw clear errors if they are missing
NUDGE_HOUR defaults to 8, NUDGE_MINUTE defaults to 0
Single file that all other modules import from
```

---

## Database Layer (db.ts)

### Functions to Build

```
setupDb()
→ creates both tables if they don't exist
→ call once on bot startup

getTodaysCheckin()
→ queries checkins WHERE date = today's date (India time)
→ returns the row or null if not checked in yet

upsertCheckin(status)
→ INSERT OR REPLACE into checkins (date, status)
→ updates updated_at if row already exists
→ returns the row

getCheckinsSince(days)
→ returns last N days of checkin records
→ used by heatmap + streak calculation

calculateStreak()
→ reads last N checkins
→ walks backwards from today, counting consecutive 'yes' rows
→ stops at first 'no' or missing day
→ returns current streak count

getBestStreak()
→ scans all checkins
→ finds the longest run of consecutive 'yes' days
→ returns best streak count

getConfig(key)
→ reads a value from the config table

setConfig(key, value)
→ upserts a key-value pair into config table
```

---

## Scheduler (scheduler.ts)

### Logic to Build

```
setupScheduler(bot)
→ reads nudge_time from config table (defaults from env vars)
→ builds a cron expression like "0 8 * * *"
→ creates a cron job with croner
→ on each tick:
    1. checks if user already checked in today
    2. if yes → sends "Already done today! 🔥 N-day streak"
    3. if no  → sends "Did you do your Anki review today? (/yes or /no)"
→ called from index.ts after bot.launch()

on /settime:
→ updates config table with new hour/minute
→ recreates the cron job with new schedule
```

---

## Message Formatter (formatter.ts)

### Functions to Build

```
formatStreak(currentStreak, bestStreak, checkins)
→ shows 🔥 14-day heatmap
→ format:

🔥 Anki Streak — Telugu

📅 Last 14 days:
S  M  T  W  T  F  S
✅ ✅ ✅ ❌ ✅ ✅ ✅
✅ ✅ ✅ ✅ ❌ ✅ ✅

🔥 Current streak: 1 day
🏆 Best streak: 14 days
📊 This week: 3/4 (75%)

→ ✅ = yes, ❌ = no, ⬜ = today (not answered yet)
→ starts from current day, going backwards
→ uses day-of-week header

formatAlreadyDone(streak)
→ "Already done today! 🔥 N-day streak"

formatNudge()
→ "Did you do your Anki review today? Reply /yes or /no"

formatMissedDay()
→ "No worries! Tomorrow is a fresh start. 💪"

formatSchedule(time)
→ "Daily nudge is set to: 8:00 AM"

formatWelcome()
→ welcome message with available commands
```
---

## Heatmap Logic

```
The heatmap is a text-based grid showing 14 days:

1. Get last 14 days of checkins from db
2. Build array: [today-13 ... today-1, today]
3. For each day:
   - today (not answered yet) → ⬜
   - status = 1 (yes)          → ✅
   - status = 0 (no)           → ❌
   - no record (missed)        → ❌
4. Render as 2 rows of 7, with day-of-week header
5. Header: S M T W T F S (Sunday to Saturday)

Weekday calculation uses server time (India/TZ set on VM).
```

---

## Bot Commands (index.ts)

### Commands to Implement

```
/start
→ formatWelcome message
→ explain all available commands
→ set the tone: friendly, encouraging

/yes
→ upsert check-in for today (status = 1)
→ reply with current streak (formatStreak)
→ if trying to say yes to a future day → "You can only log today"

/no
→ upsert check-in for today (status = 0)
→ reply with formatMissedDay
→ streak resets to 0

/streak
→ calls calculateStreak() and getBestStreak()
→ shows formatStreak with 14-day heatmap
→ most used command — keep it snappy

/schedule
→ reads nudge_time from config
→ shows formatSchedule

/settime HH:MM
→ parses hour and minute from message
→ validates (must be valid 24h time)
→ stores in config table
→ resets the scheduler cron job
→ confirms with formatSchedule

Each command wrapped in try/catch with friendly error messages.
```

---

## Core Flow (How A Day Works)

```
1. 8:00 AM → scheduler fires
2. Bot checks: did user check in today?
3. If NO → sends "Did you do your Anki review today?"
4. User replies /yes or /no anytime
5. If YES  → streak grows, shows heatmap
6. If NO   → streak resets, gets encouragement
7. Repeat tomorrow

Edge cases:
- User does /yes at 7am → bot at 8am says "Already done! 🔥"
- User misses a day → streak = 0, tomorrow is fresh
- User sends /yes twice → updates the same row, no duplicate
- User sends /yes for a future date → rejected
```

---

## Error Handling

```
Wrap all operations in try/catch
→ db failures: log and send "Something went wrong"
→ cron failures: log and retry next tick
→ invalid /settime input: reply with usage format

Handle empty states
→ no check-ins yet → heatmap shows all ⬜
→ first day → "Your streak starts today!"
```

---

## Build Order (Do This Sequence)

```
Step 1  →  Scaffold project, install deps, tsconfig, .env
Step 2  →  Build config.ts, validate env vars
Step 3  →  Build db.ts (setupDb + CRUD functions + streak logic)
Step 4  →  Build formatter.ts (heatmap, streak, messages)
Step 5  →  Build index.ts with /start, /yes, /no, /streak
Step 6  →  Test manually in Telegram
Step 7  →  Add /schedule and /settime
Step 8  →  Build scheduler.ts (daily nudge)
Step 9  →  Test scheduler end-to-end
Step 10 →  Deploy (Docker on Oracle VM)
```

---

## Future Ideas (Not Now)

```
Assessment layer
→ /reflect → prompt for what you learned today
→ /conf <1-5> → rate your confidence
→ Weekly summary of strengths and weak areas

Per-deck tracking
→ "Did you do Anki today? (/yes telugu, /yes system-design)"
→ Separate streaks per deck
→ Combined overall streak

Image-based heatmap (PNG)
→ GitHub-style contribution grid
→ Send via ctx.replyWithPhoto()
→ Weekly/monthly summary images

Streak milestones
→ "🎉 7-day streak! You're on fire!"
→ "🏆 30 days! Legendary consistency."
```

---

## Deployment Notes

```
Same setup as hn-bot:
→ Dockerfile with oven/bun
→ docker-compose.yml with env_file: .env
→ restart: always for resilience
→ Set VM timezone: sudo timedatectl set-timezone Asia/Kolkata
```


# The Hex0rb Pit — Discord Pit Bot

> **Status:** ✅ Working (bot code tested with a simulated game loop; needs your bot token to run live)
> **Category:** Discord bot / text RPG game

## What is it?

A Discord bot that turns **Hypixel's The Pit** into a text game you play with chat commands: move around a 2D grid, trigger random events (battles against other players, loot, PvP zones, treasure, bandits, mysterious shops), earn gold and XP, level up, buy gear, and climb a leaderboard.

It started as a single-file attempt ("The Hex0rb Pit") and has been rebuilt and expanded — the original is preserved in [`original/attempted_bot.py`](original/attempted_bot.py) for reference.

## Why it exists

For fun and experimentation: "what if The Pit was a Discord game?" The original attempt had the core idea but several bugs (hard-coded token, broken combat flag, battles that could pick yourself or an offline dict, no leveling, no shop, negative gold). This version fixes those and makes it actually playable.

## Who it's for

- Anyone with a Discord server and a bot token who wants a lightweight chat RPG
- People learning `discord.py` (the code is one readable file)

## At a glance

| | |
| --- | --- |
| **Stack** | Python 3.10+ · `discord.py` 2.4+ · JSON file storage |
| **Platform** | Any OS that runs Python (Windows/macOS/Linux) |
| **Cost** | Free (bot hosting is free on your own PC) |
| **Time to set up** | ~10 minutes (create bot, invite it, run) |
| **Difficulty** | Beginner–intermediate |

## Commands

| Command | What it does |
| --- | --- |
| `!start` | Enter The Pit — creates your save if you're new |
| `!stats` (`!profile`, `!p`) | Show level, XP, gold, kills, streak, gear, coordinates |
| `!move <direction>` (`!m`) | Move north/south/east/west/northeast/northwest/southeast/southwest; may trigger an event (2 s cooldown) |
| `!shop` | List items and prices |
| `!buy <item>` | Buy `iron_sword`, `diamond_sword`, `diamond_armor`, `health_potion` |
| `!inventory` (`!inv`, `!items`) | Show your items and gold |
| `!leaderboard` (`!lb`, `!top`) | Top 10 players by kills |
| `!help` (`!h`) | Command list |

## Events (each move)

| Chance | Event | Effect |
| --- | --- | --- |
| 25% | ⚔️ Battle | Fight a random other player: `rand(1–10) + level + weapon attack − opponent defense`. Winner: +1 kill, +10 gold, +20 XP, streak +1. Loser: −5 gold, streak reset. You're in combat for 30 s. |
| 20% | 🎁 Loot | Random item added to your inventory |
| 10% | 💀 PvP zone | You can't move for 60 s |
| 20% | 💰 / 🗡️ / 🏪 Random event | Treasure (+50–150 gold), bandits (−10 gold, −5 XP), or mysterious shop (free item) |
| 25% | — | Nothing |

**Leveling:** XP needed for next level = `100 × level`; each level-up grants +50 gold.

## 30-second quick start

```powershell
cd projects\discord-pit-bot
pip install -r requirements.txt
$env:DISCORD_TOKEN = "your-bot-token"     # also enable Message Content Intent in the dev portal
python bot.py
```

Then in Discord: `!start` → `!move north` → `!shop` → `!buy iron_sword` → `!leaderboard`.

## Files

| File | What it is |
| --- | --- |
| [`bot.py`](bot.py) | The improved bot (single file) |
| [`requirements.txt`](requirements.txt) | `discord.py>=2.4` |
| [`original/attempted_bot.py`](original/attempted_bot.py) | The original attempt, kept for reference |
| `players.json` | Created at runtime next to `bot.py` (not committed) |

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — roadmap: duels, prestige, gear tiers, events, database, per-server saves
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — data schema, formulas, event flow, improvements over the original
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — create the bot, invite it, run it, host it, troubleshoot

## Open questions / known gaps

- The game is **global** (one shared `players.json` for every server the bot is in). Per-guild saves are listed in POSSIBILITIES.
- `!buy` consumables (health potion) only add to inventory — there's no `!use` command yet.
- `prestige` exists in the schema but has no mechanic yet.
- `players.json` should be added to `.gitignore` (it's runtime data).

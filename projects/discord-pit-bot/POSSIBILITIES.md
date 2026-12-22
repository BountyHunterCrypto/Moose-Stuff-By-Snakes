# The Hex0rb Pit — Possibilities

## Core use cases

1. **Chat RPG for a Discord server** — move, loot, fight, level up, compete on the leaderboard.
2. **Pit-style PvP loop** — battles between real players on the server with streaks and gear.
3. **Learning project** — a complete, readable `discord.py` bot with commands, embeds, cooldowns, persistence, and a game loop.

## Feature ideas

### Must-have (done)
- [x] Token from `DISCORD_TOKEN` env var (never hard-coded)
- [x] Safe JSON storage (atomic write, schema migration, autosave, save on shutdown)
- [x] Leveling with XP curve + level-up gold bonus
- [x] Working in-combat timer (blocks movement)
- [x] Battles against a random other player, with gear bonuses/defense and mentions
- [x] Shop, buy, inventory, leaderboard, help, cooldowns, error handler, embeds

### Nice-to-have
- [ ] **`!use <item>`** — consume health/speed potions for real effects (heal/escape combat)
- [ ] **`!duel @user`** — challenge a specific player; they accept/decline
- [ ] **`!prestige`** — at level 10+, reset level/XP for a prestige point (cosmetic badge + small multiplier)
- [ ] **Gear tiers**: leather/chainmail/iron/diamond/gold with attack/defense stats; `!equip`
- [ ] **Streak rewards** — bonus gold/XP at 3/5/10 kill streaks; announce streak milestones
- [ ] **Boss / world events** — periodic Careful/Beast-style event every N minutes with a server-wide announcement
- [ ] **Per-guild saves** — `players/<guild_id>.json` so different servers don't share scores
- [ ] **Trade / gift gold** — `!pay @user <amount>`
- [ ] **Daily reward** — `!daily` with a 24h cooldown
- [ ] **Admin commands** — `!reset @user`, `!givegold @user <n>` (permission-gated)
- [ ] **Move cooldown configurable per guild** and a `!config` command

### Moonshot
- [ ] **SQLite storage** (aiosqlite) instead of JSON for concurrent safety and querying
- [ ] **2D map with named zones** (spawn, market, arena, mines) — different event tables per zone
- [ ] **Equipment drops** from battles and loot with rarity tiers
- [ ] **Leaderboard by season** — periodic resets with archived winners
- [ ] **Web dashboard** (Flask) showing players and events
- [ ] **Buttons/select menus** (discord.py UI) for movement and shop instead of text commands

## Extensions & integrations

| Integration | What it adds | Effort | Value |
| --- | --- | --- | --- |
| SQLite (aiosqlite) | Reliable concurrent storage | M | High |
| discord.py UI views | Button-based movement/shop | M | Medium |
| bStats-like logging / server log channel | Event feed for the server | S | Medium |
| Top.gg / discord.bots.gg listing | Public discovery | S | Low |
| Docker | Easy 24/7 hosting | S | Medium |

## Audience & distribution

- **Audience:** Hypixel Pit fans, small Discord communities, discord.py learners
- **Channels:** Your own Discord, r/discordapp, discord.py community showcase, GitHub topics (`discord-bot`, `discord.py`, `minecraft`, `hypixel`)
- **Hook:** "Hypixel's The Pit as a Discord chat RPG — move, fight other players, loot, level up, prestige."

## Effort vs. value matrix

| Idea | Effort | Value | Priority |
| --- | --- | --- | --- |
| `!use` consumables | S | Medium | 1 |
| Per-guild saves | S | High | 2 |
| `!duel @user` | S | High | 3 |
| Prestige mechanic | S | Medium | 4 |
| `!daily` + `!pay` | S | Medium | 5 |
| Gear tiers + `!equip` | M | High | 6 |
| World boss events | M | High | 7 |
| SQLite | M | Medium | 8 |
| Buttons UI | L | Medium | 9 |

## Risks & constraints

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Token leaked (committed/screenshotted) | Medium | High | Env var only; rotate token in dev portal if exposed; `.gitignore` `players.json` and `.env` |
| Message Content Intent missing → commands don't work | High for new bots | Low | Enable it in the Developer Portal (see STEP-BY-STEP) |
| JSON file corrupted by crash | Low | Medium | Atomic write (tmp + replace) already used; keep backups |
| Two bot instances writing the same file | Low | Medium | Run one instance; use SQLite later |
| Command spam / rate limits | Medium | Low | Move cooldown (2 s) + Discord global rate limits |
| Players farming one opponent or colluding | Medium | Low | Not a competitive game; leaderboard sorts by kills |
| Original game's IP/trademark (Hypixel "The Pit") | Low | Low | It's a fan homage; rename if publishing widely (already named "The Hex0rb Pit") |
| Hosting cost/uptime | Medium | Low | Runs on any always-on PC/Raspberry Pi; free tiers exist |

## Things that could kill it

- Losing the token/account or getting the bot banned for spam.
- Discord changing privileged intent rules (Message Content Intent must be approved for large bots).

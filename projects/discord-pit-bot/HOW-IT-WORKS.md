# The Hex0rb Pit — How It Works

One file: `bot.py` (~430 lines). `discord.py` 2.4+, Python 3.10+.

## Architecture

```text
Discord message "!move north"
        │
        ▼
discord.py command dispatcher ──▶ on_command_error (cooldown / missing args)
        │
        ▼
move(ctx, direction) ──▶ cooldown check (2 s/user)
        │
        ├─ validate direction ──▶ update coordinates
        ├─ roll event: 25% battle · 20% loot · 10% PvP zone · 20% random · 25% nothing
        │        │
        │        ├─ battle_event(ctx, player) ──▶ picks random other player from player_data
        │        ├─ loot_event(player)
        │        ├─ pvp_zone_event(player) ──▶ sets in_combat_until = now + 60s
        │        └─ random_event(player)   ──▶ treasure / bandits / mysterious shop
        │
        ├─ save_data()  (atomic: players.json.tmp → players.json)
        └─ ctx.send(embed)
```

## Player data schema (`players.json`)

```json
{
  "123456789012345678": {
    "level": 1,
    "gold": 100,
    "xp": 0,
    "kills": 0,
    "prestige": 0,
    "streak": 0,
    "loot": [],
    "coordinates": [0, 0],
    "in_combat_until": 0.0,
    "weapon": null,
    "armor": null
  }
}
```

- Keys are Discord user IDs as strings.
- `load_data()` merges each stored record over `create_player()` defaults, so new fields added later don't break old saves.
- Old `in_combat: true` from the original bot is migrated to `in_combat_until = now + 60`.
- `save_data()` writes `players.json.tmp` then `os.replace()` → no half-written file on crash.

## Formulas

| Thing | Formula |
| --- | --- |
| XP to next level | `100 × level` |
| Level up | subtract threshold, `level += 1`, `gold += 50` (can chain multiple levels) |
| Battle roll | `max(1, randint(1,10) + level + weapon_attack − opponent_defense)` |
| Battle winner | higher roll; ties go to the attacker |
| Win rewards | `kills += 1`, `streak += 1`, `gold += 10`, `+20 XP` |
| Loss penalty | `gold = max(0, gold − 5)`, `streak = 0` |
| Battle combat lock | `in_combat_until = now + 30 s` |
| PvP zone lock | `in_combat_until = now + 60 s` |
| Bandits | `gold = max(0, gold − 10)`, `xp = max(0, xp − 5)` |
| Treasure | `gold += randint(50, 150)` |

## Shop (`SHOP` dict)

| Key | Name | Cost | Type | Effect |
| --- | --- | --- | --- | --- |
| `iron_sword` | Iron Sword | 50 | weapon | +2 attack |
| `diamond_sword` | Diamond Sword | 200 | weapon | +5 attack |
| `diamond_armor` | Diamond Armor | 300 | armor | +3 defense |
| `health_potion` | Health Potion | 25 | consumable | added to `loot` (no use command yet) |

Weapons/armor auto-equip on purchase (stored as the item key in `player["weapon"]` / `player["armor"]`).

## Commands & helpers

| Function | Type | Responsibility |
| --- | --- | --- |
| `create_player()` / `load_data()` / `save_data()` / `get_player()` | storage | Schema defaults, JSON load with migration, atomic save |
| `xp_to_next()` / `add_xp()` | game | Leveling curve and level-ups |
| `in_combat()` / `combat_remaining()` | game | Time-based combat lock |
| `gear_bonus()` | game | Looks up equipped weapon/armor stats from `SHOP` |
| `battle_event()`, `loot_event()`, `pvp_zone_event()`, `random_event()` | game | Synchronous event logic returning a message string (easy to test) |
| `start`, `stats`, `move`, `shop`, `buy`, `inventory`, `leaderboard`, `help_command` | commands | Discord command handlers (embeds) |
| `on_ready`, `periodic_save` (`@tasks.loop(seconds=300)`), `on_command_error` | lifecycle | Load data, autosave, user-friendly errors |
| `main()` | entry | Reads `DISCORD_TOKEN`, prints setup help if missing, `bot.run(token)` |

## Improvements over the original attempt

| Original bug | Fix |
| --- | --- |
| `bot.run('YOUR_BOT_TOKEN')` hard-coded | `DISCORD_TOKEN` env var + setup instructions when missing |
| `in_combat` never set to `True` → PvP zone did nothing | `in_combat_until` timestamp set by battles (30 s) and PvP zones (60 s); `move` blocks while active |
| Battle picked `random.choice(player_data.values())` — could pick yourself, and returned silently if only one player | Picks a random **other** player ID; friendly message if no opponents exist; mentions the opponent |
| No leveling — XP just accumulated | XP curve + level-ups + gold bonus |
| Gold/XP could go negative | Clamped with `max(0, …)` |
| `streak`, `prestige` unused | Streak updated in battles; prestige field kept for future mechanic |
| `load_data()` only called in `on_ready`; `player_data` empty before that | Loaded in `on_ready` before commands; data persisted on each change and autosaved every 5 min |
| Non-atomic save | Temp file + `os.replace` |
| No cooldown → spam | `!move` has a 2 s per-user cooldown |
| Plain text walls | Embeds for stats, shop, inventory, leaderboard, help |
| No shop/inventory/leaderboard/help | All added |
| No error handling | `on_command_error` handles cooldown, missing args, unknown commands |
| Stats duplicated between `!start` and `!stats` | Shared `player_embed()` |

## Verified by simulation

`bot.py` compiles; with `discord.py` installed the pure game functions were exercised: `add_xp` (250 XP → level 2, 150/200 XP, +50 gold), `battle_event` (rolled, mentioned opponent, rewards applied), `loot_event`, `pvp_zone_event` (`in_combat == True`), `random_event`, and a `save_data` → `load_data` round-trip with 2 players. Live Discord connection was not tested (needs a bot token).

## Limitations

- One global `players.json` shared across all guilds.
- Consumables have no `!use` effect yet.
- JSON storage is fine for small communities; not safe for multiple bot processes.
- Battles are instant — the opponent doesn't get to respond.

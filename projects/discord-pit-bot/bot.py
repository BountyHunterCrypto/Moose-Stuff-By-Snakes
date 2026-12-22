#!/usr/bin/env python3
"""
The Hex0rb Pit — a Discord text-game take on Hypixel's The Pit.

Improved version of the original single-file attempt (see original/attempted_bot.py).
Fixes and additions:
  * token comes from the DISCORD_TOKEN environment variable (never hard-coded)
  * atomic saves + data migration when new fields are added to the player schema
  * real leveling (XP -> level ups), clamped gold/xp, streak tracking
  * battles pick another *known* player, mention them, and honour equipped gear
  * in-combat timer actually works (blocks moving for a while after battles/PvP zones)
  * shop, inventory, leaderboard, help, cooldowns, nicer embeds, error handler
  * periodic auto-save + save on shutdown

Run:
    pip install -r requirements.txt
    $env:DISCORD_TOKEN = "your-bot-token"     # PowerShell
    python bot.py
"""

from __future__ import annotations

import json
import os
import random
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import discord
from discord.ext import commands, tasks

# --------------------------------------------------------------------------- #
# Configuration
# --------------------------------------------------------------------------- #

PREFIX = "!"
DATA_PATH = Path(__file__).with_name("players.json")
AUTOSAVE_SECONDS = 300
MOVE_COOLDOWN_SECONDS = 2
COMBAT_SECONDS = 60
BATTLE_COMBAT_SECONDS = 30

DIRECTIONS: Dict[str, Tuple[int, int]] = {
    "north": (0, 1),
    "south": (0, -1),
    "east": (1, 0),
    "west": (-1, 0),
    "northeast": (1, 1),
    "northwest": (-1, 1),
    "southeast": (1, -1),
    "southwest": (-1, -1),
}

SHOP: Dict[str, Dict[str, Any]] = {
    "iron_sword": {"name": "Iron Sword", "cost": 50, "type": "weapon", "attack": 2},
    "diamond_sword": {"name": "Diamond Sword", "cost": 200, "type": "weapon", "attack": 5},
    "diamond_armor": {"name": "Diamond Armor", "cost": 300, "type": "armor", "defense": 3},
    "health_potion": {"name": "Health Potion", "cost": 25, "type": "consumable"},
}

LOOT_TABLE = ["Iron Sword", "Diamond Armor", "Health Potion", "Speed Potion", "Magic Ring"]
RANDOM_EVENTS = ["treasure", "bandits", "mysterious shop"]

# --------------------------------------------------------------------------- #
# Storage
# --------------------------------------------------------------------------- #

player_data: Dict[str, Dict[str, Any]] = {}


def create_player() -> Dict[str, Any]:
    return {
        "level": 1,
        "gold": 100,
        "xp": 0,
        "kills": 0,
        "prestige": 0,
        "streak": 0,
        "loot": [],
        "coordinates": [0, 0],
        "in_combat_until": 0.0,
        "weapon": None,
        "armor": None,
    }


def load_data() -> None:
    global player_data
    try:
        raw = json.loads(DATA_PATH.read_text(encoding="utf-8"))
        if not isinstance(raw, dict):
            raw = {}
    except (FileNotFoundError, json.JSONDecodeError):
        raw = {}

    player_data = {}
    for uid, stored in raw.items():
        base = create_player()
        if isinstance(stored, dict):
            for key, default in base.items():
                if key in stored and stored[key] is not None:
                    base[key] = stored[key]
        # Migrate old "in_combat": bool field from the original bot
        if isinstance(stored, dict) and stored.get("in_combat") is True and not base.get("in_combat_until"):
            base["in_combat_until"] = time.time() + COMBAT_SECONDS
        player_data[str(uid)] = base


def save_data() -> None:
    tmp = DATA_PATH.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(player_data, indent=2), encoding="utf-8")
    os.replace(tmp, DATA_PATH)


def get_player(user_id: int) -> Dict[str, Any]:
    key = str(user_id)
    if key not in player_data:
        player_data[key] = create_player()
        save_data()
    return player_data[key]


# --------------------------------------------------------------------------- #
# Game helpers (pure/synchronous so they're easy to test)
# --------------------------------------------------------------------------- #

def xp_to_next(level: int) -> int:
    return 100 * level


def add_xp(player: Dict[str, Any], amount: int) -> int:
    """Add XP, level up as needed. Returns number of levels gained."""
    player["xp"] = max(0, int(player.get("xp", 0)) + int(amount))
    gained = 0
    while player["xp"] >= xp_to_next(player["level"]):
        player["xp"] -= xp_to_next(player["level"])
        player["level"] += 1
        player["gold"] += 50  # level-up bonus
        gained += 1
    return gained


def in_combat(player: Dict[str, Any]) -> bool:
    return time.time() < float(player.get("in_combat_until", 0) or 0)


def combat_remaining(player: Dict[str, Any]) -> int:
    return max(0, int(float(player.get("in_combat_until", 0) or 0) - time.time()))


def gear_bonus(player: Dict[str, Any], stat: str) -> int:
    key = player.get("weapon" if stat == "attack" else "armor")
    item = SHOP.get(key or "", {})
    return int(item.get(stat, 0))


def battle_event(ctx: commands.Context, player: Dict[str, Any]) -> str:
    opponents = [uid for uid in player_data.keys() if uid != str(ctx.author.id)]
    if not opponents:
        return "⚔️ You look for a fight, but no other players have entered The Pit yet. Invite someone with `!start`!"

    opp_id = random.choice(opponents)
    opponent = player_data[opp_id]

    my_attack = random.randint(1, 10) + int(player["level"]) + gear_bonus(player, "attack") - gear_bonus(opponent, "defense")
    their_attack = random.randint(1, 10) + int(opponent["level"]) + gear_bonus(opponent, "attack") - gear_bonus(player, "defense")
    my_attack = max(1, my_attack)
    their_attack = max(1, their_attack)

    player["in_combat_until"] = time.time() + BATTLE_COMBAT_SECONDS

    if my_attack >= their_attack:
        player["kills"] += 1
        player["streak"] += 1
        player["gold"] += 10
        levels = add_xp(player, 20)
        opponent["gold"] = max(0, opponent["gold"] - 5)
        opponent["streak"] = 0
        text = (
            f"⚔️ {ctx.author.mention} rolled **{my_attack}** vs <@{opp_id}>'s **{their_attack}** — "
            f"**{ctx.author.display_name} wins!** +10 gold, +20 XP, streak **{player['streak']}**."
        )
        if levels:
            text += f" 🎉 Level up! Now level **{player['level']}**."
        return text

    opponent["kills"] += 1
    opponent["streak"] += 1
    opponent["gold"] += 10
    add_xp(opponent, 20)
    player["gold"] = max(0, player["gold"] - 5)
    player["streak"] = 0
    return (
        f"⚔️ {ctx.author.mention} rolled **{my_attack}** vs <@{opp_id}>'s **{their_attack}** — "
        f"**<@{opp_id}> wins!** You lost 5 gold; your streak resets."
    )


def loot_event(player: Dict[str, Any]) -> str:
    loot = random.choice(LOOT_TABLE)
    player["loot"].append(loot)
    return f"🎁 You found loot: **{loot}** at `{player['coordinates'][0]}, {player['coordinates'][1]}`."


def pvp_zone_event(player: Dict[str, Any]) -> str:
    player["in_combat_until"] = time.time() + COMBAT_SECONDS
    return f"💀 You entered a **PVP zone** — you can't move for {COMBAT_SECONDS}s."


def random_event(player: Dict[str, Any]) -> str:
    event = random.choice(RANDOM_EVENTS)
    if event == "treasure":
        amount = random.randint(50, 150)
        player["gold"] += amount
        return f"💰 You found a treasure chest and earned **{amount} gold**!"
    if event == "bandits":
        damage = random.randint(10, 30)
        lost_gold = min(10, player["gold"])
        player["gold"] -= lost_gold
        player["xp"] = max(0, player["xp"] - 5)
        return f"🗡️ Bandits attacked you for **{damage} damage**! You lost {lost_gold} gold and 5 XP."
    item = random.choice(["Health Potion", "Diamond Sword", "Magic Ring"])
    player["loot"].append(item)
    return f"🏪 A mysterious shopkeeper sold you: **{item}**."


# --------------------------------------------------------------------------- #
# Bot setup
# --------------------------------------------------------------------------- #

intents = discord.Intents.default()
intents.message_content = True
bot = commands.Bot(command_prefix=PREFIX, intents=intents, help_command=None)


def embed(title: str, description: str = "", colour: discord.Colour = discord.Colour.dark_gold()) -> discord.Embed:
    return discord.Embed(title=title, description=description, colour=colour)


def player_embed(ctx: commands.Context, player: Dict[str, Any], title: str) -> discord.Embed:
    e = embed(title)
    e.set_thumbnail(url=ctx.author.display_avatar.url)
    e.add_field(name="Level", value=f"{player['level']} ({player['xp']}/{xp_to_next(player['level'])} XP)", inline=True)
    e.add_field(name="Gold", value=str(player["gold"]), inline=True)
    e.add_field(name="Kills", value=str(player["kills"]), inline=True)
    e.add_field(name="Streak", value=str(player["streak"]), inline=True)
    e.add_field(name="Coordinates", value=f"`{player['coordinates'][0]}, {player['coordinates'][1]}`", inline=True)
    weapon = SHOP.get(player.get("weapon") or "", {}).get("name", "none")
    armor = SHOP.get(player.get("armor") or "", {}).get("name", "none")
    e.add_field(name="Gear", value=f"Weapon: {weapon}\nArmor: {armor}", inline=False)
    e.set_footer(text=f"Items: {len(player['loot'])} · Prestige: {player['prestige']}")
    return e


# --------------------------------------------------------------------------- #
# Commands
# --------------------------------------------------------------------------- #

@bot.command(name="start")
async def start(ctx: commands.Context) -> None:
    """Enter The Pit (creates your save if you're new)."""
    player = get_player(ctx.author.id)
    await ctx.send(embed=player_embed(ctx, player, f"Welcome to The Hex0rb Pit, {ctx.author.display_name}!"))


@bot.command(name="stats", aliases=["profile", "p"])
async def stats(ctx: commands.Context) -> None:
    """Show your stats."""
    player = get_player(ctx.author.id)
    await ctx.send(embed=player_embed(ctx, player, f"{ctx.author.display_name}'s Stats"))


@bot.command(name="move", aliases=["m"])
@commands.cooldown(1, MOVE_COOLDOWN_SECONDS, commands.BucketType.user)
async def move(ctx: commands.Context, direction: str = "") -> None:
    """Move: !move north|south|east|west|northeast|northwest|southeast|southwest"""
    direction = direction.lower().strip()
    if direction not in DIRECTIONS:
        await ctx.send("Invalid direction! Use: north, south, east, west, northeast, northwest, southeast, southwest.")
        return

    player = get_player(ctx.author.id)
    if in_combat(player):
        await ctx.send(f"⚔️ {ctx.author.mention}, you are in combat for another **{combat_remaining(player)}s** and cannot move!")
        return

    dx, dy = DIRECTIONS[direction]
    player["coordinates"][0] += dx
    player["coordinates"][1] += dy

    lines = [f"🧭 {ctx.author.mention} moved to `{player['coordinates'][0]}, {player['coordinates'][1]}`."]
    roll = random.random()
    if roll < 0.25:
        lines.append(battle_event(ctx, player))
    elif roll < 0.45:
        lines.append(loot_event(player))
    elif roll < 0.55:
        lines.append(pvp_zone_event(player))
    elif roll < 0.75:
        lines.append(random_event(player))

    save_data()
    await ctx.send(embed=embed("The Pit", "\n".join(lines)))


@bot.command(name="shop")
async def shop(ctx: commands.Context) -> None:
    """List items you can buy."""
    e = embed("🛒 The Pit Shop", "Buy with `!buy <item>`")
    for key, item in SHOP.items():
        effect = ""
        if "attack" in item:
            effect = f"+{item['attack']} attack"
        elif "defense" in item:
            effect = f"+{item['defense']} defense"
        else:
            effect = "consumable"
        e.add_field(name=f"{item['name']} (`{key}`)", value=f"{item['cost']} gold · {effect}", inline=False)
    await ctx.send(embed=e)


@bot.command(name="buy")
async def buy(ctx: commands.Context, item_key: str = "") -> None:
    """Buy an item from the shop: !buy iron_sword"""
    key = item_key.lower().strip()
    if key not in SHOP:
        await ctx.send(f"Unknown item. Check `{PREFIX}shop` for item keys.")
        return
    item = SHOP[key]
    player = get_player(ctx.author.id)
    if player["gold"] < item["cost"]:
        await ctx.send(f"You need **{item['cost']} gold** for {item['name']} — you have {player['gold']}.")
        return
    player["gold"] -= item["cost"]
    if item["type"] == "weapon":
        player["weapon"] = key
        msg = f"Bought and equipped **{item['name']}** (+{item['attack']} attack)."
    elif item["type"] == "armor":
        player["armor"] = key
        msg = f"Bought and equipped **{item['name']}** (+{item['defense']} defense)."
    else:
        player["loot"].append(item["name"])
        msg = f"Bought **{item['name']}** and added it to your items."
    save_data()
    await ctx.send(msg)


@bot.command(name="inventory", aliases=["inv", "items"])
async def inventory(ctx: commands.Context) -> None:
    """Show your items."""
    player = get_player(ctx.author.id)
    loot = player.get("loot") or []
    counts: Dict[str, int] = {}
    for entry in loot:
        counts[entry] = counts.get(entry, 0) + 1
    if counts:
        listed = "\n".join(f"• {name} ×{count}" for name, count in sorted(counts.items()))
    else:
        listed = "_Empty — go find some loot!_"
    e = embed(f"🎒 {ctx.author.display_name}'s Inventory", listed)
    e.add_field(name="Gold", value=str(player["gold"]))
    await ctx.send(embed=e)


@bot.command(name="leaderboard", aliases=["lb", "top"])
async def leaderboard(ctx: commands.Context) -> None:
    """Top 10 players by kills."""
    if not player_data:
        await ctx.send("No players yet — be the first with `!start`!")
        return
    ranked = sorted(
        player_data.items(),
        key=lambda kv: (int(kv[1].get("kills", 0)), int(kv[1].get("level", 1)), int(kv[1].get("gold", 0))),
        reverse=True,
    )[:10]
    lines = []
    for rank, (uid, p) in enumerate(ranked, start=1):
        lines.append(f"**{rank}.** <@{uid}> — {p.get('kills', 0)} kills · Lv {p.get('level', 1)} · {p.get('gold', 0)} gold")
    await ctx.send(embed=embed("🏆 The Pit Leaderboard", "\n".join(lines)))


@bot.command(name="help", aliases=["h", "commands"])
async def help_command(ctx: commands.Context) -> None:
    """Show all commands."""
    e = embed("📖 The Hex0rb Pit — Commands")
    e.add_field(name=f"{PREFIX}start", value="Enter The Pit / create your save", inline=False)
    e.add_field(name=f"{PREFIX}stats", value="Show your level, gold, kills, XP, gear, coordinates", inline=False)
    e.add_field(name=f"{PREFIX}move <direction>", value="Move on the grid and trigger a random event (battle, loot, PvP zone, treasure…)", inline=False)
    e.add_field(name=f"{PREFIX}shop", value="List shop items", inline=False)
    e.add_field(name=f"{PREFIX}buy <item>", value="Buy an item (weapons/armor auto-equip)", inline=False)
    e.add_field(name=f"{PREFIX}inventory", value="Show your items", inline=False)
    e.add_field(name=f"{PREFIX}leaderboard", value="Top 10 players by kills", inline=False)
    e.set_footer(text="Events: 25% battle · 20% loot · 10% PvP zone · 20% random event · 25% nothing")
    await ctx.send(embed=e)


# --------------------------------------------------------------------------- #
# Events / lifecycle
# --------------------------------------------------------------------------- #

@tasks.loop(seconds=AUTOSAVE_SECONDS)
async def periodic_save() -> None:
    save_data()


@bot.event
async def on_ready() -> None:
    load_data()
    if not periodic_save.is_running():
        periodic_save.start()
    print(f"Logged in as {bot.user} (id: {bot.user.id if bot.user else '?'})")


@bot.event
async def on_command_error(ctx: commands.Context, error: commands.CommandError) -> None:
    if isinstance(error, commands.CommandOnCooldown):
        await ctx.send(f"⏳ Slow down — try again in {error.retry_after:.1f}s.")
    elif isinstance(error, commands.MissingRequiredArgument):
        await ctx.send(f"Missing argument `{error.param.name}`. Try `{PREFIX}help`.")
    elif isinstance(error, commands.CommandNotFound):
        return
    else:
        print(f"Command error in '{ctx.command}': {error!r}", file=sys.stderr)
        await ctx.send("Something went wrong running that command.")


async def close_bot() -> None:
    save_data()
    await bot.close()


def main() -> int:
    token = os.environ.get("DISCORD_TOKEN", "").strip()
    if not token:
        print(
            "DISCORD_TOKEN is not set.\n"
            "  1. Create a bot at https://discord.com/developers/applications and copy its token.\n"
            "  2. Enable the 'Message Content Intent' under Bot -> Privileged Gateway Intents.\n"
            "  3. Set the env var:  PowerShell: $env:DISCORD_TOKEN = \"...\"   |   bash: export DISCORD_TOKEN=\"...\"\n"
            "  4. Run: python bot.py",
            file=sys.stderr,
        )
        return 1
    try:
        bot.run(token)
    except KeyboardInterrupt:
        save_data()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

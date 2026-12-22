import discord
from discord.ext import commands, tasks
import random
import json

# Set up the bot
intents = discord.Intents.default()
intents.message_content = True
bot = commands.Bot(command_prefix='!', intents=intents)

# Player database stored in a JSON file
player_data = {}

# Load player data
def load_data():
    global player_data
    try:
        with open('players.json', 'r') as f:
            player_data = json.load(f)
    except FileNotFoundError:
        player_data = {}

# Save player data
def save_data():
    with open('players.json', 'w') as f:
        json.dump(player_data, f, indent=4)

# Default stats for new players
def create_player(user_id):
    return {
        "level": 1,
        "gold": 100,
        "xp": 0,
        "kills": 0,
        "prestige": 0,
        "streak": 0,
        "loot": [],
        "coordinates": [0, 0],  # Starting coordinates (x, y)
        "in_combat": False
    }

# Get player data or create new player
def get_player(user_id):
    if user_id not in player_data:
        player_data[user_id] = create_player(user_id)
        save_data()
    return player_data[user_id]

# Command to start or check player stats
@bot.command()
async def start(ctx):
    player = get_player(ctx.author.id)
    await ctx.send(f"{ctx.author.name}, welcome to The Hex0rb Pit! Your stats are:\nLevel: {player['level']}\nGold: {player['gold']}\nKills: {player['kills']}\nXP: {player['xp']}\nCoordinates: {player['coordinates']}")

# Movement system: Move around in the world (2D grid)
@bot.command()
async def move(ctx, direction: str):
    player = get_player(ctx.author.id)

    if player["in_combat"]:
        await ctx.send(f"{ctx.author.name}, you are currently in combat and cannot move!")
        return

    # Directions (up, down, left, right, diagonals)
    direction_map = {
        "north": [0, 1],
        "south": [0, -1],
        "east": [1, 0],
        "west": [-1, 0],
        "northeast": [1, 1],
        "northwest": [-1, 1],
        "southeast": [1, -1],
        "southwest": [-1, -1]
    }

    if direction.lower() not in direction_map:
        await ctx.send("Invalid direction! Use: north, south, east, west, northeast, northwest, southeast, southwest.")
        return

    # Update player position
    move = direction_map[direction.lower()]
    player["coordinates"][0] += move[0]
    player["coordinates"][1] += move[1]

    # Check for events or battles at new location
    event = random.choice([None, "battle", "loot", "pvp_zone", "event"])
    if event == "battle":
        await battle_event(ctx, player)
    elif event == "loot":
        await loot_event(ctx, player)
    elif event == "pvp_zone":
        await pvp_zone(ctx, player)
    elif event == "event":
        await random_event(ctx, player)

    save_data()
    await ctx.send(f"{ctx.author.name} moved to coordinates {player['coordinates']}.")

# Random combat event
async def battle_event(ctx, player):
    opponent = random.choice(list(player_data.values()))
    if opponent == player:
        return  # Prevent player from fighting themselves
    player2 = opponent
    await ctx.send(f"{ctx.author.name} encountered a battle with another player!")

    # Simulate a battle
    player1_attack = random.randint(1, 10) + player["level"]
    player2_attack = random.randint(1, 10) + player2["level"]

    if player1_attack > player2_attack:
        player["kills"] += 1
        player["gold"] += 10
        player["xp"] += 20
        player2["gold"] -= 5
        result = f"{ctx.author.name} wins the battle!"
    else:
        player2["kills"] += 1
        player2["gold"] += 10
        player2["xp"] += 20
        player["gold"] -= 5
        result = f"{ctx.author.name} lost the battle!"

    save_data()
    await ctx.send(result)

# Loot event
async def loot_event(ctx, player):
    loot_items = ['Iron Sword', 'Diamond Armor', 'Health Potion', 'Speed Potion']
    loot = random.choice(loot_items)
    player["loot"].append(loot)
    save_data()
    await ctx.send(f"{ctx.author.name} found loot: {loot} at coordinates {player['coordinates']}.")

# PVP Zone event
async def pvp_zone(ctx, player):
    await ctx.send(f"{ctx.author.name} has entered a PVP zone! You are now vulnerable to attacks from other players.")

# Random world event
async def random_event(ctx, player):
    event_choices = ["treasure", "bandits", "mysterious shop"]
    event = random.choice(event_choices)

    if event == "treasure":
        treasure_amount = random.randint(50, 150)
        player["gold"] += treasure_amount
        await ctx.send(f"{ctx.author.name} found a treasure chest and earned {treasure_amount} gold!")
    elif event == "bandits":
        damage = random.randint(10, 30)
        player["gold"] -= 10
        player["xp"] -= 5
        await ctx.send(f"{ctx.author.name} was attacked by bandits and lost {damage} health! You also lost 10 gold.")
    elif event == "mysterious shop":
        shop_items = ["Health Potion", "Diamond Sword", "Magic Ring"]
        item = random.choice(shop_items)
        player["loot"].append(item)
        await ctx.send(f"{ctx.author.name} visited a mysterious shop and bought: {item}")

# Command to check player stats
@bot.command()
async def stats(ctx):
    player = get_player(ctx.author.id)
    await ctx.send(f"{ctx.author.name}'s Stats:\nLevel: {player['level']}\nGold: {player['gold']}\nKills: {player['kills']}\nXP: {player['xp']}\nCoordinates: {player['coordinates']}")

# Event to periodically save data
@tasks.loop(seconds=300)
async def periodic_save():
    save_data()

@bot.event
async def on_ready():
    load_data()
    periodic_save.start()
    print(f'Logged in as {bot.user}')

# Start the bot
bot.run('YOUR_BOT_TOKEN')

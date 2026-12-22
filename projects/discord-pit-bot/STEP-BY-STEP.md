# The Hex0rb Pit — Step-by-Step

## Prerequisites

| Requirement | Version | Notes |
| --- | --- | --- |
| Python | 3.10+ | [python.org](https://www.python.org/downloads/) — tick "Add python.exe to PATH" |
| `discord.py` | 2.4+ | `pip install -r requirements.txt` |
| Discord account + a server you can add bots to | — | You need "Manage Server" permission |
| A Discord application/bot | — | Created below (free) |

---

## 1. Create the Discord bot

1. Go to https://discord.com/developers/applications → **New Application** → name it (e.g. `Hex0rb Pit`) → Create.
2. Left sidebar → **Bot**:
   - Click **Reset Token** → copy the token (you'll set it as `DISCORD_TOKEN`).
   - Under **Privileged Gateway Intents**, enable **Message Content Intent** → Save Changes. (Without this, commands won't be read.)
3. Left sidebar → **OAuth2 → URL Generator**:
   - Scopes: `bot`
   - Bot permissions: `Send Messages`, `Embed Links`, `Read Message History`
   - Open the generated URL, pick your server, Authorize.

## 2. Install and run

```powershell
cd "projects\discord-pit-bot"
pip install -r requirements.txt

# PowerShell
$env:DISCORD_TOKEN = "paste-your-token-here"
python bot.py
```

macOS/Linux:

```bash
export DISCORD_TOKEN="paste-your-token-here"
python bot.py
```

You should see:

```text
Logged in as Hex0rb Pit#1234 (id: ...)
```

## 3. Play

In your Discord server:

```text
!start
!move north
!move east
!stats
!shop
!buy iron_sword
!inventory
!leaderboard
!help
```

- `!start` once to create your save.
- Keep moving to trigger events; you may get locked in combat for 30–60 s after a battle or PvP zone.
- `players.json` is created next to `bot.py` and updated on every action.

## 4. Test checklist

- [ ] `!start` replies with an embed showing Level 1, 100 gold, `[0, 0]`
- [ ] `!move north` changes coordinates to `[0, 1]`
- [ ] Invalid direction → error message
- [ ] `!move` twice quickly → cooldown message
- [ ] `!shop` lists 4 items; `!buy iron_sword` with 100 gold succeeds and deducts 50
- [ ] `!stats` shows weapon: Iron Sword
- [ ] Second player `!start`s; moving triggers a battle mentioning both players
- [ ] `!leaderboard` shows both players
- [ ] Restart the bot → stats are still there

## 5. Host it 24/7 (optional)

| Option | Notes |
| --- | --- |
| Your own PC | Keep the terminal open; use a `.bat`/systemd service |
| Raspberry Pi / old laptop | Same as PC, low power |
| Free/cheap VPS | e.g. a small Linux VPS with `systemd` or `screen`/`tmux` |
| Docker | Wrap `python bot.py` with `DISCORD_TOKEN` env var and a volume for `players.json` |

Example `systemd` unit (`/etc/systemd/system/hex0rb-pit.service`):

```ini
[Unit]
Description=Hex0rb Pit Discord bot
After=network.target

[Service]
WorkingDirectory=/opt/hex0rb-pit
Environment=DISCORD_TOKEN=your-token-here
ExecStart=/usr/bin/python3 bot.py
Restart=always

[Install]
WantedBy=multi-user.target
```

> Don't put the real token in a file you commit. Use an env file with restricted permissions or a secret manager.

## 6. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `DISCORD_TOKEN is not set` | Env var not set in this terminal | Set it in the same terminal before `python bot.py` |
| Bot online but ignores commands | Message Content Intent off | Developer portal → Bot → enable **Message Content Intent** |
| `Improper token has been passed` | Wrong/regenerated token | Copy the current token from the Bot page again |
| `discord.errors.PrivilegedIntentsRequired` | Intent not enabled in portal | Enable it and restart |
| `ModuleNotFoundError: discord` | Requirements not installed | `pip install -r requirements.txt` (check you're in the right Python) |
| Bot can't send embeds/messages | Missing permissions | Re-invite with Send Messages + Embed Links |
| Commands work in DMs but not server | Bot lacks channel access | Check channel permissions for the bot role |
| `players.json` missing | Created on first `!start`/`!move` | Normal until someone plays |
| Old save from original bot crashes | Old schema (`in_combat` bool) | Handled automatically — old `in_combat: true` converts to a 60 s timer |

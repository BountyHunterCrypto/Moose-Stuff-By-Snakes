# Discord Archive Toolkit — Step-by-Step

Two independent setups. Do Part A for chat backups, Part B for favorite GIFs.

## Prerequisites

| Requirement | Version | Install |
| --- | --- | --- |
| PowerShell | 5.1+ (Windows) | Built into Windows |
| Python | 3.9+ (3.12+ recommended) | [python.org](https://www.python.org/downloads/) — tick "Add python.exe to PATH" |
| DiscordChatExporter CLI | Latest release | [releases page](https://github.com/Tyrrrz/DiscordChatExporter/releases) → `DiscordChatExporter.Cli.*.zip` (or `winget install Tyrrrz.DiscordChatExporter.CLI`) |
| .NET runtime | 8/9 (only if the DCE build isn't self-contained) | [dotnet.microsoft.com/download](https://dotnet.microsoft.com/download) |
| A Discord token | — | Bot token (recommended) or user token — see below |

---

## Part A — Chat backups with DCE Backup

### A1. Install DiscordChatExporter CLI

1. Download `DiscordChatExporter.Cli.*.zip` from the [releases page](https://github.com/Tyrrrz/DiscordChatExporter/releases).
2. Extract it somewhere permanent, e.g. `C:\Tools\DiscordChatExporter\`.
3. Confirm `DiscordChatExporter.Cli.exe` is inside (run `.\DiscordChatExporter.Cli.exe` to see the command list).

### A2. Get a token

- **Bot token (recommended for server channels you administer):**
  1. Go to https://discord.com/developers/applications → **New Application** → **Bot** → **Reset Token** → copy it.
  2. Invite the bot to your server with **View Channels** + **Read Message History** (OAuth2 URL Generator → `bot` scope → permissions `66560`).
- **User token:** DCE's CLI has a built-in guide: `.\DiscordChatExporter.Cli.exe guide`. It explains how to copy your own token from the browser. **Warning:** automating a user account is against Discord ToS and can get it banned — only export your own data and accept the risk.

Set it in your terminal for the session (never save it in a file inside the repo):

```powershell
$env:DISCORD_TOKEN = 'paste-token-here'
```

### A3. Create your config

```powershell
cd "projects\discord-archive-toolkit\dce-backup"
Copy-Item config.example.json config.json
notepad config.json
```

Edit `config.json`:

```json
{
  "dcePath": "C:\\Tools\\DiscordChatExporter\\DiscordChatExporter.Cli.exe",
  "outputRoot": "./exports",
  "defaultFormat": "HtmlDark",
  "targets": [
    { "name": "my-server", "type": "guild", "id": "111111111111111111", "media": true, "includeThreads": "all", "enabled": true },
    { "name": "announcements", "type": "channel", "id": "222222222222222222", "format": "Json", "enabled": true }
  ]
}
```

**How to get IDs:** Discord → User Settings → Advanced → enable **Developer Mode** → right-click the server or channel → **Copy Server ID** / **Copy Channel ID**.

Leave `dcePath` empty to auto-detect (PATH or a `DiscordChatExporter.Cli*` folder near the script).

### A4. Preview, then run

```powershell
# Preview the commands (token shown as <TOKEN>, nothing runs)
.\Export-DiscordBackup.ps1 -DryRun

# Full export
.\Export-DiscordBackup.ps1

# Later: only messages newer than the last successful run
.\Export-DiscordBackup.ps1 -Incremental
```

What you get:

```text
exports/
├── my-server/                    # guild export (DCE writes channel files here)
├── announcements/
│   ├── announcements.json        # full export
│   └── announcements_delta_20261222-061232.json   # incremental delta
├── state.json                    # last successful run per target
└── index.md                      # summary table of runs
```

Open any `.html` export in a browser — it's self-contained and works offline.

### A5. Schedule it (optional)

Run weekly incremental backups with Task Scheduler:

```powershell
$action = New-ScheduledTaskAction -Execute "pwsh.exe" `
  -Argument '-NoProfile -File "C:\path\to\Export-DiscordBackup.ps1" -Incremental' `
  -WorkingDirectory "C:\path\to\dce-backup"
$trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Sunday -At 3am
Register-ScheduledTask -TaskName "DiscordBackup" -Action $action -Trigger $trigger
```

> The scheduled task needs the token in its environment: set a **user** environment variable `DISCORD_TOKEN` (System Properties → Environment Variables) or store it in Windows Credential Manager and read it in a wrapper. Don't put the token in the task arguments.

### A6. Useful variations

| Want | Do |
| --- | --- |
| Export all DMs | Add `{ "name": "dms", "type": "dm", "enabled": true }` |
| Everything the token can see | `{ "name": "all", "type": "all", "enabled": true }` |
| Plain text instead of HTML | `"format": "PlainText"` (or `Csv`, `Json`, `HtmlLight`) |
| Date range only | `"after": "2026-01-01T00:00:00Z", "before": "2026-02-01T00:00:00Z"` |
| Skip voice channels | `"includeVc": false` |
| Split huge channels | `"partition": "20mb"` |
| Force a full re-export | `.\Export-DiscordBackup.ps1 -ResetState` |

### A7. Troubleshooting (Part A)

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `DiscordChatExporter.Cli.exe not found` | `dcePath` wrong / not extracted | Set `dcePath` to the full path of the `.exe`, or extract next to the script |
| "You must install .NET" when running DCE | Framework-dependent build | Install the .NET runtime or grab a self-contained release zip |
| `No Discord token` | Env var not set in this terminal | `$env:DISCORD_TOKEN = '...'` in the same session |
| DCE exits non-zero | Bad token, missing permissions, rate limit, wrong ID | Run the printed DCE command manually (with token) to see DCE's error; check bot has Read Message History |
| `--after` shows a local date string | Old state from an earlier version | Delete `exports/state.json` or let the wrapper rewrite it on the next run |
| Export is empty | Bot can't see the channel, or `--after` is newer than all messages | Check channel permissions; run without `-Incremental` |
| 401 Unauthorized | Token expired/rotated | Generate a new token and update the env var |

---

## Part B — Favorites GIF downloader

### B1. Copy your favorites data from Discord

1. Open Discord in a desktop browser (Chrome/Edge/Firefox) and log in.
2. Press **F12** → **Network** tab.
3. Refresh the page with **Ctrl+R**.
4. Open the GIF picker (emoji button in the chat box) → **Favorites** tab.
5. In the Network list find the request named **`2`** (filter by `favorites` or look for a request whose name is `2`; it may show as `{;}2`). Click it → **Response** tab.
6. Copy the whole response body — it looks like:
   ```json
   {"settings":"<a very long base64 string>"}
   ```
   (If you don't see it, refresh again and reopen the Favorites tab.)
7. Paste it into a file named **`data.json`** in a folder of your choice.

### B2. Run the downloader

```powershell
cd "projects\discord-archive-toolkit\gif-downloader"

# Preview what would be downloaded (no network writes)
python .\discord_favorites_downloader.py -i "C:\path\to\data.json" --dry-run

# Download
python .\discord_favorites_downloader.py -i "C:\path\to\data.json" -o downloads
```

Or simply put `data.json` in the current folder and run `python .\discord_favorites_downloader.py`.

Output:

```text
downloads/
├── gif/          # *.gif
├── mp4/          # *.mp4, *.webm, *.mov
├── img/          # *.png, *.jpg, *.webp
├── other/        # unknown types
├── manifest.json # url → file, size, sha256, content type
└── failed.txt    # only if something failed
```

### B3. Options

| Flag | Default | What it does |
| --- | --- | --- |
| `-i, --input` | current folder | Input file or folder (`data.json`, `data.txt`, URL list, old favorites JSON) |
| `-o, --output` | `downloads` | Output folder |
| `-c, --concurrency` | `6` | Parallel downloads |
| `--delay` | `0.15` | Min seconds between requests to the same domain |
| `--timeout` | `30` | Per-request timeout (seconds) |
| `--retries` | `2` | Retries for 429/5xx/network errors |
| `--max-bytes` | 200 MB | Skip larger files |
| `--limit` | `0` (all) | Only process first N URLs |
| `--dry-run` | off | Print candidates without downloading |

### B4. Troubleshooting (Part B)

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `Could not find any URLs in the input` | Copied the wrong request or partial response | Redo B1; make sure the JSON has a `settings` key with the full base64 string |
| `No input file found` | Running from a folder without `data.json` | Pass `-i <path>` or `cd` into the folder containing `data.json` |
| Many `HTTP 404` / `410` failures | Discord proxy links expired or original media deleted | Normal for old favorites; re-copy fresh data from Discord and re-run — existing files are skipped |
| `HTTP 429` failures | Too many requests at once | Lower `-c 2` and raise `--delay 0.5` |
| Some Tenor links fail | Page layout changed | Most direct `.gif/.mp4` links still work; the page-scrape fallback may need updating |
| Python not recognized | Not on PATH | Reinstall Python with "Add to PATH" or use `py .\discord_favorites_downloader.py` |

---

## Part C — DiscordMate extension (what to do with it)

Nothing to install for this toolkit. If you still want the extension: only install from the official Chrome Web Store listing, review its permissions, and treat it as untrusted closed-source software. The open-source DCE + wrapper covers the same export job. See [`research/sources.md`](research/sources.md).

---

## Testing checklist

- [ ] `.\Export-DiscordBackup.ps1 -DryRun` prints commands with `<TOKEN>` and exits 0
- [ ] A real full export of one channel produces an openable `.html`/`.json`
- [ ] `-Incremental` creates a `*_delta_*` file and does not overwrite the full export
- [ ] `exports/index.md` and `exports/state.json` exist after a run
- [ ] `python .\discord_favorites_downloader.py --help` works with no `pip install`
- [ ] `--dry-run` on your real `data.json` lists candidate URLs
- [ ] A real run writes files into `downloads/{gif,mp4,img}/` and `manifest.json`
- [ ] Neither `config.json` (with a token) nor `exports/` is committed to git

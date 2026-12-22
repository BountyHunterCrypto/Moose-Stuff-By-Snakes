# Discord Archive Toolkit — How It Works

Two independent pipelines that both turn Discord data into files on disk.

## Architecture

```text
PIPELINE A — Chat backups (dce-backup/)
┌──────────────┐   ┌───────────────────────────┐   ┌──────────────────────┐   ┌──────────────────┐
│ config.json  │──▶│ Export-DiscordBackup.ps1  │──▶│ DiscordChatExporter  │──▶│ exports/<name>/  │
│ + token env  │   │ (targets, state, deltas)  │   │ .Cli.exe (the engine)│   │ .html/.json/...  │
└──────────────┘   └───────────────────────────┘   └──────────────────────┘   └──────────────────┘
                              │                                                         │
                              ├──▶ exports/state.json  (last successful run per target)│
                              └──▶ exports/index.md    (summary table)                  │
                                                                                        ▼
PIPELINE B — Favorites GIFs (gif-downloader/)                                    exports/<name>/media/

┌──────────────┐   ┌──────────────────────────────┐   ┌─────────────────┐   ┌──────────────────────┐
│ data.json    │──▶│ discord_favorites_downloader │──▶│ HTTP GET + retry│──▶│ downloads/{gif,mp4,  │
│ (base64      │   │ decode → regex URLs →        │   │ sniff extension │   │  img,other}/         │
│  protobuf)   │   │ candidates → resolve pages   │   │ atomic write    │   │ manifest.json        │
└──────────────┘   └──────────────────────────────┘   └─────────────────┘   └──────────────────────┘
```

---

## Pipeline A — DCE Backup wrapper

### What DiscordChatExporter does (the engine)

`DiscordChatExporter.Cli.exe` (from [Tyrrrz/DiscordChatExporter](https://github.com/Tyrrrz/DiscordChatExporter)) talks to Discord's API with your token and writes channel history to HTML/JSON/CSV/TXT. It handles pagination, markdown, attachments, threads, date ranges, and partitioning. The wrapper doesn't reimplement any of that — it orchestrates it.

### What the wrapper adds (`Export-DiscordBackup.ps1`)

| Problem with raw DCE | What the wrapper does |
| --- | --- |
| One command per channel/guild, flags memorized each time | `config.json` lists named targets; one command runs them all |
| No "since last time" support | `-Incremental` reads `state.json`, passes `--after <lastRun>`, writes delta files instead of overwriting |
| Token typed on every command line | Reads `$env:DISCORD_TOKEN` (or `-Token`); never writes it to disk; redacts it in `-DryRun` |
| Output scattered | Each target gets `exports/<name>/`; an `exports/index.md` summarizes runs |
| Hard to preview | `-DryRun` prints every command with `<TOKEN>` redacted |

### Config → command mapping

| Config field (`targets[]`) | DCE flag | Notes |
| --- | --- | --- |
| `type: "guild"` + `id` | `exportguild -g <id>` | Output is a directory (`exports/<name>/` or `delta_<timestamp>/`) |
| `type: "channel"` + `id` | `export -c <id>` | Output file `exports/<name>/<name>.<ext>` or `<name>_delta_<stamp>.<ext>` |
| `type: "dm"` | `exportdm` | All DMs |
| `type: "all"` | `exportall` | Everything the token can see |
| `format` | `-f` | `HtmlDark`, `HtmlLight`, `PlainText`, `Json`, `Csv` (extension mapped automatically) |
| `after` / `before` | `--after` / `--before` | ISO 8601; `after` is overridden by incremental state |
| `includeThreads` | `--include-threads` | `none`, `active`, `all` |
| `includeVc: false` | `--include-vc false` | Voice channels excluded |
| `media: true` | `--media` | Downloads attachments/avatars next to the export |
| `reuseMedia: true` | `--reuse-media` | Requires `media: true`; only helps for non-delta exports |
| `partition` | `-p` | e.g. `1000` messages or `20mb` per file |
| `filter` | `--filter` | DCE message filter syntax (e.g. `from:name has:image`) |
| `locale` | `--locale` | Date formatting locale |
| `enabled: false` | — | Target skipped |

### State & incremental logic

1. Before running a target, the wrapper looks up `state.json["<type>/<name>"].lastRun`.
2. If `-Incremental` and a `lastRun` exists: `after = lastRun`, `isDelta = true`. Output goes to a timestamp-suffixed delta file/folder so the previous full export is preserved.
3. After DCE exits `0`, `lastRun` is set to the UTC time the run **started** (so messages arriving during the export aren't missed).
4. If DCE exits non-zero, state is not updated and the run counts as a failure (script exits `1`).
5. `-ResetState` deletes `state.json` → next run is a full export again.

> `ConvertFrom-Json` in PowerShell 7 parses ISO date strings into `[datetime]` objects; the wrapper normalizes them back to UTC ISO 8601 (`yyyy-MM-ddTHH:mm:ssZ`) so DCE always gets an unambiguous timestamp.

### Token handling

- Order: `-Token` parameter → `$env:DISCORD_TOKEN`.
- Never written to config, state, or index.
- `-DryRun` replaces the token value with `<TOKEN>` in printed commands.
- Note: passing `-t` to DCE puts the token on the child process command line briefly (standard DCE behavior).

---

## Pipeline B — Favorites GIF Downloader (remake)

### Data flow

1. **Input** — `load_input()` accepts:
   - `{"settings": "<base64 protobuf>"}` (current Discord format, `data.json`)
   - raw base64 text (`data.txt`)
   - `{"<id>": {"src": "https://..."}}` (old `discord-favorite-gifs.json`)
   - `{"urls": [...]}`, a JSON list of URLs, or a plain text list (one URL per line)
   - a folder (auto-finds `data.json` / `data.txt` / `input.json` / `input.txt` / `discord-favorite-gifs.json`)
2. **Decode** — flexible base64 (standard or URL-safe, whitespace tolerated, padding restored). Falls back to raw text.
3. **Extract** — regex `https?://[^\s"'<>\]\)\x00-\x1f]+` over a latin-1 view of the bytes, then `clean_url()`: HTML-unescape, fix `\/`, strip trailing punctuation, add `https:` to protocol-relative URLs, repair malformed Discord proxy prefixes like `https://images-ext-1.discordapp.net/https://media.tenor.com/...`. Deduped, order preserved.
4. **Candidates** — `candidates_for(url)` builds direct-download guesses before falling back to the original URL:
   - Discord proxy (`images-ext-*.discordapp.net/external/<encoded>/...`) → URL-decode up to 3 times
   - Tenor `tenor.com/view/<slug>-<id>` → `media.tenor.com/<id>.mp4|.gif`, `c.tenor.com/<id>.gif`
   - Giphy `giphy.com/gifs/<slug>-<id>` → `media.giphy.com/media/<id>/giphy.gif|mp4`, `i.giphy.com/<id>.gif`
   - Imgur `imgur.com/<id>` → `i.imgur.com/<id>.{gif,mp4,jpg,png,webp}`
5. **Download** — thread pool (`--concurrency`, default 6). Per-domain minimum delay (`--delay`, default 0.15 s) with a thread-safe `RateLimiter`. Retries on 429/5xx/network errors with exponential backoff and `Retry-After` support; 4xx like 404 fails fast.
6. **Tenor/Giphy fallback** — if all static candidates fail, the page HTML is fetched and scanned for direct `media*.tenor.com` / `giphy.com` media URLs (prefers mp4 > gif > webm > webp).
7. **Save** — extension comes from **magic bytes** first (GIF/PNG/JPEG/WebP/MP4/WebM), then `Content-Type`, then URL suffix. Files are written atomically (`.part` → rename) into `downloads/{gif,mp4,img,other}/<stem>_<sha1(url)[:8]><ext>`. Existing files are skipped.
8. **Report** — `downloads/manifest.json` (source URL, file, bytes, SHA-256, content type, final URL, skipped flag, stats) and `downloads/failed.txt` if anything failed.

### Improvements over the original

| Original (womblee v2) | This remake |
| --- | --- |
| Requires `pip install httpx` | **Stdlib only** — runs with plain Python 3.9+ |
| Only `data.json` with `{"settings": ...}` | Also raw base64, old favorites JSON, URL lists, folders, plain text |
| `downloads/gif` `mp4` `img` by content-type/URL | Same folders + **magic-byte sniffing** so mislabeled files get the right extension |
| Sequential URL resolution loop | Resolver folded into per-URL candidates; page-scrape fallback for Tenor/Giphy |
| Retries: none (429 = failed) | Backoff retries + `Retry-After` |
| No dry run / limits | `--dry-run`, `--limit`, `--max-bytes`, `--timeout`, `--retries`, `--delay`, `--concurrency` |
| Logs + stats JSON | `manifest.json` with SHA-256 + `failed.txt` |
| Non-atomic writes | `.part` file then atomic rename |
| Broken-bar characters in progress output (encoding issues) | Plain ASCII progress lines |
| URLs fixed by a regex hack | `clean_url()` handles proxy prefixes, HTML entities, protocol-relative links |

### Verification done

- `--help` runs clean.
- Dry run against synthetic protobuf (`settings` base64 with direct, proxy-encoded, malformed-proxy, Tenor page, and plain URLs) extracted 5 unique URLs and printed candidates correctly.
- End-to-end download against a local HTTP server: valid file saved to `gif/test_<hash>.gif`, 404 recorded in `failed.txt`, `manifest.json` written.

---

## Project layout

```text
discord-archive-toolkit/
├── README.md
├── POSSIBILITIES.md
├── HOW-IT-WORKS.md
├── STEP-BY-STEP.md
├── research/
│   └── sources.md              # the three original links + status
├── dce-backup/
│   ├── Export-DiscordBackup.ps1  # wrapper (PowerShell 5.1+)
│   ├── config.example.json       # copy to config.json
│   └── README.md
└── gif-downloader/
    ├── discord_favorites_downloader.py  # remake (stdlib only)
    └── README.md
```

## Configuration & secrets

| Setting | Where | Secret? | Notes |
| --- | --- | --- | --- |
| Discord token | `DISCORD_TOKEN` env var or `-Token` | **Yes** | Never in config/state/index; rotate if leaked |
| Webhook/DCE path | `config.json` → `dcePath` | No | Auto-detected if blank |
| Target IDs | `config.json` | No | Enable Developer Mode → right-click → Copy ID |
| Output location | `config.json` → `outputRoot` | No | Relative to config file |
| State | `exports/state.json` | No | Delete or `-ResetState` to force full export |

## Limitations & known issues

- Wrapper is PowerShell-only (Windows). The DCE engine itself is cross-platform.
- `exportguild`/`exportdm`/`exportall` output file naming is decided by DCE; the wrapper only chooses the folder.
- The wrapper does not merge delta exports into the full export (DCE has no merge feature) — deltas are separate files by design.
- GIF downloader cannot download from private/expired signed URLs that have already rotated; those go to `failed.txt`.
- Discord's favorites payload is not a documented API; a format change may require updating the regex/resolver.
- Discord ToS: user-token automation can get accounts banned — prefer bot tokens for server exports.

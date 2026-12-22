# Discord Favorites GIF Downloader (remake)

A dependency-free remake of [womblee/discord-favorite-gif-downloader](https://github.com/womblee/discord-favorite-gif-downloader) (original repo is now 404; see [`../research/sources.md`](../research/sources.md)).

## Why the remake

- **No `pip install`** — Python 3.9+ standard library only (original needed `httpx`).
- **More input formats** — `{"settings": "<base64>"}`, raw base64, old favorites JSON, URL lists, plain text, folders.
- **Better resolution** — Discord proxy decoding, Tenor/Giphy/Imgur direct candidates, plus a page-scrape fallback.
- **Correct extensions** — sniffed from magic bytes, then content type, then URL.
- **Reliable** — retries with backoff/`Retry-After`, per-domain rate limiting, atomic writes, skip-existing.
- **Accountable** — `manifest.json` with SHA-256 per file, `failed.txt`, `--dry-run`.

## Usage

```powershell
# data.json = {"settings": "<base64 copied from Discord Network tab -> request '2' -> Response>"}
python discord_favorites_downloader.py -i data.json -o downloads

# Preview only
python discord_favorites_downloader.py -i data.json --dry-run

# Plain URL list also works
python discord_favorites_downloader.py -i urls.txt -o downloads
```

| Flag | Default | What it does |
| --- | --- | --- |
| `-i, --input` | current folder | Input file or folder |
| `-o, --output` | `downloads` | Output folder |
| `-c, --concurrency` | `6` | Parallel downloads |
| `--delay` | `0.15` | Min seconds between requests to one domain |
| `--timeout` | `30` | Per-request timeout (s) |
| `--retries` | `2` | Retries for 429/5xx/network errors |
| `--max-bytes` | `209715200` | Skip files bigger than this |
| `--limit` | `0` | Process only the first N URLs |
| `--dry-run` | off | Show candidates, download nothing |

## Output

```text
downloads/
├── gif/  mp4/  img/  other/
├── manifest.json
└── failed.txt      # only if something failed
```

## Verified

- Synthetic `data.json` dry run: 5 unique URLs extracted; proxy-encoded and malformed-proxy URLs resolved.
- Local HTTP server test: `gif/test_<hash>.gif` downloaded (magic-byte sniffed), 404 recorded in `failed.txt`, manifest written.
- Not tested against a live Discord favorites payload (no token/data used).

# Source Research — the three Discord links

Notes on what Moose logged, what each thing actually is, and its current status (checked 2026-12-22).

---

## 1. `womblee/discord-favorite-gif-downloader`

- **URL:** https://github.com/womblee/discord-favorite-gif-downloader
- **Status:** ❌ **404 — repo deleted or made private.** The code still exists in forks, e.g.:
  - https://github.com/TrapDrap/discord-favorite-gif-downloader
  - https://github.com/lunapuppygirl/discord-favorite-gif-downloader
- **What it did (from the fork's README/code):**
  1. Open Discord in a browser → F12 → **Network** tab → refresh (Ctrl+R) → open the GIF picker → **Favorites** tab.
  2. Find the `{;}2` request (the favorites list call), copy its response body — it looks like `{"settings": "<long base64 string>"}`.
  3. Save it as `data.json` next to the script.
  4. `pip install -r requirements.txt` (needs `httpx`), then `python main.py`.
  5. The script base64-decodes `settings` into protobuf bytes, regex-extracts URLs, resolves Discord proxy (`images-ext-*.discordapp.net/external/...`), Tenor, and Imgur links, and downloads everything concurrently into `downloads/{gif,mp4,img}` with logs and statistics.
- **Other related projects found while researching:**
  - `limbodacious/discord-favorited-gifs-downloader` — "Download every GIF in your Discord favorites to a folder, and turn the fake ones into real ones"
  - `50n50/DFGD` — terminal app that connects to your Discord account to download favorites
  - `pinheadtf2/DiscordFavoriteGIFsDownloader` — downloads favorites using a Discord data package
  - `world2screen/discord-favorite-gifs-downloader` — older, simpler script

**What we did:** rebuilt it from scratch in [`../gif-downloader/discord_favorites_downloader.py`](../gif-downloader/discord_favorites_downloader.py) with no third-party dependencies and the same `data.json` input format (plus extra input formats).

---

## 2. `Tyrrrz/DiscordChatExporter`

- **URL:** https://github.com/Tyrrrz/DiscordChatExporter
- **Status:** ✅ Active, MIT licensed, ~12.6k stars, C# (.NET). GUI + CLI.
- **What it does:** exports message history from any Discord channel — server channels, threads, DMs, group DMs — to **HTML (dark/light), TXT, CSV, or JSON**. Supports markdown, attachments, embeds, emoji, date ranges (`--after`, `--before`), message filters, partitioning, media download, and output path templates (`%G\%T\%C.html`).
- **CLI commands:** `export`, `exportguild`, `exportdm`, `exportall`, `channels`, `dm`, `guilds`, `guide`.
- **Key options:** `-t` token, `-c` channel id, `-g` guild id, `-o` output, `-f` format (`HtmlDark`, `HtmlLight`, `PlainText`, `Json`, `Csv`), `-p` partition, `--media`, `--reuse-media`, `--media-dir`, `--include-threads none|active|all`, `--include-vc true|false`, `--after`, `--before`, `--filter`, `--locale`.
- **Install:** release zips `DiscordChatExporter.*.zip` (GUI) and `DiscordChatExporter.Cli.*.zip` (CLI); `winget install Tyrrrz.DiscordChatExporter.GUI` / `.CLI`; Scoop, Docker, Homebrew, AUR, Nix.
- **⚠️ Its own README warns:** automating user accounts is against Discord ToS and may result in a ban; use a bot to export chat logs from accessible channels where possible.
- **Companion projects it links:** `mlomb/chat-analytics` (analyze exports) and `slatinsky/DiscordChatExporter-frontend` (viewer).

**What we did:** kept DCE as the engine (reimplementing it would be pointless) and added [`../dce-backup/Export-DiscordBackup.ps1`](../dce-backup/Export-DiscordBackup.ps1): config-file targets, named output folders, incremental delta exports, index generation, token-via-env, dry-run.

---

## 3. Discordmate — Discord Chat Exporter (Chrome extension)

- **URL:** https://chromewebstore.google.com/detail/discordmate-discord-chat/ofjlibelpafmdhigfgggickpejfomamk
- **Status:** ⚠️ Closed-source Chrome extension.
- **Store facts (at time of check):**
  - Name: *Discordmate - Discord Chat Exporter*
  - Rating: **2.8 / 5** from 160 ratings
  - Users: **30,000**
  - Version 1.1.4, last updated **June 2, 2025**
  - Size: 666 KiB · 21 languages · **offers in-app purchases**
  - Developer: `abel.sonmerfield` (non-trader); privacy policy hosted at `vimego.io/privacy`
  - Declared data collection: none
- **Claimed features:** export chat logs (CSV, HTML), date/time filtering, batch download of attachments (video/images/audio), preview of media, export member lists.
- **Concerns:**
  - Closed source and runs on `discord.com` pages, where your Discord session lives. You cannot verify what it does with your token/messages.
  - 2.8★ rating suggests reliability complaints; in-app purchases on a "free" exporter.
  - Same class of functionality is available from open-source, auditable **DiscordChatExporter** — no reason to trust an unaudited extension with your Discord session unless you specifically need the in-page workflow.
- **If you still want to use it:** review its permissions, never buy anything without checking what it unlocks, read the linked privacy policy, and don't use it on an account you can't afford to lose.

**What we did:** no remake (it's closed-source and DCE covers the job). Documented here so the link isn't lost.

---

## Quick comparison

| | Favorites GIF Downloader (original) | DCE | Discordmate | Our toolkit |
| --- | --- | --- | --- | --- |
| Open source | ✅ (now only forks) | ✅ MIT | ❌ | ✅ (this repo) |
| Export full chat logs | ❌ | ✅ | ✅ (claimed) | ✅ via DCE |
| Download favorite GIFs | ✅ | ❌ | ❌ | ✅ remake |
| Incremental backups | ❌ | manual flags | ❌ | ✅ wrapper |
| Needs your Discord token | ❌ (copies one request) | ✅ | uses session | only for DCE part |
| Cost | Free | Free | Freemium | Free |

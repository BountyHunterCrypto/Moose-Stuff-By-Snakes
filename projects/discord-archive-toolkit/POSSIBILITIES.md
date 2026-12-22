# Discord Archive Toolkit — Possibilities

## Core use cases

1. **Back up a server you administer** — export every channel (and optionally threads + media) to offline HTML/JSON with one config file.
2. **Save your favorite GIFs** — download everything in your Discord favorites list before links expire or the repo disappears.
3. **Incremental archiving** — re-run periodically and only pull messages newer than the last successful run.
4. **Keep a searchable local copy** — HTML exports are self-contained and open in any browser; JSON exports feed scripts and analytics.

## Feature ideas

### Must-have
- [x] Config-driven multi-target backups (guild / channel / DM / all)
- [x] Incremental delta exports using `--after` + state file
- [x] Dependency-free GIF downloader with manifest + failed list
- [x] Dry-run modes for both tools
- [ ] Run the DCE wrapper once with a real token and verify output naming for `exportguild` (not yet tested live)

### Nice-to-have
- [ ] **Scheduled backups**: Task Scheduler / cron wrapper (`schtasks` one-liner or `.bat`) for weekly incremental runs
- [ ] **Combined search index**: generate a single `index.html` that links every exported channel and includes message counts
- [ ] **Attachment dedupe**: hash all exported media and hard-link/dedupe across channels
- [ ] **GIF downloader retry queue**: `--retry-failed` that reads `failed.txt` and only re-tries those URLs
- [ ] **GIF downloader naming**: optional `--name-from-tags` to use Tenor/Giphy titles instead of URL stems
- [ ] **`config.json` validation** with clear errors before any DCE call
- [ ] **Encrypted archives**: optional 7-Zip AES-256 packaging of the output folder after a backup (via PeaZip/7z CLI)
- [ ] **Export presets** in config: "server-full", "server-incremental", "dms-only"

### Moonshot
- [ ] **Local web viewer**: tiny static server + search box over JSON exports (or integrate `slatinsky/DiscordChatExporter-frontend`)
- [ ] **Analytics dashboard**: feed JSON exports into `mlomb/chat-analytics` for message stats/heatmaps
- [ ] **Favorites via data package**: accept Discord's official "Request my data" package as an input source, so you don't have to copy network responses manually
- [ ] **Cross-platform wrapper**: rewrite `Export-DiscordBackup.ps1` in Python so macOS/Linux users get the same incremental features

## Extensions & integrations

| Integration | What it adds | Effort | Value |
| --- | --- | --- | --- |
| Windows Task Scheduler / cron | Automatic recurring backups | S | High |
| Discord data package | Official export of favorites/account data as an alternative input | M | Medium |
| `slatinsky/DiscordChatExporter-frontend` | Nicer browsing of exports | S | Medium |
| `mlomb/chat-analytics` | Charts and stats from exports | S | Medium |
| 7-Zip / PeaZip CLI | Compress + encrypt finished backups | S | Medium |
| `rclone` | Push backups to cloud storage / NAS | S | Medium |

## Monetization / value paths

> Personal utility — not a product. Value is time saved and data you'd otherwise lose.

| Path | How it works | Realistic upside | Effort |
| --- | --- | --- | --- |
| Server admin tooling | Offer to set up backups for communities you're in | Low (rep) | S |
| Tutorial content | "How to back up your Discord server properly" | Low | S |

## Audience & distribution

- **Audience:** Discord server owners/admins, data-hoarders, people who lost a server or had a favorite GIF disappear
- **Channels:** Discord admin communities, r/discordapp, GitHub topics (`discord`, `archive`, `export`)
- **Hook:** "One config file, one command, incremental Discord backups + a favorites GIF downloader that still works."

## Effort vs. value matrix

| Idea | Effort | Value | Priority |
| --- | --- | --- | --- |
| Live-test DCE wrapper with a real bot token | S | High | 1 |
| Scheduled backups script | S | High | 2 |
| `--retry-failed` for GIF downloader | S | Medium | 3 |
| Config validation | S | Medium | 4 |
| Combined index with message counts | M | Medium | 5 |
| Python port for macOS/Linux | M | Medium | 6 |
| Data-package input for favorites | L | Medium | 7 |

## Risks & constraints

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Discord bans an account for user-token automation (self-botting) | Medium | High | Use a bot token for server channels; only export data you're entitled to; DCE's own README warns about this |
| Token leaks (committed, pasted in screenshots, logged) | Medium | High | Env var only; `.gitignore` covers `.env`; wrapper redacts token in dry-run; rotate token if exposed |
| Discord rate limits / export errors | Medium | Low | Run in batches; wrapper reports non-zero exits and continues to next target |
| Incremental delta overwrites full export | Low (designed out) | High | Delta runs write timestamp-suffixed files / `delta_*` folders |
| Output folder grows huge (media + HTML) | Medium | Medium | Use `--reuse-media` (config `reuseMedia`), prune old deltas, compress archives |
| Export contains other people's private messages | High | High | Store privately, don't commit exports (`.gitignore`), delete when no longer needed |
| Original GIF repo is gone; forks could vanish | High | Low | Our remake is self-contained in this repo |
| Discord changes the favorites payload format | Medium | Medium | Downloader accepts URL lists too; update regex/resolver if the protobuf shape changes |
| Closed-source extension (DiscordMate) compromises account | Low–Medium | High | Not required by this toolkit; use open-source DCE instead |

## Things that could kill it

- Discord changing the favorites endpoint or the token format DCE relies on.
- A ban on the account whose token is used — which is why the bot-token path matters.

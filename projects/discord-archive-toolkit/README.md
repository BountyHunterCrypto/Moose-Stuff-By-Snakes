# Discord Archive Toolkit

> **Status:** ✅ Working (scripts tested locally; no live Discord token/data was used for testing)
> **Category:** Discord data export / archiving / media downloader

## What is it?

A small toolkit for getting your own Discord data out of Discord and into organized files on your PC. It bundles three tools that do related jobs:

| Piece | What it does | Where it lives |
| --- | --- | --- |
| **DCE Backup** (our wrapper) | One-command, config-driven, incremental chat backups built on top of the open-source [DiscordChatExporter](https://github.com/Tyrrrz/DiscordChatExporter) CLI | [`dce-backup/`](dce-backup/) |
| **Favorites GIF Downloader** (our remake) | Downloads every GIF/media item in your Discord *favorites* list from a single `data.json` — no dependencies, resumable, with a manifest | [`gif-downloader/`](gif-downloader/) |
| **Source research** | Notes on the three links Moose logged: `womblee/discord-favorite-gif-downloader`, `Tyrrrz/DiscordChatExporter`, and the *Discordmate* Chrome extension | [`research/sources.md`](research/sources.md) |

## Why it exists

Moose logged three Discord tools; one repo has since been deleted, one is a mature open-source exporter, and one is a closed-source Chrome extension. This project keeps the useful parts, rebuilds the missing/deleted piece, and wraps the exporter so backing up a server or your DMs is one config file and one command instead of a pile of CLI flags.

## Who it's for

- Server owners/admins who want searchable, offline backups of their own channels
- Anyone who wants their favorited GIFs saved locally before they disappear
- People who'd rather use an auditable open-source tool than a random Chrome extension

## At a glance

| | |
| --- | --- |
| **Stack** | PowerShell 5.1+ (backup wrapper) · Python 3.9+ stdlib only (GIF downloader) · DiscordChatExporter CLI (.NET) |
| **Platform** | Windows (wrapper); GIF downloader is cross-platform |
| **Cost to run** | Free |
| **Time to set up** | 5–10 minutes |
| **Difficulty** | Beginner–intermediate |

## 30-second quick start

```powershell
# Chat backup (needs DiscordChatExporter CLI + a token)
$env:DISCORD_TOKEN = 'your-token'
.\dce-backup\Export-DiscordBackup.ps1 -ConfigPath .\dce-backup\config.json -DryRun   # preview
.\dce-backup\Export-DiscordBackup.ps1 -ConfigPath .\dce-backup\config.json            # run

# Favorites GIFs (needs data.json copied from Discord's Network tab)
python .\gif-downloader\discord_favorites_downloader.py -i data.json -o downloads
```

## ⚠️ Read this first

- **Discord ToS:** automating a **user** account (self-botting) is against Discord's Terms and can get the account banned. DiscordChatExporter itself warns about this. Prefer a **bot token** for server channels you administer; only export data you have the right to export.
- **Tokens are passwords.** Never commit them. Use the `DISCORD_TOKEN` environment variable; the wrapper redacts the token in `-DryRun` output.
- **Privacy:** exports contain other people's messages and attachments. Store them responsibly and don't redistribute them.

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — what else this toolkit can do (scheduled backups, search, analytics, more)
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — how each piece works, the source tools, and the improvements made
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — setup and usage walkthroughs for every tool
- [`research/sources.md`](research/sources.md) — the three original links, their status, and alternatives
- [`dce-backup/README.md`](dce-backup/README.md) — wrapper options reference
- [`gif-downloader/README.md`](gif-downloader/README.md) — downloader options reference

## Open questions / known gaps

- The DCE wrapper has been dry-run tested with a stub CLI; run it once with a real token to confirm end-to-end behavior against your DCE version.
- GIF downloader was tested with synthetic protobuf data and a local HTTP server, not against a live Discord favorites payload.
- DiscordChatExporter needs a .NET runtime if you grab a framework-dependent build; the self-contained release zips avoid that.

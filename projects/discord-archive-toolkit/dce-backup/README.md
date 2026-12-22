# DCE Backup

A config-driven, incremental backup wrapper for [DiscordChatExporter CLI](https://github.com/Tyrrrz/DiscordChatExporter).

## Files

| File | Purpose |
| --- | --- |
| `Export-DiscordBackup.ps1` | The wrapper (PowerShell 5.1+) |
| `config.example.json` | Copy to `config.json` and edit |

## Quick start

```powershell
$env:DISCORD_TOKEN = 'your-token'          # bot token recommended
Copy-Item config.example.json config.json  # edit targets + dcePath
.\Export-DiscordBackup.ps1 -DryRun         # preview
.\Export-DiscordBackup.ps1                 # full export
.\Export-DiscordBackup.ps1 -Incremental    # only new messages since last run
```

## Parameters

| Parameter | What it does |
| --- | --- |
| `-ConfigPath` | Path to config (default: `config.json` next to the script) |
| `-DcePath` | Path to `DiscordChatExporter.Cli.exe` (overrides config / auto-detect) |
| `-Token` | Discord token (default: `$env:DISCORD_TOKEN`) |
| `-OutputRoot` | Overrides `outputRoot` from config |
| `-Incremental` | Use `--after <lastRun>` from `state.json`; writes delta files |
| `-ResetState` | Delete `state.json` first (next run is a full export) |
| `-DryRun` | Print commands with `<TOKEN>` redacted, run nothing |

## Config reference (`targets[]`)

| Field | Values | Notes |
| --- | --- | --- |
| `name` | text | Output folder/file name |
| `type` | `guild`, `channel`, `dm`, `all` | Picks the DCE command |
| `id` | snowflake ID | Required for `guild` and `channel` |
| `format` | `HtmlDark`, `HtmlLight`, `PlainText`, `Json`, `Csv` | Default from `defaultFormat` |
| `media` | `true`/`false` | Pass `--media` |
| `reuseMedia` | `true`/`false` | Pass `--reuse-media` (needs `media`) |
| `includeThreads` | `none`, `active`, `all` | Pass `--include-threads` |
| `includeVc` | `false` | Passes `--include-vc false` when false |
| `partition` | e.g. `1000` or `20mb` | Pass `-p` |
| `after` / `before` | ISO 8601 date | `after` is overridden by incremental state |
| `filter` | DCE filter string | Pass `--filter` |
| `locale` | e.g. `de-DE` | Pass `--locale` |
| `enabled` | `true`/`false` | Skip target when false |

## Output

```text
exports/
├── <name>/                  # per-target folder
├── state.json               # last successful run per target (UTC ISO 8601)
└── index.md                 # run summary table
```

Delta exports never overwrite the full export: channels write `<name>_delta_<timestamp>.<ext>`, and guild/dm/all targets write into `<name>/delta_<timestamp>/`.

## Tested

- Syntax parse: 0 errors (PowerShell 7.7).
- `-DryRun` full + `-Incremental` paths verified with a stub CLI (token redacted, `--after` passed in UTC ISO 8601).
- Not yet run against a live Discord token — see the project `STEP-BY-STEP.md` troubleshooting table.

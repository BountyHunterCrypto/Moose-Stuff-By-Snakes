# Moose Configs 2023 — Possibilities

## Core use cases

1. **Restore a familiar setup** — drop the configs back into Minecraft/Lunar Client after a reinstall.
2. **Share the settings** — give friends a zip they can import.
3. **Compare over time** — diff 2023 settings against current ones to see what changed.

## Feature ideas

- [ ] **Annotated config guide** — every option explained with Moose's chosen value and why
- [ ] **One-click restore script** (`apply-configs.ps1`) that copies files to `%APPDATA%\.minecraft\config` / Lunar Client paths
- [ ] **Screenshot pack** — keybind/settings screenshots for reference
- [ ] **Clean-up pass** — strip any account data/session tokens before committing
- [ ] **Lunar Client profile notes** — which Lunar version the 2023 settings came from

## Risks & constraints

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Archive contains account/session secrets | High | Inspect every file before committing; never commit `launcher_accounts.json`, tokens, or session data |
| 2023 configs incompatible with newer Minecraft/Lunar versions | Medium | Document version; test before applying; keep backups |
| Unknown binaries inside the zip | Medium | Prefer text/config files; list anything unexpected instead of committing it |

## Audience & distribution

- **Audience:** Moose, friends, anyone who liked the setup
- **Channels:** private Discord, this repo

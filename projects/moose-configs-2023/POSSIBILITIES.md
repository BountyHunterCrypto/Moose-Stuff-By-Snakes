# Moose Configs 2023 — Possibilities

## Core use cases

1. **Restore the 2023 Lunar setup** after a reinstall or on a new PC.
2. **Share the profile** with friends (copy the folder, they drop it into their profiles dir).
3. **Cherry-pick settings** — FOV, HUD layout, mod toggles, keybinds — without applying everything.
4. **Reinstall the resource packs** from the original zip using the manifest.

## Feature ideas

- [ ] **`apply-profile.ps1`** — copies `lunar-profile/` into `%USERPROFILE%\.lunarclient\profiles\Moose Configs 2023\` after backing up any existing folder
- [ ] **`KEYBINDS.md`** — printable cheat sheet generated from `controls.json` + mod keybinds
- [ ] **Settings diff tool** — compare two Lunar profile folders (which mods/settings changed between 2023 and now)
- [ ] **Modern Lunar profile** — test-load the 2023 files in current Lunar Client and document which keys are ignored/renamed
- [ ] **PvP vs SkyBlock profile variants** — split the current mixed profile (SBA/SkyBlock + Pit/PvP mods) into two profiles
- [ ] **Host the resource packs as a GitHub Release asset** (if redistribution is allowed) so friends can download one file instead of the 100 MB zip
- [ ] **Screenshot of the HUD layout** for the README
- [ ] **Pack load-order recommendation** (which packs on top: overlays first, base pack last)

## Extensions & integrations

| Integration | What it adds | Effort | Value |
| --- | --- | --- | --- |
| Lunar Client profiles folder | Direct restore | S | High |
| GitHub Releases | Host the pack zips (size limits + third-party rights permitting) | S | Medium |
| `Hold Left Click Toggle` project | This was the Pit farming setup (Le Moose pack + Pit edit pack + `/ec` hotkey) | — | Cross-reference |

## Audience & distribution

- **Audience:** Moose, friends, 1.8 PvP/Pit players
- **Channels:** private Discord, this repo

## Risks & constraints

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| X-ray pack (`Xray+Ultimate+1.8.zip`) gets used on a server → ban | Medium | High | Never enable it on multiplayer servers; it's only listed in the manifest, not recommended |
| Third-party resource packs redistributed without permission | Medium | Medium | Packs are not committed; manifest only |
| Newer Lunar versions ignore/rename some 2023 keys | Medium | Low | Test after applying; re-set any missing toggles manually |
| Old profile overwritten during restore | Low | Medium | Back up the existing profile folder first (STEP-BY-STEP) |
| `pack_format: 1` textures look wrong on modern MC versions | Medium | Low | Use on 1.8.x, or accept the outdated-pack warning |
| Packs total ~99 MB | Certain | Low | Keep the original zip; don't commit to git |

## Things that could kill it

- Losing the original `Moose_Configs_2023.zip` (the only copy of the 99 MB packs) — keep a backup somewhere safe.

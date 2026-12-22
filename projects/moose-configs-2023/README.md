# Moose Configs 2023 (Minecraft / Lunar Client)

> **Status:** ✅ Working — archive received, analyzed, and documented (profile configs committed; resource-pack zips listed in a manifest)
> **Category:** Minecraft configuration archive

## What is it?

`Moose_Configs_2023.zip` (~99 MB) — Moose's 2023 Minecraft setup, split into two parts:

| Part | Contents | In this repo |
| --- | --- | --- |
| **Lunar Profile Moose Configs 2023/** | 7 Lunar Client profile files (~18 KB): keybinds, general settings, 76 mod configs, performance settings | ✅ Committed in [`lunar-profile/`](lunar-profile/) + [`MODS.md`](lunar-profile/MODS.md) |
| **packs equipped/** | 9 resource-pack zips (98.9 MB): sky overlays, sound overlay, MiniItems, the 62 MB `Le Moose Da OP v2`, a Pit edit pack, and an X-ray pack | 📄 Documented in [`packs-equipped/MANIFEST.md`](packs-equipped/MANIFEST.md) (binaries not committed — see below) |

The zip timestamp is **2023-01-14 1:55 AM**.

## Why it exists

It's a known-good Lunar Client setup from the 1.8 PvP era — useful to restore after a reinstall, share with friends, or copy individual settings (FOV, HUD layout, mod toggles, keybinds).

## Who it's for

- Moose / friends restoring the old setup
- Anyone looking for a well-tuned Lunar Client 1.8 PvP profile

## At a glance

| | |
| --- | --- |
| **Archive** | `Moose_Configs_2023.zip` · 103.7 MB zip / 98.9 MB extracted · 18 entries |
| **Profile files** | Lunar Client (`controls.json`, `general.json`, `mods.json`, `performance.json`, `sound_settings.txt`, `profanity_filter.txt`, `staff_mods.json`) |
| **Resource packs** | 9 zips, all `pack_format: 1` (Minecraft 1.8-era) |
| **Secret scan** | ✅ Clean — no tokens, sessions, emails, or account data in the profile files |
| **Time to apply** | ~5 minutes |

## Highlight settings (from the profile)

| Area | Notable values |
| --- | --- |
| **Performance** | Hide foliage ON · Lazy chunk loading ON · FPS cap **66** · menu FPS 420 · entity shadows OFF · stuck arrows OFF |
| **General** | Borderless fullscreen · minimal view bobbing · disable hotbar scrolling · transparent background · redString · fire height 0.6 · clear glass REGULAR · all cosmetics OFF · simple emote models |
| **Keybinds** | Friend menu `END` · toggle nametags `N` · add waypoint `F10` · emote wheel `Y` · emote 1 `MOUSE5` · Quick Play UI `U` · copy coords `I` · stopwatch `B` · auto-text `NUMPAD0` → `/ec` · zoom divisor 2 |
| **Mods** | 71 of 76 enabled · **off:** `HYPIXEL_MOD`, `DIRECTION_HUD`, `COOLDOWNS`, `MENU_BLUR`, `NEU` |
| **PvP mods** | FOV static **108** · FPS/CPS/keystrokes/armor HUD bottom-right · `NICK_HIDER` own name `WiseLog` · hitbox + block outline + hit color + damage tint · particle changer · time changer (-6000) · weather changer (rain 0.72) · 3D skins · glint colorizer · UHC overlay · shulker preview · WAILA · minimap · Freelook · PvP info |
| **Mods worth noting** | `SBA` (SkyBlock Addons), `NEU` (NotEnoughUpdates, off), `WAYPOINTS`, `CHAT` (stack messages, copy chat `C`), `TAB` (hide NPCs, highlight own name), `MINIMAP`, `LIGHTING` brightness boost 10.0 |

Full per-mod list: [`lunar-profile/MODS.md`](lunar-profile/MODS.md).

## 30-second quick start

1. Close Lunar Client.
2. Copy `lunar-profile/` to `%USERPROFILE%\.lunarclient\profiles\Moose Configs 2023\` (back up your current profile first).
3. Open Lunar Client → profile selector → choose **Moose Configs 2023**.
4. Copy the resource packs out of `packs equipped/` in the zip into your `resourcepacks` folder and enable them in-game.

Full steps: [STEP-BY-STEP.md](STEP-BY-STEP.md).

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — restore script, hosting the packs, profile variants, modern-version notes
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — every profile file explained, mod system, resource-pack format
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — apply the profile, install the packs, verify, troubleshoot
- [`lunar-profile/MODS.md`](lunar-profile/MODS.md) — all 76 mods with on/off state and options

## Notes & decisions

- **Resource packs are not committed** — ~99 MB of third-party packs (and one is an X-ray cheat pack). They stay in the original zip; [`packs-equipped/MANIFEST.md`](packs-equipped/MANIFEST.md) lists every file with size and SHA-256.
- **X-ray pack warning:** `Xray+Ultimate+1.8.zip` is a cheat pack — bannable on Hypixel and most servers. Don't use it on servers you care about.
- The profile is from **early 2023** (1.8-era Lunar Client). Newer Lunar versions may ignore unknown mod keys or reset a few settings; the files are plain JSON so they're easy to merge.

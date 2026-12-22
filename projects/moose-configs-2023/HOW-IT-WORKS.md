# Moose Configs 2023 — How It Works

## Archive layout

```text
Moose_Configs_2023.zip  (103.7 MB zipped · 18 entries · 98.9 MB extracted)
├── Lunar Profile Moose Configs 2023/     # 7 files, ~18 KB — a Lunar Client profile folder
│   ├── controls.json          (449 B)    # keybinds
│   ├── general.json           (826 B)    # client-wide settings
│   ├── mods.json              (16,310 B) # 76 Lunar mods: enabled flags, HUD positions, options
│   ├── performance.json       (196 B)    # rendering/performance toggles
│   ├── profanity_filter.txt   (0 B)      # empty custom filter
│   ├── sound_settings.txt     (18 B)     # {"version": 1}
│   └── staff_mods.json        (29 B)     # {"version":1,"STAFF_XRAY":{}}
└── packs equipped/                       # 9 resource-pack zips (~98.9 MB)
    ├── !    _bBlue & Red Nebula Overlay.zip
    ├── bClouds_and_Planets.zip
    ├── dEvePack_47PitEdit4_7fBeabOverlay7 eepy.zip
    ├── epic_Block_Overlay_-_mooseyboy_1.zip
    ├── Grass_Colormap_Overlay.zip
    ├── Le Moose Da OP v2.zip
    ├── MiniItems-1.8.zip
    ├── Najt_Sound_Overlay_2.zip
    └── Xray+Ultimate+1.8.zip
```

## Lunar Client profile files

Lunar Client stores each profile as a folder of JSON files. Copying a folder into the profiles directory and selecting it in the launcher restores every setting.

### `controls.json` — keybinds

| Field | Value | Meaning |
| --- | --- | --- |
| `waypointsKeybind` | `KEY_NONE` | (unbound; add-waypoint is `F10` in mods.json) |
| `friendMenuKey` | `KEY_END` | Open friends menu |
| `toggleNametagsKeybind` | `KEY_N` | Toggle nametags |
| `addWaypoint` | `KEY_F10` | Add waypoint |
| `emoteWheelKeybind` | `KEY_Y` | Emote wheel |
| `emote1Keybind` | `KEY_MOUSE5` | Emote 1 |

### `general.json` — client settings

| Group | Values |
| --- | --- |
| Cosmetics | **all OFF**: shoes, belts, neckwear, bodywear, backpack, pet, mask, glasses, bandanna, hat, cloak; `showHatAboveHelmet` false, `showOverLeggings` false, `showOverBoots` false, `renderCosmeticParticles` false |
| HUD/UI | `compactMenu` true, `achievements` false, `tutorialHints` false, `friendsMenuLeft` false, `hideNewBubbles` true, `useSimpleEmoteModels` true, `minimalViewBobbing` true, `borderlessFullscreen` true, `transparentBackground` true, `modernKeybindHandling` true, `disableHotbarScrolling` true, `searchOptions` false, `sortingOptions` LAST_MODIFIED |
| Visuals | `shieldHeight` 0.69, `redString` true, `clearGlass` REGULAR, `fireHeight` 0.6, `hudLayoutColor` value -5636096 (blue-ish), `backgroundWidth` 55 |
| Audio | `mainMenuMuted` false, `mainMenuVolume` 0 |

### `performance.json` — performance toggles

| Key | Value | Effect |
| --- | --- | --- |
| `hideFoliage` | `true` | Don't render leaves → big FPS gain in forests |
| `hideEndportals` | `"Skyblock Only"` | Hide end portal effects on SkyBlock |
| `lazyChunkLoading` | `"offVanilla"` | Lunar's lazy chunk loading mode |
| `limitFps` | `"66"` | In-game FPS cap (stable, low-latency PvP cap) |
| `menuFpsLimit` | `"420"` | FPS cap in menus |
| `entityShadow` | `false` | No entity shadows |
| `stuckArrows` | `false` | Don't render arrows stuck in you |

### `mods.json` — 76 Lunar mods

Each entry is a mod key (e.g. `FPS`, `CPS`, `SBA`, `WAYPOINTS`, `NICK_HIDER`) with optional:
- `enabled` — if `false`, mod is off (missing = on by default)
- `panelIndex` / `seen` — HUD panel bookkeeping
- `x`, `y`, `position` — HUD element position (`topRight`, `bottomRight`, `middleLeft`, `topLeft`, `middleCenter`, `topCenter`, `bottomCenterLeft`, `bottomCenterRight`)
- `options` — mod-specific settings (strings, numbers, booleans, color objects `{value: int}`)

**Summary:** 71 enabled, 5 disabled (`HYPIXEL_MOD`, `DIRECTION_HUD`, `COOLDOWNS`, `MENU_BLUR`, `NEU`).

Notable per-mod values from the profile:

| Mod | Notable settings |
| --- | --- |
| `FPS`, `CPS`, `PING`, `CLOCK` | Enabled, HUD bottom-right / top-right |
| `KEYSTROKES` | scale 1.04, shows CPS |
| `ARMORSTATUS` | scale 0.98, bottom-right |
| `COORDINATES` | top-right, copy coords key `I` |
| `ZOOM` | variable zoom, zoom divisor 2, smooth camera off |
| `FOV` | static FOV **108**, speed/slowness FOV 110 |
| `TOGGLE_SNEAK` | toggle sneak in containers, fly boost 8 |
| `HYPIXEL_MOD` | **disabled** (autoTip/autoGG/autoWho configured) |
| `HYPIXEL_BEDWARS` | colored beds off |
| `QUICKPLAY` | enabled, key `U` |
| `NICK_HIDER` | own name `WiseLog` |
| `TIME_CHANGER` | enabled, time -6000, horizon 0 |
| `WEATHER_CHANGER` | enabled, rain strength 0.72 |
| `COLOR_SATURATION` | enabled, saturation 6.24, contrast 5.0 |
| `LIGHTING` | brightness boost 10.0 |
| `BLOCK_OUTLINE` | enabled, width 3.43, color -16777216 (black) |
| `HITBOX` | enabled, player line width 3.37 |
| `HIT_COLOR` | enabled, armor color -1780985363, shouldColorArmor false |
| `PARTICLE_CHANGER` | enabled, hide first-person particles |
| `AUTO_TEXT_HOTKEY` | enabled, hotkey `NUMPAD0` → text `/ec` |
| `CHAT` | stack messages, copy chat key `C`, custom height |
| `TAB` | hide NPC, highlight own name, toggle key Tab |
| `NAMETAG` | nametags off by default, toggle key `N` |
| `STOPWATCH` | key `B`, top-right |
| `SCREENSHOT` | copy to clipboard automatically |
| `MINIMAP` | scale 0.97, map 16×5, zoom 1.22, no border |
| `WAILA` | scale 1.05, middle-center |
| `NEU` | **disabled** |
| `DIRECTION_HUD`, `COOLDOWNS`, `MENU_BLUR` | **disabled** |

Full table: [`lunar-profile/MODS.md`](lunar-profile/MODS.md).

### `staff_mods.json`, `sound_settings.txt`, `profanity_filter.txt`
- `staff_mods.json`: `{"version":1,"STAFF_XRAY":{}}` — empty staff-mod config.
- `sound_settings.txt`: `{"version": 1}` — defaults.
- `profanity_filter.txt`: empty.

## Resource packs

Each `packs equipped/*.zip` is a normal Minecraft resource pack: `pack.mcmeta` + `assets/` (textures, sounds, models, shaders). All are `pack_format: 1` (1.8-era); newer clients show an "outdated pack" warning that can be ignored.

| Pack | Author (from `pack.mcmeta`) | What it is |
| --- | --- | --- |
| `Le Moose Da OP v2` | Mooseableg | Main 62 MB pack |
| `epic_Block_Overlay_-_mooseyboy_1` | custom revamp | Block overlay |
| `dEvePack_47PitEdit4_7fBeabOverlay7 eepy` | Eve and iSilas [Big Models by Synde] | Pit/PvP edit + overlay |
| `! _bBlue & Red Nebula Overlay` | Yuruze | Sky overlay |
| `bClouds_and_Planets` | Yuruze | Sky overlay |
| `Grass_Colormap_Overlay` | -Arissi | Grass colormap |
| `Najt_Sound_Overlay_2` | -NAJT 2 | Sound overlay |
| `MiniItems-1.8` | Ewan Howell | Small item models |
| `Xray+Ultimate+1.8` | — | ⚠️ X-ray cheat pack (bannable on servers) |

Hashes and sizes: [`packs-equipped/MANIFEST.md`](packs-equipped/MANIFEST.md).

## Design notes & limitations

- Profile format is Lunar Client's own JSON schema; newer Lunar versions may add/rename keys — unknown keys are typically ignored and missing keys fall back to defaults.
- Resource-pack zips are not in git (size + third-party content); the manifest is the source of truth for what was in the archive.
- `pack_format: 1` packs target Minecraft 1.8; on modern versions some textures/sounds may not apply.
- No secrets or account identifiers were found in the profile files (scanned for tokens/sessions/emails).

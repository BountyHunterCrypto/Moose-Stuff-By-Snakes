# Moose Configs 2023 — Step-by-Step

## Prerequisites

| Requirement | Notes |
| --- | --- |
| `Moose_Configs_2023.zip` | Original archive (103.7 MB) — extract it somewhere first (right-click → Extract All) |
| Lunar Client installed | https://www.lunarclient.com/download |
| Minecraft 1.8.x (for the resource packs) | Packs are `pack_format: 1` |

---

## 1. Apply the Lunar Client profile

1. **Close Lunar Client completely.**
2. Open your Lunar profiles folder in File Explorer:
   ```powershell
   explorer "$env:USERPROFILE\.lunarclient\profiles"
   ```
   (If that path doesn't exist, open `%USERPROFILE%\.lunarclient\` and look for the folder containing `controls.json` / `mods.json` — Lunar versions vary slightly.)
3. **Back up your current profile:** copy the folder of the profile you're using to the Desktop.
4. Copy this repo's [`lunar-profile/`](lunar-profile/) folder into the profiles directory and rename it to `Moose Configs 2023` (or any name):
   ```powershell
   Copy-Item -Recurse ".\lunar-profile" "$env:USERPROFILE\.lunarclient\profiles\Moose Configs 2023"
   ```
   (The folder must contain `controls.json`, `general.json`, `mods.json`, etc. directly — not nested one level deeper.)
5. Open Lunar Client → click the **profile selector** (top of the launcher) → select **Moose Configs 2023**.
6. Launch the game and check:
   - [ ] FOV is static at 108
   - [ ] FPS counter bottom-right, cap 66 in-game
   - [ ] `N` toggles nametags, `END` opens friends menu, `F10` adds a waypoint, `Y` opens the emote wheel
   - [ ] `NUMPAD0` types `/ec`
   - [ ] Mod menu shows 71 enabled mods; `HYPIXEL_MOD`, `DIRECTION_HUD`, `COOLDOWNS`, `MENU_BLUR`, `NEU` are off

## 2. Install the resource packs

1. Extract `packs equipped/` from `Moose_Configs_2023.zip` (9 `.zip` files).
2. Copy those zips into your resource packs folder:
   - **Vanilla / default location:** `%APPDATA%\.minecraft\resourcepacks\`
   - **Lunar Client:** open the pack folder from Lunar's settings, or copy into `%APPDATA%\.minecraft\resourcepacks\` (Lunar uses the same folder for packs it manages).
3. In-game: **Options → Resource Packs** → move the packs to the right (Selected).
   - Recommended order (top = highest priority): overlays first — Nebula/Clouds overlays, Grass colormap, Najt sound overlay, MiniItems, epic Block Overlay, Eve Pack — with **Le Moose Da OP v2** as the base pack underneath.
   - Enable **Xray+Ultimate+1.8** only in single-player/testing — it is a cheat pack and bannable on multiplayer servers.
4. Accept the "made for an older version" warning if shown.

## 3. Quick backup of the archive

Keep `Moose_Configs_2023.zip` somewhere safe (external drive / cloud) — the 99 MB of packs exist only in that zip. This repo holds the profile configs and the pack manifest, not the pack binaries.

## 4. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Profile doesn't appear in Lunar | Folder nested wrong / Lunar still open | Folder must contain `controls.json` directly; restart Lunar |
| Some mods/settings reset | Newer Lunar version renamed/removed keys | Re-set the few missing toggles manually; report them in the repo |
| Game feels slow / different | Performance profile not loaded | Confirm `performance.json` exists in the profile folder and the profile is selected |
| Packs show "outdated" / textures missing | `pack_format: 1` packs on a modern MC version | Use 1.8.x, or enable anyway and accept minor issues |
| Keybinds don't match | Conflict with another profile or Minecraft keybinds | Check Lunar mod keybinds and Minecraft controls for conflicts |
| Can't find the `packs equipped` folder | Not extracted | Extract the zip first; `packs equipped/` is at the top level |
| X-ray pack got enabled on a server | Accidental | Remove it from selected packs immediately — it can get the account banned |

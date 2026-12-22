# Wynncraft on Lunar Client — Step-by-Step

Two ways to install. **Path A** is the official one-click Lunar Client route. **Path B** is Moose's customize route (Modrinth App + Unpair + extra mods).

## Prerequisites

| Requirement | Notes |
| --- | --- |
| Minecraft: Java Edition account | Microsoft account |
| **Lunar Client** | https://www.lunarclient.com/download |
| **Modrinth App** (Path B only) | https://modrinth.com/app |
| Internet + ~2 GB free disk space | Modpack + game files |

---

## Path A — Lunar Client launcher (official, easiest)

1. Download and install **Lunar Client** from https://www.lunarclient.com/download.
2. Open the launcher → select the **Versions** tab.
3. Click **Modpacks** at the top of the page.
4. Find **Wynncraft for Lunar Client** → click **Install** (choose the Minecraft version matching the modpack: 1.20.2, 1.21, 1.21.4, or 1.21.11).
5. Click **Launch Game**.
6. In Minecraft → **Multiplayer → Add Server** → address `play.wynncraft.com` → Join.

## Path B — Modrinth App (Moose's steps: unpair, update, add QoL mods)

1. Install the **Modrinth App** and sign in.
2. Search **Wynncraft for Lunar Client** (or open https://modrinth.com/modpack/wynncraft-for-lunar-client) → **Install** → create the instance.
3. **Unpair the instance** so you can edit mods:
   - Open the instance → **Options** → scroll to the very bottom → click **Unpair**.
   - (This stops automatic modpack updates but unlocks full mod editing.)
4. **Update the two key mods** (in the instance's **Mods** tab → search each → Update):
   - **Wynntils**
   - **Wynncraft Spell Caster**
5. **Add optional QoL mods** (Mods tab → **Add mod** / browse → search the name → Install; accept dependency prompts):
   - **Voices of Wynn** (`vow`)
   - **Wynnventory** (`wynnventory`)
   - **Wynn Weapon Bigger** (`wynnweaponbigger`)
   - **Immersive UI** (`immersive-ui`) — it will ask for **OctoLib / ShatterLib** (`shatterbyte-lib`); accept it.
6. Launch the instance → join `play.wynncraft.com`.

> Want to run the customized instance with Lunar Client? Launch the Modrinth instance as-is (Fabric + your mods). Lunar Client's own launcher only runs its curated modpacks; use Path A if you specifically want Lunar's client features.

## Updating later

- **Path A:** Lunar Client → Modpacks → update the modpack when a new version appears.
- **Path B:** Mods tab → update Wynntils, Spell Caster, and your QoL mods individually (the modpack won't auto-update once unpaired). Or reinstall the modpack to reset to the official mod list.

## Test checklist

- [ ] Game launches without a "missing dependency" screen
- [ ] Mod Menu (in-game) lists Wynntils, Spell Caster, ShowMeMyDPS!, Fuy + performance mods
- [ ] Optional mods appear in Mod Menu (if added)
- [ ] Joining `play.wynncraft.com` loads the Wynncraft resource pack and Wynntils overlay
- [ ] Spell Caster HUD appears and clicking spells works

## Troubleshooting

| Symptom | Likely cause | Mitigation |
| --- | --- | --- |
| "Unpair" button not visible | Modrinth App instance options not scrolled to bottom / already unpaired / not a Modrinth-installed pack | Scroll to the very bottom of **Options**; or the instance is already editable |
| Mod won't install: missing dependency | E.g. Immersive UI needs OctoLib/ShatterLib | Accept the dependency prompt or install `shatterbyte-lib` manually |
| Game crashes on launch | Mod version mismatch / wrong MC version | Reinstall the modpack for your MC version; remove recently added mod |
| Can't add mods in Lunar Client | Lunar only runs curated modpacks | Use Path B (Modrinth App / Prism) |
| Very low FPS | Render distance, RAM allocation, shaders + Nvidium | Lower render distance; allocate 4–6 GB RAM; remove Nvidium if using shaders or non-NVIDIA GPU |
| Wynntils features missing after Wynncraft update | Outdated Wynntils | Update Wynntils (and Spell Caster) to the latest version |
| Connection refused / can't join server | Wrong IP or Wynncraft maintenance | Use `play.wynncraft.com`; check Wynncraft status/Discord |
| Mod rejected by Wynncraft / ban warning | Mod not allowed on Wynncraft | Remove non-QoL/automation mods; check Wynncraft's allowed-mods rules |

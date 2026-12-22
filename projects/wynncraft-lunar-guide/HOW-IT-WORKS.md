# Wynncraft on Lunar Client — How It Works

## The pieces

```text
┌─────────────────────────────┐        ┌──────────────────────────────────────────┐
│ Lunar Client launcher       │        │ Modrinth App (alternative / customize)   │
│  Versions → Modpacks tab    │        │  Install modpack → instance Options →    │
│  installs curated Fabric    │        │  Unpair → edit/add mods freely           │
│  modpacks (one click)       │        │  (stops auto-updates from the modpack)   │
└──────────────┬──────────────┘        └───────────────────┬──────────────────────┘
               │                                            │
               ▼                                            ▼
      Fabric instance with:  Wynntils · Wynncraft Spell Caster · ShowMeMyDPS! · Fuy
                             + performance: Sodium Extra · Reese's Sodium Options ·
                               More Culling · Krypton · Nvidium · Bobby · Cloth Config · Mod Menu
               │
               ▼
        Join Wynncraft: play.wynncraft.com
```

## Lunar Client modpacks

- Lunar Client (a custom Minecraft launcher) added **mod loading / modpacks**: the **Versions** tab has a **Modpacks** section listing curated modpacks you can install and launch in one click.
- "Wynncraft for Lunar Client" is a Fabric modpack published on Modrinth by its author, validated against Lunar Client.
- Lunar bundles the mods; you don't manage dependencies by hand.

## What "Unpair" means (Modrinth App)

- The Modrinth App **pairs** an installed instance with the online modpack so it can auto-update it and keep its mod list in sync.
- **Unpair** (instance → **Options** → scroll to the bottom → **Unpair**) removes that link. After unpairing you can freely add, remove, and update mods (and export the pack), but the instance no longer receives automatic modpack updates.
- That's why Moose's steps are: install → **Unpair** → update **Wynntils** and **Wynncraft Spell Caster** manually (so you get their latest fixes) → add QoL mods.

## Dependencies

| Mod | Needs | Why |
| --- | --- | --- |
| Immersive UI | **OctoLib / ShatterLib** (`shatterbyte-lib`) | Shared UI/config library by the same author (SSKirillSS) |
| Most Fabric mods | Fabric API (usually bundled in the modpack) | Standard Fabric hooks |
| Cloth Config API | (already in modpack) | Config screens for mods |
| Wynntils / Spell Caster | Fabric API | Standard mod dependencies |

Mod managers prompt to install required dependencies automatically ("it'll tell you").

## What each mod does (detail)

- **Wynntils** — the largest Wynncraft mod: quest tracking, map/waypoints, gear & inventory overlays, chat improvements, trade market helpers, ability tree tools, etc.
- **Wynncraft Spell Caster** — visual/input helper for Wynncraft's spell-casting system (click combos for spells).
- **ShowMeMyDPS!** — damage meter overlay for a chosen time window.
- **Fuy** — small Wynncraft fixes: reveal nicknames, stack duplicate messages, etc.
- **Sodium Extra / Reese's Sodium Options** — Sodium settings UI + extra toggles.
- **More Culling** — skips rendering occluded blocks/entities → FPS.
- **Krypton** — optimizes the network stack (lower CPU, smoother).
- **Nvidium** — NVIDIA-only rendering optimization (not compatible with shaders).
- **Bobby** — caches chunks so render distance can exceed the server's view distance.
- **Cloth Config / Mod Menu** — config screens + in-game mod list.

## Modrinth slugs (for adding QoL mods)

| Mod | URL |
| --- | --- |
| Wynncraft for Lunar Client | https://modrinth.com/modpack/wynncraft-for-lunar-client |
| Voices of Wynn | https://modrinth.com/mod/vow |
| Wynnventory | https://modrinth.com/mod/wynnventory |
| Wynn Weapon Bigger | https://modrinth.com/mod/wynnweaponbigger |
| Immersive UI | https://modrinth.com/mod/immersive-ui |
| OctoLib (ShatterLib) | https://modrinth.com/mod/shatterbyte-lib |
| Wynntils | https://modrinth.com/mod/wynntils |
| Wynncraft Spell Caster | https://modrinth.com/mod/wynncraft-spell-caster |

## Limitations

- Lunar Client modpacks are curated; you can't add arbitrary mods inside the Lunar launcher — use Modrinth App/Prism with Fabric for full control.
- Modpack version support depends on Minecraft version (1.20.2 / 1.21 / 1.21.4 / 1.21.11 listed on the project page at time of research).
- Wynncraft pushes its own resource pack and updates server-side; outdated mods can break after big updates.
- Nvidium does nothing on AMD/Intel and conflicts with shaders.

# Wynncraft on Lunar Client — Setup Guide

> **Status:** ✅ Working (guide researched against the live Modrinth page, 2026-12-22)
> **Category:** Minecraft / modpack guide

## What is it?

Everything needed to play **Wynncraft** (the MMORPG Minecraft server) with the **"Wynncraft for Lunar Client"** modpack — a Fabric modpack on Modrinth (~565k downloads, MIT license) that bundles Wynncraft mods (Wynntils, Spell Caster, etc.) with performance mods (Sodium family, Krypton, More Culling, Nvidium, Bobby) validated to work on Lunar Client.

It combines Moose's quick notes with the official modpack instructions and researched links for every recommended QoL mod.

## Why it exists

Moose searched "Wynncraft for Lunar Client" on Modrinth and sent the steps: download, unpair, update Wynntils + Spell Caster, add optional QoL mods. This project keeps that in one place with working links and the missing details (which mod is which, what depends on what, how to undo).

## Who it's for

- Players who want Wynncraft with Lunar Client performance and Wynntils features
- Anyone who got the modpack installed but couldn't add/update mods ("Unpair" step)

## At a glance

| | |
| --- | --- |
| **Modpack** | [Wynncraft for Lunar Client](https://modrinth.com/modpack/wynncraft-for-lunar-client) (`wynncraft-for-lunar-client`, ID `cqIwxyhH`) |
| **Loader / versions** | Fabric · 1.20.2, 1.21, 1.21.4, 1.21.11 |
| **License** | MIT |
| **Downloads** | ~565,000 · updated 2026-12-13 |
| **Server IP** | `play.wynncraft.com` |
| **Cost** | Free (Lunar Client free; some cosmetics paid) |
| **Time to set up** | 10–20 minutes |
| **Difficulty** | Beginner |

## What's in the modpack

| Mod | What it does |
| --- | --- |
| **Wynntils** | The big Wynncraft QoL mod: quest helpers, map, inventory/gear overlays, chat, waypoints |
| **Wynncraft Spell Caster** | Spell casting helper for Wynncraft's spell system |
| **ShowMeMyDPS!** | Shows your damage over a time window |
| **Fuy** | Wynncraft utility: fixes reveal nicknames, stack dupe messages, more |
| **Cloth Config API** | Config-screen library used by mods |
| **Mod Menu** | In-game list of installed mods |
| **Sodium Extra** | OptiFine-style settings for Sodium (particles, animations) |
| **Reese's Sodium Options** | Nicer Sodium settings screen |
| **More Culling** | Skips rendering hidden things → FPS |
| **Krypton** | Network stack optimizations |
| **Nvidium** | Extra FPS on NVIDIA GPUs |
| **Bobby** | Render distance beyond the server's view distance |

## Optional QoL mods (Moose's picks)

| Mod | Modrinth slug | Notes |
| --- | --- | --- |
| **Voices of Wynn** | `vow` | Voice-acted NPC dialogue / quests |
| **Wynnventory** | `wynnventory` | Better inventory / item price tools for Wynncraft |
| **Wynn Weapon Bigger** | `wynnweaponbigger` | Bigger weapon models |
| **Immersive UI** | `immersive-ui` | Modern HUD/UI overhaul (by SSKirillSS) — **needs OctoLib/ShatterLib** (`shatterbyte-lib`) |

> Modrinth/mod managers prompt for dependencies automatically — accept them. OctoLib is now published as **ShatterLib** (`shatterbyte-lib`, by SSKirillSS).

## 30-second quick start

**Official way (Lunar Client):** Lunar Client → **Versions** tab → **Modpacks** → install **Wynncraft for Lunar Client** → Launch → join `play.wynncraft.com`.

**Moose's customize way (Modrinth App):** install the modpack → instance **Options** → scroll to bottom → **Unpair** → update **Wynntils** + **Wynncraft Spell Caster** → add QoL mods → launch.

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — more mods, alternatives, performance tuning, risks
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — Lunar modpacks vs Modrinth App pairing/unpairing, how mods/dependencies resolve
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — both install paths, updating mods, adding QoL mods, troubleshooting

## Open questions / known gaps

- "Unpair" is a **Modrinth App** feature, not Lunar Client — Moose's notes likely came from installing via the Modrinth App. Both paths are documented.
- Nvidium only works on NVIDIA GPUs (and not with shaders); it's harmless otherwise.
- Lunar Client's modpack support and the Wynncraft modpack's game versions change over time — check the Modrinth page for the current version list.

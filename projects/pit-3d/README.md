# The Pit 3D — Playable 3D Hypixel Pit Prototype

> **Status:** 🧪 Prototype — playable in the browser (headless smoke test passed; not yet played by a human)
> **Category:** 3D browser game (Three.js) / Hypixel Pit homage

![The Pit 3D gameplay screenshot](screenshot.png)

## What is it?

A **real-time 3D first-person arena game** that runs in the browser with no build step — a Hypixel Pit-style pit where you run around a stone arena with a sword, fight AI players (bots), earn gold and XP, level up, and buy better gear in a shop. Everything is in two files: `game/index.html` and `game/game.js` (Three.js from a CDN).

This is the "make the Discord Pit bot a real 3D game" project. Discord chat bots can't render 3D in a text channel — the real way to put a 3D game "in Discord" is a web game like this, which can later be wrapped as a **Discord Activity** (embedded app that runs inside a voice channel). This prototype is the playable foundation for that.

## Why it exists

The Discord bot version (`projects/discord-pit-bot/`) is a text RPG. This is the 3D version people can actually run around and play.

## Who it's for

- Friends / Discord communities who want a quick browser game to play
- A base to build a real multiplayer Pit clone on top of

## At a glance

| | |
| --- | --- |
| **Stack** | Three.js 0.188 (ES module via CDN import map) · plain HTML/CSS/JS · WebAudio beeps |
| **Platform** | Any modern desktop browser with WebGL2 + mouse (Chrome, Edge, Firefox, Safari) |
| **Build step** | None |
| **Cost** | Free |
| **Time to run** | 1 minute (serve the folder, open localhost) |
| **Difficulty** | Beginner to play; intermediate to extend |

## Controls

| Input | Action |
| --- | --- |
| `W A S D` / arrows | Move |
| Mouse | Look around (click to lock the pointer) |
| `LMB` | Attack (hold to keep swinging) |
| `Space` | Jump |
| `Shift` | Sprint |
| `B` | Open / close the shop |
| `Esc` | Pause / release the mouse |

## What's in the prototype

| System | Details |
| --- | --- |
| **World** | 60×60 stone arena with walls, 8 pillars, 8 gold-banded crates, 4 torch lights, spawn ring, drifting dust particles, sun + shadows |
| **Player** | First-person controller: pointer-lock look, walk/sprint, jump + gravity, knockback, collision with pillars/crates/walls, view bobbing, 3D sword viewmodel with swing animation |
| **Bots** | 7 Minecraft-style AI players with name + health-bar labels projected over 3D. They wander, chase you within 16 blocks, punch you in melee, get knocked back, die, and respawn after 6 s |
| **Combat** | 4.4-block sword reach + aim cone, 0.45 s swing cooldown, damage = weapon + 0–2 random; bots hit for 4–5 minus armor |
| **Progression** | Kill = +10 gold, +20 XP, +1 kill, +1 streak · XP to next level = `100 × level` · level-up = +50 gold · death = −5 gold, streak reset, 3 s respawn |
| **Shop** (`B`) | Iron Sword 50 g (+2 dmg) · Diamond Sword 200 g (+5 dmg) · Diamond Armor 300 g (−3 damage taken) — permanent, saved |
| **HUD** | Level/XP bar, gold, kills, streak, HP bar, weapon/armor, bots alive, leaderboard (you + bots), kill feed, damage vignette, crosshair, pause/death overlays |
| **Saves** | Gold, XP, level, kills, best streak, weapon, armor → `localStorage["pit3d_save_v1"]` |
| **Audio** | Tiny WebAudio synth: hit, kill, level-up, hurt, death, purchase (no asset files) |
| **Test hooks** | `window.__pit` exposes state/functions for automated smoke tests |

## 30-second quick start

```powershell
cd "projects\pit-3d\game"
python -m http.server 8080
# open http://localhost:8080 and click "Click to play"
```

> Serve it over `http://` (not `file://`) — ES modules are blocked from `file://` in most browsers. Any static host works too.

## Files

| File | What it is |
| --- | --- |
| [`game/index.html`](game/index.html) | Page shell, HUD, overlays, CSS, Three.js import map |
| [`game/game.js`](game/game.js) | The whole game (~800 lines, commented) |
| [`screenshot.png`](screenshot.png) | Gameplay screenshot |

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — full-game roadmap: real multiplayer, Discord Activity, Pit mechanics (kits, enchants, events, prestige), risks
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — architecture, formulas, AI, collision, shop, saves, test results
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — run it, play it, host it, publish it, troubleshoot

## Open questions / known gaps

- **Bots only** — no real multiplayer yet (that needs an authoritative server; see POSSIBILITIES).
- **Not a full Pit replica yet** — no kits, enchantments, mystic items, real Pit maps, events (Beast/Raffle/Squads/Careful), prestige, trading, or a server-side economy.
- **Not wrapped as a Discord Activity** — needs HTTPS hosting + Discord Embedded App SDK.
- **Desktop only** — pointer lock + mouse + keyboard; no touch controls.
- **CDN dependency** — Three.js loads from jsDelivr; vendor it locally for offline use.
- **Hypixel IP** — fan homage name only; rename and use original assets before publishing widely.

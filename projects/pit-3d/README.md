# The Pit 3D — Playable 3D Hypixel Pit Prototype

> **Status:** 🧪 Prototype — playable in the browser (17/17 headless smoke checks pass; not yet played by a human)
> **Category:** 3D browser game (Three.js) / Hypixel Pit homage

![The Pit 3D gameplay screenshot](screenshot.png)

## What is it?

A **real-time 3D first-person arena game** that runs in the browser with no build step — a Hypixel Pit-style pit where you fight AI players with swords and bows, earn gold and XP, enchant **mystic items** at the Mystic Well, climb to level 120, and **prestige** through the full 50-prestige table to earn renown for permanent upgrades.

Built on Three.js (CDN import map) with plain HTML/CSS/JS. Files: `game/index.html`, `game/game.js`, `game/enchants.js` (all 141 Pit mystic enchantments from pit.wiki), `game/tools/build_enchants.py`.

## Why it exists

The Discord bot version (`projects/discord-pit-bot/`) is a text RPG. This is the 3D version people can actually run around and play — and a foundation for a real multiplayer Pit clone / Discord Activity later.

## Who it's for

- Friends / Discord communities who want a quick browser game to play
- Hypixel Pit fans who want to see mystics + prestiges in 3D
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
| `1` / `2` | Switch held weapon: sword / bow |
| `LMB` | Attack with sword (hold to keep swinging) |
| `RMB` | Block with sword (enables Bruiser / Bullet Time / Duelist / Assassin) · hold to draw and release to fire the bow |
| `Space` | Jump · with the **Double-jump** pants enchant, press in midair to launch forward |
| `Shift` | Sprint |
| `Q` | Eat a golden apple / golden head (heal 2♥ + 4♥ absorption) |
| `X` | Use an item from your pants enchants (TNT, Instaboom, snowballs, eggs, snowman, planks) |
| `F` | Break nearby obsidian (Purple Gold) |
| `C` | Fire a Telebow arrow (teleports you where it lands) |
| `B` | Shop (Iron Sword 50g, Diamond Sword 200g, Diamond Armor 300g) |
| `M` | **Mystic Well** — enchant fresh items, equip/repair your mystics |
| `P` | **Prestige & Renown** — prestige and buy renown upgrades |
| `Esc` | Pause / close panel / release mouse |

## What's in the prototype

| System | Details |
| --- | --- |
| **World** | 60×60 stone arena, walls, 8 pillars, 8 gold-banded crates, 4 grass patches, 4 torch lights, spawn ring, drifting dust, sun + shadows |
| **Player** | First-person controller: pointer-lock look, walk/sprint, jump + gravity, knockback, collision, view bobbing, sword + bow viewmodels with swing/draw animation |
| **Bots** | 7 Minecraft-style AI players with name + HP-bar labels. Some wear leather/diamond armor, ~28% are **archers** (shoot arrows from range), ~18% have a **bounty**. They wander, chase, melee or shoot, get stunned/slowed/weakened, fly from The Punch, die and respawn after 6 s |
| **Combat** | Sword reach 4.4 + aim cone, 0.45 s cooldown, crits when falling, blocking, bow draw/release (4–8 base dmg), arrows with gravity, knockback, golden apples |
| **Mystics** | **Mystic Well** (T1 1,000g · T2 4,000g · T3 8,000g + 1 fresh pants) · T1/T2/T3 tiers with common + RARE enchants · 5 lives per item, lost on death (saved by Divine Miracle / Divine Intervention) · repair 300g/life · fresh items drop from kills (~5% base, boosted by Pants Radar + Mysticism) · equip sword/bow/pants · **all 141 Pit enchants in data and wired** (see below) |
| **Prestige** | Levels 1–120 with the real pit.wiki XP table (15 → 1,500 per level) · **full 50-prestige table** (multiplier 1× → 100,000×, gold cost 10,000 → 2,000,000) · renown gains 10/20/30/40/50/75/100/250/100 · bracket colors · resets level/gold/streak, keeps mystics + renown upgrades · Fast Pass starts you at level 50 |
| **Renown shop** | 10 upgrades with real effects: Tenacity, Scam Artist, Renown Gold Boost, Renown XP Bump, Mysticism (I–X, gates T3 + pants enchanting), Extra Hearts, Armory, Celebrity, Divine Intervention, Fast Pass |
| **Perks** | 17 Pit perks bought with gold, level-gated, **3 active slots** (panel `P`): Golden Heads, Trickle-down, Strength-Chaining, Bonk!, Bounty Hunter, Safety First, Spammer, Gladiator, Vampire, Overheal, Rambo, Dirty, First Strike, Streaker, Thick, Recon, Marathon |
| **v3 world systems** | Bounty (grows +50 per kill, resets on death) · water + lava pools · 6 respawning obsidian blocks (`F`) · gold-ingot + armor pickups · contracts (kill / gold / arrow objectives) · major **Beast** event every ~2 min (80 HP boss bot → +500g + renown) · throwables, placeables & allies (`X`) |
| **HUD** | Colored level + prestige, XP bar, renown, gold, kills, streak, HP + absorption bar, weapon/bow/arrows/armor/apples/bots, leaderboard, kill feed, damage vignette, crosshair, pause/death/panel overlays |
| **Saves** | Everything (gold, prestige gold, XP, level, prestige, renown, kills, mystics, equipped, fresh items, upgrades) → `localStorage["pit3d_save_v2"]` |
| **Audio** | WebAudio synth: hit, kill, level-up, hurt, death, purchase, bow, magic |

### Mystic enchantments (from pit.wiki)

| Category | In data (`enchants.js`) | Effects wired in `game.js` | Not simulated (excluded from roll pool) |
| --- | --- | --- | --- |
| 🗡️ **Sword** | 46 | **46 / 46** | — |
| 🏹 **Bow** | 34 | **34 / 34** | — |
| 👖 **Pants** | 61 | **61 / 61** | — |
| **Total** | **141** | **141 / 141** | 0 |

Every enchant has its real name, rarity (RARE!), and all three tier descriptions in `game/enchants.js`. **All 141 are rollable and wired to working effects** — v3 added the systems the last 21 needed: bounty (Billy, Self-checkout), water/lava pools (McSwimmer), obsidian + ingots (Purple Gold, Pebble), contracts (Negotiator), throwables/placeables + allies (Creative, Eggs, Snowballs, TNT, Instaboom, Snowmen Army, Wolf Pack, Pit Blob, Martyrdom), major events (Paparazzi), Telebow, Mixed Combat, What doesn't kill you, Lodbrok, Hunt the Hunter.

### Prestige table (exact, from pit.wiki/Prestige)

| Prestige | Multiplier | Gold to next prestige | Renown on reaching it |
| --- | --- | --- | --- |
| 0 | 1× | 10,000 | — |
| I | 1.1× | 20,000 | 10 |
| II–IV | 1.2×–1.4× | 20,000–30,000 | 10 |
| V–IX | 1.5×–3× | 35,000–60,000 | 20 |
| X | 4× | 70,000 | 20 |
| XI–XIV | 5×–8× | 80,000–125,000 | 30 |
| XV–XIX | 9×–16× | 150,000–300,000 | 30–40 |
| XX–XXV | 18×–36× | 350,000–800,000 | 40–50 |
| XXVI–XXX | 40×–100× | 900,000–1,000,000 | 75–250 |
| XXXI–L | 101×–100,000× | 1,000,000–2,000,000 | 100 |

Full 51-row table lives in `PRESTIGE_TABLE` in `game.js`.

## Screenshots

| | |
| --- | --- |
| ![Mystic Well](screenshot-mystic.png) | ![Prestige & Renown](screenshot-prestige.png) |
| Mystic Well — enchant fresh items, see your mystics' enchants and lives | Prestige & Renown — eligibility, renown shop |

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
| [`game/index.html`](game/index.html) | Page shell, HUD, panels (shop / mystic / prestige), CSS, Three.js import map |
| [`game/game.js`](game/game.js) | The whole game (~1,800 lines, commented) |
| [`game/enchants.js`](game/enchants.js) | All 141 Pit mystic enchants + tier descriptions (auto-generated) |
| [`game/tools/build_enchants.py`](game/tools/build_enchants.py) | Regenerates `enchants.js` from pit.wiki |
| `screenshot*.png` | Gameplay, Mystic Well, Prestige panels |

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — roadmap: remaining enchants, real multiplayer, Discord Activity, full Pit mechanics, risks
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — architecture, formulas, enchant engine, prestige/renown, mystic well, AI, tests
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — run it, play it, host it, publish it, troubleshoot

## Open questions / known gaps

- **Bots only** — no real multiplayer yet (needs an authoritative server; see POSSIBILITIES).
- **All 141 enchants are wired**, some as prototype approximations (e.g. Hunt the Hunter checks whether the attacker bot has a bounty; Martyrdom is a damage burst; Assassin triggers while blocking instead of sneaking).
- **Renown shop is a 10-upgrade subset** of the full wiki list; **perks: 17 of 28** from pit.wiki/Perks are implemented (3 active slots) — Mineman, Lucky Diamond, Fishing Rod, Lava Bucket, Olympus, Soup, Co-op Cat, Assistant (to the) Streaker, Conglomerate, Kung Fu Knowledge and Barbarian are not; killstreaks, megastreaks, the item shop, dark/rage pants, and major events beyond Beast aren't simulated.
- **Prestige cooldown (2h in the real Pit) is not enforced** — prestige instantly once eligible.
- **Mystic drop rate is boosted** to 5% base (real Pit is ~0.2–0.6%) so mystics are reachable in a short session.
- **Not wrapped as a Discord Activity** — needs HTTPS hosting + Discord Embedded App SDK.
- **Desktop only** — pointer lock + mouse + keyboard; no touch controls.
- **CDN dependency** — Three.js loads from jsDelivr; vendor it locally for offline use.
- **Hypixel IP** — fan homage name only; rename and use original assets before publishing widely.

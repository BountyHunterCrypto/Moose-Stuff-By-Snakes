# The Pit 3D — Possibilities

What it takes to go from this prototype (now with mystics + the full prestige system) to a full 3D Pit game people actually play.

## Core use cases

1. **Browser 3D arena game** — open a link, click, fight bots with swords/bows, enchant mystics, prestige, climb the renown shop.
2. **Friends/Discord game night** — host on any static site and share the URL.
3. **Foundation for a real multiplayer Pit clone** — client, combat, mystics, prestige, renown and HUD exist; the missing piece is a server.
4. **Discord Activity** — run the same web game inside a Discord voice channel.

## Done (v3)

- [x] First-person 3D arena, 7 bots (armor / archers / bounties), sword + bow combat, blocking, golden apples
- [x] Levels 1–120 with the real pit.wiki XP table
- [x] Full 50-prestige table (multipliers, gold costs, renown gains, bracket colors, Fast Pass)
- [x] Renown currency + 10-upgrade renown shop with real effects
- [x] Mystic Well (T1/T2/T3 costs + Mysticism gates), mystic sword/bow/pants, 5 lives, repair, drops
- [x] All 141 Pit mystic enchants in data; 120 with working effects (sword 46/46, bow 31/34, pants 43/61)
- [x] **v3:** all **141/141 enchants wired** — bounty, water/lava pools, obsidian + ingots, contracts, throwables/placeables/allies, Beast event, Telebow, Mixed Combat, What doesn't kill you, Lodbrok, Hunt the Hunter
- [x] **v3:** 17 gold-bought perks (3 active slots) from pit.wiki/Perks

## Roadmap

### Phase 1 — Finish the single-player systems
- [ ] **Remaining 5 perks** — Mineman, Lucky Diamond, Fishing Rod, Lava Bucket, Olympus, Soup, Co-op Cat, Assistant (to the) Streaker, Conglomerate, Kung Fu Knowledge, Barbarian (need fishing, item shop, megastreaks, or fist combat)
- [ ] **More events** — Raffle, Careful, Squads, Blockhead, Spire (only Beast exists)
- [ ] **More renown shop content** — the full wiki list: perk unlocks (Overheal, Dirty, Rambo, Thick, First Strike, Recon, Soup, Conglomerate…), megastreak bundles (Beastmode, Hermit, Highlander, Magnum Opus, To the Moon, Uberstreak), shop items (Iron Pack, Diamond Leggings, Combat Spade, First-Aid Egg, Bounty Solvent, Tactical Insertion, Pants Bundle, Jump Boost IV), Inventory Management, Heresy/Pure Rage dark/rage pants, cosmetics
- [ ] **Perks + killstreaks + megastreaks** — the other half of Pit progression (perk slots, killstreak bundles, megastreak triggers at 50/100 kills)
- [ ] **Events** — Beast (a bot becomes a boss), Raffle (gold tickets), Careful, Squads; renown rewards
- [ ] **Item shop** — golden apples, obsidian, arrows, diamond armor pieces, First-Aid Egg
- [ ] **Dark pants / Rage pants / Aqua pants / Sewer pants** (Mystic Well page lists costs + Heresy/Pure Rage requirements)
- [ ] **Mystic drop tuning** — real Pit rates (~0.2–0.6%) vs prototype-friendly 5%; a difficulty/game-speed setting
- [ ] **2-hour prestige cooldown** toggle
- [ ] **Better bot AI** — strafing, retreating when low HP, using gear, fighting each other, group aggro
- [ ] **More maps** — actual Pit layout: spawn ledges, central arena, tunnel, lava corners
- [ ] **Settings menu** — sensitivity, FOV, volume, quality, reset save; touch controls for mobile
- [ ] **Offline support** — vendor `three.module.js` + service worker

### Phase 2 — Real multiplayer (the big one)
- [ ] **Authoritative Node server** (`ws` or [Colyseus](https://colyseus.io/)) — rooms, server-side positions, health, gold, kills, mystics, prestige
- [ ] **Server-validated combat** — client sends "attack"/"fire", server checks range/cooldown and applies damage
- [ ] **Bots fill empty slots** — port the AI to the server
- [ ] **Persistence** — SQLite/Postgres instead of localStorage; global leaderboards
- [ ] **Anti-cheat basics** — speed/teleport/attack-rate checks, rate limits

### Phase 3 — Discord Activity
- [ ] Wrap the client with the Discord Embedded App SDK (OAuth2, `ready`, voice channel context)
- [ ] HTTPS hosting (Cloudflare Pages / Vercel / VPS + Caddy)
- [ ] Register the app → Activities → URL mapping; launch from a voice channel
- [ ] Discord identity → in-game display name/avatar

### Phase 4 — Full Pit mechanics
- [ ] Trading / auction house, item drops on death, spawn protection, safe zones
- [ ] Rotating maps, NPCs, anti-cheat, moderation tools, reporting

## Effort vs. value matrix

| Idea | Effort | Value | Priority |
| --- | --- | --- | --- |
| Bounty system + 3 enchants | S | Medium | 1 |
| Water zones + McSwimmer | S | Low | 2 |
| Placeable items (planks/eggs/TNT) + enchants | M | Medium | 3 |
| Perks + killstreaks | L | High | 4 |
| Events (Beast/Raffle/Careful) | M | High | 5 |
| Real multiplayer server (Phase 2) | L | 🔥 Highest | 6 |
| Discord Activity wrapper | M | High | 7 |
| Settings + touch controls | M | Medium | 8 |
| Full renown shop + megastreaks | L | Medium | 9 |

## Risks & constraints

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| **Hypixel IP / trademark** — name, maps, art, item names | High if published as "Hypixel Pit" | High (takedown) | Rename (e.g. "The Hex0rb Pit 3D"), original maps/models, describe as "inspired by" |
| Scope creep — "full replica" is a months-long project | High | High | Ship in phases; every system is data-driven and easy to extend |
| Balance: the real Pit grind (120 levels × 50 prestiges, 1,000–8,000g enchants) is brutal in a prototype | High | Medium | Tunable constants (`WELL_COSTS`, `MYSTIC_DROP_BASE`, `RENOWN_UPGRADES`) or a "fast mode" |
| Multiplayer cheating (client-authoritative) | High once multiplayer exists | High | Authoritative server, validation, rate limits |
| Wiki data drift (enchant text/costs change) | Low | Low | `tools/build_enchants.py` regenerates `enchants.js`; tables in `game.js` are small |
| Renown upgrade requirement levels are approximate for late upgrades | Medium | Low | Verify against pit.wiki/Renown and update `RENOWN_UPGRADES` |
| CDN outage blocks the game | Low | Medium | Vendor Three.js locally |
| Performance on low-end laptops | Medium | Medium | Quality setting, shadow toggle, pixel-ratio cap |

## Things that could kill it

- Trying to build the entire Pit replica in one go instead of iterating on the prototype.
- Using Hypixel's name/assets publicly.
- No server → it stays a single-player toy.

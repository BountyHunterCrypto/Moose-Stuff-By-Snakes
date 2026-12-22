# The Pit 3D — Possibilities

What it takes to go from this playable prototype to a full 3D Pit game people actually play.

## Core use cases

1. **Browser 3D arena game** — open a link, click, run around a pit, fight bots, level up, buy gear.
2. **Friends/Discord game night** — host on any static site and share the URL.
3. **Foundation for a real multiplayer Pit clone** — the client, combat, shop and HUD are already there; the missing piece is a server.
4. **Discord Activity** — run the same web game inside a Discord voice channel (the actual way to have a 3D game "in Discord").

## Roadmap

### Phase 1 — Make the single-player prototype genuinely good
- [ ] **More gear tiers** — leather/chainmail/iron/diamond/gold with attack/defense stats, armor as a visible change
- [ ] **Consumables** — golden apples / healing potions on a hotbar (keys 1–3), speed potions
- [ ] **More weapons & attack feel** — sword sweep/particles, hit sound variety, crit on jump-attack, knockback enchant
- [ ] **Better bot AI** — strafing, retreating when low HP, using different weapons, fighting each other, group aggro
- [ ] **More maps** — an actual pit layout: elevated spawn ledges, a central arena, underground tunnel, lava corners
- [ ] **Pit events (single-player versions)** — *Beast* (a super-strong bot spawns; kill it for a jackpot), *Raffle* (gold tickets), *Careful* (double gold, more damage), timed announcements
- [ ] **Settings menu** — mouse sensitivity, FOV, volume, quality (shadows on/off), reset save
- [ ] **Mobile / touch controls** — virtual joystick + look drag + attack button (needed if people play from phones)
- [ ] **Performance pass** — instancing for crates/pillars, lower shadow map, pixel-ratio cap option
- [ ] **Offline support** — vendor `three.module.js` locally and add a tiny service worker

### Phase 2 — Real multiplayer (the big one)
- [ ] **Authoritative Node server** (`ws` or [Colyseus](https://colyseus.io/)) — rooms, server-side player positions, health, gold, kills
- [ ] **Client prediction + interpolation** — smooth movement over the network
- [ ] **Server-validated combat** — the client sends "attack", the server checks range/cooldown/line-of-sight and applies damage (never trust the client)
- [ ] **Bots fill empty slots** — same AI logic ported to the server so a lobby is never empty
- [ ] **Leaderboard + persistence** — SQLite/Postgres instead of localStorage; global leaderboard
- [ ] **Account names / guest sessions** — display names, optional Discord login
- [ ] **Anti-cheat basics** — speed/teleport/attack-rate checks, rate limits

### Phase 3 — Discord Activity
- [ ] **Wrap the client with the Discord Embedded App SDK** (`@discord/embedded-app-sdk`): OAuth2 handshake, `ready`, channel/voice context
- [ ] **Host over HTTPS** (Cloudflare Pages / Vercel / a VPS with Caddy) — Discord Activities require HTTPS
- [ ] **Register the app** in the Discord Developer Portal → Activities → set the URL mapping (`/` → hosted game)
- [ ] **Voice-channel launch** — Activity button inside a voice channel; players in the voice channel join the same room
- [ ] **Discord identity** → display name/avatar in-game; link to the Discord server

### Phase 4 — Full Pit mechanics (if going for "LITERAL replica")
- [ ] Kits / perk loadouts, renown/prestige, mystic enchantments, killstreak rewards, bounties
- [ ] Trading / auction house, item drops on death, spawn protection, safe zones
- [ ] Real Pit events (Beast, Raffle, Squads, Careful, Auction), rotating maps, NPCs
- [ ] Anti-cheat, moderation tools, reporting

## Extensions & integrations

| Integration | What it adds | Effort | Value |
| --- | --- | --- | --- |
| Colyseus / ws + Node | Real multiplayer rooms | L | 🔥 Highest |
| Discord Embedded App SDK | Game inside Discord voice channels | M | High |
| Cloudflare Pages / Vercel | Free HTTPS hosting | S | High |
| SQLite / Postgres | Global persistence + leaderboards | M | Medium |
| `projects/discord-pit-bot` | Chat version + Discord bot for announcements, invites, linking accounts | S | Medium |
| Three.js addons (PointerLockControls, GLTF loader) | Custom models instead of boxes | M | Medium |

## Monetization / value paths

> A fan game — don't monetize on Hypixel's IP. If it grows, make it original.

| Path | How it works | Realistic upside | Effort |
| --- | --- | --- | --- |
| Free browser game + Discord server | Fun/rep, community | Rep | S |
| Cosmetic supporter perks (original name/assets) | Skins, trails, name colors | Low | M |
| Roblox version | Roblox has real Pit-style games with big audiences; port the design there | Medium–High (audience) | L |

## Audience & distribution

- **Audience:** Hypixel Pit fans, friends, Discord communities, r/WebGames, itch.io browser game crowd
- **Channels:** GitHub Pages / itch.io link, Discord, TikTok/YouTube clips of bot fights
- **Hook:** "The Pit, but it's a 3D browser game you can play with one click."

## Effort vs. value matrix

| Idea | Effort | Value | Priority |
| --- | --- | --- | --- |
| Consumables + more gear | S | High | 1 |
| Better bot AI | S | High | 2 |
| Settings menu | S | Medium | 3 |
| Vendor Three.js locally | S | Medium | 4 |
| Real multiplayer server (Phase 2) | L | 🔥 Highest | 5 |
| Discord Activity wrapper | M | High | 6 |
| Touch controls | M | Medium | 7 |
| Pit events | M | High | 8 |
| Full Pit mechanics | XL | High | 9 |

## Risks & constraints

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| **Hypixel IP / trademark** — name, maps, art, item names | High if published as "Hypixel Pit" | High (takedown) | Rename (e.g. "The Hex0rb Pit 3D"), original maps/models/names, describe as "inspired by" |
| Scope creep — "full replica" is a months-long project | High | High | Ship the prototype, then Phase 2 multiplayer; treat later phases as milestones |
| Multiplayer cheating (client-authoritative) | High once multiplayer exists | High | Authoritative server, server-side validation, rate limits |
| Hosting costs for a game server | Medium | Medium | Small VPS / free tiers for early playtests; static client is free |
| Discord Activity requirements (HTTPS, app review for large audiences) | Medium | Medium | Host on HTTPS from day one; register early |
| Performance on low-end laptops | Medium | Medium | Quality setting, shadow toggle, pixel-ratio cap |
| CDN outage blocks the game | Low | Medium | Vendor Three.js locally |
| Browser pointer-lock/WebGL differences | Low | Medium | Show clear "click to play" prompt; test Chrome/Edge/Firefox |
| Losing player data (localStorage) | Medium | Low | Export/import save, or server-side saves in Phase 2 |

## Things that could kill it

- Trying to build the entire Pit replica in one go instead of shipping the prototype and iterating.
- Using Hypixel's name/assets publicly.
- No server → it stays a single-player toy.

# The Pit 3D — Step-by-Step

## Prerequisites

| Requirement | Notes |
| --- | --- |
| Desktop browser with WebGL2 | Chrome, Edge, Firefox, or Safari (recent) |
| Mouse + keyboard | Pointer lock and WASD are required |
| Python 3 (optional) | To serve the folder locally: `python -m http.server` |
| Internet | Three.js loads from jsDelivr (or vendor it locally — see step 8) |

---

## 1. Run it locally

```powershell
cd "projects\pit-3d\game"
python -m http.server 8080
```

Open **http://localhost:8080** in your browser.

> Don't double-click `index.html` (`file://`) — browsers block ES module imports from `file://`. Any static server works (Python, `npx serve`, VS Code Live Server, etc.). If port 8080 is busy, use another port and open that URL.

## 2. Play — the basics

1. Click **"Click to play"** (allow the mouse lock prompt).
2. **W A S D** move · mouse look · **Space** jump · **Shift** sprint.
3. **1** = sword, **2** = bow. **LMB** attacks with the sword. **RMB** blocks with the sword, or hold to draw + release to fire the bow.
4. Walk up to a bot and click to swing. Kills give gold + XP (bots also drop a small gold pickup).
5. **Q** eats a golden apple (heal 2♥ + 4♥ absorption). Apples and arrows refill when you kill a bot.
6. **B** opens the shop: Iron Sword 50g, Diamond Sword 200g, Diamond Armor 300g.
7. **X** uses an item from your pants enchants (TNT, Instaboom, snowballs, eggs, snowman, planks) · **F** breaks nearby obsidian · **C** fires a Telebow arrow.
8. **Esc** pauses; progress saves automatically in this browser.

## 3. Mystics — the Mystic Well (`M`)

1. Kill bots until you find a **Fresh Mystic** item (purple message in the feed). You start with 1 fresh sword, 1 fresh bow, and 2 fresh pants.
2. Press **M** → pick the **Sword / Bow / Pants** tab.
3. Enchant a fresh item:
   - **Tier I** — 1,000g → 1 common enchant (I–II). Needs Mysticism I.
   - **Tier II** — 4,000g → 1–2 common enchants (I–II). Needs Mysticism I.
   - **Tier III** — 8,000g + 1 fresh pants → 1 RARE enchant + 1–2 common enchants (I–III). Needs Mysticism IV.
   - **Pants** require Mysticism IX to enchant.
4. The item is auto-equipped if that slot is empty. In **Your mystic items** you can **Equip** other items and **Repair** missing lives (300g per life).
5. Each mystic has **5 lives**. Dying costs 1 life on every equipped mystic (unless Divine Miracle / Divine Intervention saves it). At 0 lives the item breaks.
6. Enchant effects are listed on each item with the wiki description. RARE enchants are marked ★.

> Renown upgrades like **Mysticism** are bought in the Prestige panel (`P`) — you need at least Prestige I first.

## 4. Prestige & Renown (`P`)

1. Level up to **120** (XP bar in the top-left; XP comes from kills and Combo: XP / crit gold etc.).
2. While leveling, **earn** the gold shown in the Prestige panel (gold earned since your last prestige — spending doesn't reduce it).
3. Press **P** → the **Prestige!** button lights up when both conditions are met. Click it:
   - Your prestige goes up (I → L), you gain **Renown** (10 for I–IV, 20 for V–X, 30 for XI–XV, 40 for XVI–XX, 50 for XXI–XXV, 75 for XXVI–XXVIII, 100 for XXIX, 250 for XXX, 100 for XXXI–L).
   - Level resets to 1 (or 50 with Fast Pass), gold and prestige gold reset to 0, streak resets.
   - Your mystics, fresh items and renown upgrades are kept.
   - Your level color changes every 5 prestiges.
4. Spend Renown in the **Renown shop** (same panel):
   - **Tenacity** — heal on kill (5 tiers)
   - **Scam Artist** — cheaper Mystic Well (5 tiers)
   - **Renown Gold Boost** — +2.5% gold/kill per tier (10 tiers)
   - **Renown XP Bump** — +1 XP/kill per tier (10 tiers)
   - **Mysticism** — more mystic drops; IV unlocks Tier III enchanting, IX unlocks pants enchanting (10 tiers)
   - **Extra Hearts** — +1♥ max HP per tier (2 tiers)
   - **Armory** — +8 arrows on spawn/kill per tier (4 tiers)
   - **Celebrity** — double gold from kills
   - **Divine Intervention** — chance to keep mystic lives on death (3 tiers, prestige V)
   - **Fast Pass** — start future prestiges at level 50 (prestige X)

## 4b. Perks, bounty, contracts & events

- **Perks** are in the Prestige panel (`P`) under the Renown shop: buy with gold once you reach the perk's level, up to **3 active** at a time (click Activate / Deactivate).
- **Bounty** (HUD) grows +50 per kill and resets on death — some enchants (Billy, Self-checkout) and the Bounty Hunter perk scale with it.
- **Contracts** (HUD) ask for kills, gold earned, or arrow hits; finishing one pays 200g (×Negotiator).
- **Beast event**: every ~2 minutes a bot turns into a 👹 Beast (80 HP) for 60 s — kill it for +500g (and +2 renown at prestige I+). Paparazzi multiplies the reward.

## 5. Test checklist

- [ ] Arena, bots, sword and HUD render (no black screen)
- [ ] Mouse look + WASD + jump + sprint work; `1`/`2` swaps sword/bow viewmodel
- [ ] Sword hits damage bots; killing gives gold, XP, kills, feed message, respawn later
- [ ] `2` + hold RMB + release fires an arrow that damages a bot
- [ ] `Q` eats an apple (HP/absorption go up, apple count drops)
- [ ] `B` shop purchase changes weapon/armor
- [ ] `M` opens the Mystic Well; enchanting a fresh sword spends gold and adds an item with enchants + 5 lives
- [ ] Dying costs a life on equipped mystics and shows "YOU DIED", respawn after 3 s
- [ ] `P` opens Prestige & Renown; with level 120 + enough earned gold, Prestige! works and grants renown
- [ ] Buying Mysticism / Tenacity / Extra Hearts updates the shop and takes effect
- [ ] Reloading the page keeps level, prestige, renown, gold, mystics, perks and upgrades
- [ ] `P` shows the Perks section; buying one with enough gold/level adds it and activates it
- [ ] `F` near obsidian gives gold; `X` uses TNT/eggs/snowballs/snowman/planks if you have them
- [ ] Beast event banner appears and killing the Beast pays out

## 6. Host it for other people

Any static host works because it's just three files (`index.html`, `game.js`, `enchants.js`):

| Host | How |
| --- | --- |
| **GitHub Pages** | Copy `game/` to the root of a repo (or a `docs/` folder on a `gh-pages` branch) → Settings → Pages → deploy from branch |
| **Netlify Drop** | Drag the `game/` folder onto https://app.netlify.com/drop |
| **Cloudflare Pages / Vercel** | Connect the repo, output directory `projects/pit-3d/game` |
| **itch.io** | Upload a zip of `game/` as an HTML5 project (`index.html`) |

## 7. Use it as a Discord Activity (outline — not built yet)

Discord bots can't draw 3D in a chat channel. The way to put this game *inside* Discord is a **Discord Activity**:

1. Host the game over **HTTPS** (Cloudflare Pages / Vercel / VPS with Caddy).
2. Create an app in the Discord Developer Portal → **Activities** → enable → set the URL mapping (`/` → your HTTPS URL).
3. Add the Discord **Embedded App SDK** to `index.html`: OAuth2 handshake (`discordSdk.ready()`, `commands.authorize`, `authenticate`), then use the channel/instance ID to join a shared room.
4. Launch from a voice channel. Real multiplayer still needs a WebSocket server (see POSSIBILITIES Phase 2).

## 8. Make it work offline / without the CDN

1. Download `three.module.js` from https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js into `game/vendor/three.module.js`.
2. Change the import map in `index.html`: `{ "imports": { "three": "./vendor/three.module.js" } }`.

## 9. Tweak the game / refresh enchant data

- Everything tunable is at the top of `game.js`: `CONFIG` (speeds, bot count/damage, shop, save key), `MYSTIC_DROP_BASE`, `WELL_COSTS`, `WELL_REQ`, `REPAIR_COST_PER_LIFE`, `RENOWN_UPGRADES`, `PRESTIGE_TABLE`, `UNSUPPORTED_ENCHANTS`.
- Refresh the enchant database from the wiki:
  ```powershell
  python game/tools/build_enchants.py
  ```
- Reset your save: DevTools console → `__pit.resetSave()` → reload.
- Test hooks: `window.__pit` exposes `player`, `bots`, `enchantFresh`, `doPrestige`, `buyRenown`, `releaseArrow`, `damagePlayer`, `killBot`, etc.

## 10. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Blank page / nothing renders | Opened via `file://` (module blocked) or CDN unreachable | Serve over `http://localhost`; check internet; vendor Three.js |
| "Click to play" does nothing | Pointer lock denied (not a user gesture / iframe) | Click directly on the button; use a top-level tab |
| Mouse look not working | Pointer lock lost (Esc) | Click the page again |
| Bots too hard / too easy | Tuning | Edit `CONFIG.botDamage`, `botAttackCooldown`, `botCount`, `botChaseRange` |
| Can't enchant pants | Mysticism IX not bought (needs Prestige V for the last tier) | Buy Mysticism in `P`; or lower `WELL_REQ.pants` for testing |
| Can't afford T3 / long grind | Prototype economy | Raise `MYSTIC_DROP_BASE`, lower `WELL_COSTS`, or give gold via `__pit.gainGold(10000)` in the console |
| Prestige button disabled | Need level 120 **and** enough gold earned this prestige | Check the two lines in the Prestige panel |
| Enchant does nothing | Shouldn't happen — data-only enchants are excluded from rolls | Check `UNSUPPORTED_ENCHANTS`; report which one |
| Progress not saved | Private/incognito mode or storage disabled | Use a normal window |
| Low FPS | Shadows + 4 point lights on weak GPU | Shrink window; disable `renderer.shadowMap.enabled`; remove torch lights |
| No sound | Browser autoplay policy | Click the page first |

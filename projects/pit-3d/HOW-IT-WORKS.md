# The Pit 3D — How It Works

Two files: `game/index.html` (shell, HUD, CSS, import map) and `game/game.js` (~800 lines, Three.js ES module). No bundler, no framework, no assets — textures are generated on `<canvas>` at runtime and sounds are synthesized with WebAudio.

## Architecture

```text
index.html
 ├─ CSS (HUD, overlays, shop, bot labels)
 ├─ <canvas id="game">          ← WebGL render target
 ├─ #hud                         ← DOM HUD (stats, HP, leaderboard, feed, labels, crosshair, vignette)
 ├─ #overlay                     ← start / pause / death screen ("Click to play")
 ├─ #shop                        ← shop overlay (B)
 └─ import map: "three" → https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js
        │
        ▼
game.js
 ├─ CONFIG        (arena size, speeds, combat numbers, bot settings, shop, XP curve, save key)
 ├─ player state  (hp, gold, xp, level, kills, streak, weapon, armor, pos, vel, yaw, pitch, dead…)
 ├─ world         (floor, walls, pillars, crates, torches, dust; obstacles[] AABBs)
 ├─ viewmodel     (3D sword attached to the camera; swing animation; blade color = weapon)
 ├─ bots[]        (7 × group of boxes + HTML label; AI state: wander/chase/attack/respawn)
 ├─ combat        (playerAttack ray/cone check → botTakeDamage; bot attack → damagePlayer)
 ├─ progression   (addXp, level-ups, gold, streak, saveProgress → localStorage)
 ├─ shop          (renderShop, buyItem, ownsUpgrade, toggleShop)
 ├─ audio         (WebAudio oscillator beeps)
 ├─ HUD           (updateHud, renderBoard, feed/renderFeed, updateLabels)
 ├─ input         (pointer lock, keys Set, mouse move/buttons, B/Esc, resize)
 └─ loop          (requestAnimationFrame + manual dt via performance.now; update(dt); render)
```

## World & collision

- **Arena:** 60×60 units (`arenaHalf: 30`), walls at ±30, 8 pillars (1.8×5.5×1.8) at fixed spots, 8 crates (1.3³) with gold bands, 4 torch point-lights, spawn ring at origin, 160 dust particles.
- **Textures:** `makeTexture()` draws a 64×64 canvas (base color, border, random specks) → `THREE.CanvasTexture` with `RepeatWrapping` + `NearestFilter`.
- **Collision:** every pillar/crate registers an AABB in `obstacles[]`. `resolveObstacles(pos, radius)` pushes a circle out of each box (closest-point test; if the center is inside, pushes out along the smallest axis) and clamps to the arena bounds. Used for both the player (`radius 0.42`) and bots (`0.45`).
- **Lights:** hemisphere light + directional sun with shadow map (1024², ortho ±38). `THREE.PCFShadowMap` (PCFSoft was removed in Three 0.188).

## Player controller

- **Look:** `pointerlockchange` tracks `locked`; `mousemove` adjusts `yaw` (−= movementX × 0.0022) and `pitch` (clamped ±1.45). Camera `rotation.order = 'YXZ'`.
- **Move:** forward/strafe from keys; direction rotated by yaw:
  `mx = -sin(yaw)·fwd + cos(yaw)·strafe`, `mz = -cos(yaw)·fwd - sin(yaw)·strafe`, normalized × speed (6.2 walk / 8.8 sprint).
- **Jump/gravity:** Space on ground → `vel.y = 8.8`; `vel.y -= 25·dt`; land at y ≤ 0.
- **Knockback:** `player.knock` vector added to movement and decayed with `e^(−7·dt)`.
- **Camera:** `pos.y + 1.62 + sin(walkPhase)·0.045` bob while moving on the ground.

## Combat formulas

| Thing | Formula / value |
| --- | --- |
| Player reach | 4.4 units (+0.5 tolerance) |
| Aim check | horizontal `dot(forward, toBot) ≥ 0.5` |
| Swing cooldown | 0.45 s (holding LMB auto-swings) |
| Player damage | `weapon.dmg + randInt(0, 2)` — wood 6, iron 8, diamond 11 |
| Bot knockback on hit | 0.55 units away from player |
| Bot HP | 20; hit flash 0.18 s (red emissive) |
| Bot aggro range | 16 units |
| Bot move speed | 2.9 chasing / 1.9 wandering |
| Bot attack range | 2.35 units; cooldown 1.1 s |
| Bot damage | `randInt(4, 5) − (armor ? 3 : 0)`, minimum 1 |
| Player knockback on hit | 6.5 impulse away from bot |
| Bot respawn | 6 s after death, random point ≥ 10 units from player |
| Player respawn | 3 s after death at the spawn ring, full HP |

## Progression

- **Kill bot:** `+1 kill`, `+1 streak`, `+10 gold`, `+20 XP`, `bestStreak = max(...)`.
- **Level up:** while `xp ≥ 100 × level`: `xp -= 100 × level`, `level++`, `+50 gold`.
- **Death:** `−5 gold` (clamped at 0), `streak = 0`, killer bot gets `+1 kill`.
- **Shop (`B`):** Iron Sword 50 g, Diamond Sword 200 g, Diamond Armor 300 g. Ownership: iron counts as owned if you have iron or diamond; diamond owned only if diamond; armor separate. Purchases are permanent and saved.

## Bots (AI)

Each bot is a `THREE.Group` of 6 boxes (body, head, 2 arms, 2 legs) in a random shirt color, plus an HTML label (name + HP bar) positioned every frame by projecting `(x, 2.25, z)` to screen space (`Vector3.project(camera)`).

Per frame (only while the game is running — pointer locked, shop closed):
1. If dead: tick respawn timer → `spawnBot()` at a random point.
2. If player alive and within 16 units: move toward the player until in attack range; attack when cooldown ready; face the player.
3. Otherwise wander: pick a random target every 2–5 s, walk toward it at 1.9 u/s.
4. Limbs swing while moving; right arm punches when attacking; `resolveObstacles()` keeps them out of pillars/crates.

## HUD / DOM

- Stats (`#level`, `#xp-fill`, `#gold`, `#kills`, `#streak`), HP bar, gear line, bots-alive counter — updated every frame in `updateHud()`.
- **Feed:** `feed(text, cls)` pushes `{text, cls, t: 5.5}`; timers tick down each frame and the list re-renders (max 6 messages).
- **Leaderboard:** `renderBoard()` sorts You + bots by kills, top 5, highlights You; refreshed on kills and once per second.
- **Overlays:** `showOverlay(title, sub, showButton)` switches between start/pause (controls shown) and death (controls hidden). Pointer lock is requested only from a user gesture (button click / canvas click).

## Save format

`localStorage["pit3d_save_v1"]` → `{ gold, xp, level, kills, bestStreak, weapon, armor }`. Written on kill, level-up, purchase, death. Loaded and validated on boot (unknown weapon falls back to `wood`).

## Audio

`initAudio()` creates an `AudioContext` on the first click (browser autoplay rules). `beep(freq, dur, type, gain, slideTo)` creates oscillator → gain → destination with an exponential fade. SFX: hit, kill (two-tone), level-up (arpeggio), hurt, death, purchase.

## Test hooks

`window.__pit` exposes `{ player, bots, CONFIG, scene, camera, renderer, attack, damageBot, damagePlayer, addXp, buy, feed, spawnBot, resetSave }` — used by the automated smoke test, harmless in normal play.

## Verification performed

- `node --input-type=module --check` on `game.js` → exit 0.
- **Headless Microsoft Edge** (puppeteer-core, SwiftShader WebGL, 1280×720) against a local static server:
  - page loaded, Three.js 0.188 fetched from jsDelivr, scene rendered, **0 page errors / console errors**
  - `damageBot(bots[0], 100)` → gold 100→110, kills 0→1, xp 0→20, bot hidden
  - `addXp(250)` → level 2, xp 170/200, gold +50
  - `buy('iron')` with 1000 gold → weapon `iron`, gold −50
  - `damagePlayer(999)` → `dead = true`, overlay title "YOU DIED", controls hidden
  - `localStorage` save written; leaderboard 5 rows; feed 4 rows
  - screenshot captured (see `screenshot.png`) showing arena, bots, labels, sword viewmodel and HUD
- **Not verified:** real human play (mouse feel, pointer lock on a real desktop, audio output, performance on real GPUs, long sessions).

## Limitations

- Single-player with AI bots only; no networking.
- One arena, three shop upgrades, no consumables, no kits/enchants/events.
- No mobile/touch support; no settings menu; no pause menu beyond releasing the pointer.
- Three.js loads from a CDN (needs internet on first load).
- Save data lives in one browser's localStorage.

# The Pit 3D — Step-by-Step

## Prerequisites

| Requirement | Notes |
| --- | --- |
| Desktop browser with WebGL2 | Chrome, Edge, Firefox, or Safari (recent) |
| Mouse + keyboard | Pointer lock and WASD are required |
| Python 3 (optional) | To serve the folder locally: `python -m http.server` |
| Internet | Three.js loads from jsDelivr (or vendor it locally — see step 6) |

---

## 1. Run it locally

```powershell
cd "projects\pit-3d\game"
python -m http.server 8080
```

Open **http://localhost:8080** in your browser.

> Don't double-click `index.html` (`file://`) — browsers block ES module imports from `file://`. Any static server works (Python, `npx serve`, VS Code Live Server, etc.).
>
> If port 8080 is busy, use another port (e.g. `8081`) and open that URL.

## 2. Play

1. Click **"Click to play"** — the browser locks your mouse (press **Allow** if it asks).
2. **W A S D** to move, mouse to look, **Space** to jump, **Shift** to sprint.
3. Walk up to a bot (they have a name + red HP bar above their head) and **left-click** to swing. Hold to keep swinging.
4. Killing a bot gives **+10 gold, +20 XP, +1 kill, +1 streak**. XP fills the green bar; at 100 × level you level up (+50 gold).
5. Press **B** to open the shop and buy **Iron Sword (50)**, **Diamond Sword (200)**, or **Diamond Armor (300)**.
6. Bots punch back. If you die you lose 5 gold and your streak, and respawn after 3 s.
7. **Esc** releases the mouse and pauses. Progress is saved automatically in this browser.

## 3. Test checklist

- [ ] Arena, bots, sword and HUD render (no black screen)
- [ ] Mouse look + WASD + jump + sprint work
- [ ] Clicking a bot in front of you damages it; its HP bar drops
- [ ] Killing a bot: gold +10, kills +1, XP +20, feed message, bot disappears and respawns later
- [ ] Level up at 100 XP (level 2, +50 gold)
- [ ] `B` opens shop; buying Iron Sword changes the HUD weapon and the blade color
- [ ] Bot hits reduce your HP and flash the red vignette
- [ ] Dying shows "YOU DIED" and you respawn after 3 s
- [ ] Reloading the page keeps your gold/level/weapon (localStorage)

## 4. Host it for other people

Any static host works because it's just two files:

| Host | How |
| --- | --- |
| **GitHub Pages** | Create a repo with `index.html` + `game.js` at the root (or copy `game/` into a `docs/` folder on a `gh-pages` branch) → Settings → Pages → deploy from branch |
| **Netlify Drop** | Drag the `game/` folder onto https://app.netlify.com/drop |
| **Cloudflare Pages / Vercel** | Connect the repo, set output directory to `projects/pit-3d/game` |
| **itch.io** | Upload a zip of `game/` as an HTML5 project (set "This file will be played in the browser" → `index.html`) |

Share the URL. Players need a desktop browser with a mouse.

## 5. Use it as a Discord Activity (outline — not built yet)

Discord bots can't draw 3D in a chat channel. The way to put this game *inside* Discord is a **Discord Activity**:

1. Host the game over **HTTPS** (Cloudflare Pages / Vercel / VPS with Caddy).
2. Create an app in the Discord Developer Portal → **Activities** → enable → set the URL mapping (`/` → your HTTPS URL).
3. Add the Discord **Embedded App SDK** to `index.html`: OAuth2 handshake (`discordSdk.ready()`, `discordSdk.commands.authorize(...)`, `authenticate`), then use the channel/instance ID to join a shared room.
4. Launch the Activity from a voice channel; everyone in the channel opens the same game.
5. For real multiplayer inside the Activity you still need a WebSocket server (see POSSIBILITIES Phase 2).

## 6. Make it work offline / without the CDN

1. Download `three.module.js` from https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js into `game/vendor/three.module.js`.
2. Change the import map in `index.html`:
   ```json
   { "imports": { "three": "./vendor/three.module.js" } }
   ```

## 7. Tweak the game

Everything tunable is in the `CONFIG` object at the top of `game.js`:

| Constant | What it controls |
| --- | --- |
| `botCount` | Number of AI players (default 7) |
| `walkSpeed`, `sprintSpeed`, `jumpSpeed`, `gravity` | Movement feel |
| `attackRange`, `attackCooldown` | Player sword reach / swing speed |
| `botDamage`, `botMaxHp`, `botAttackCooldown`, `botChaseRange`, `botRespawn` | Bot difficulty |
| `weapons` | Damage and blade color per sword |
| `shop` | Items, costs, descriptions |
| `arenaHalf` | Arena size (also move the walls/pillars if you change it) |

To reset your save: open DevTools console → `__pit.resetSave()` → reload.

## 8. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Blank page / nothing renders | Opened via `file://` (module blocked) or CDN unreachable | Serve over `http://localhost`; check internet; vendor Three.js |
| "Click to play" does nothing | Browser denied pointer lock (not a user gesture / iframe) | Click directly on the button; use a top-level tab, not an iframe |
| Mouse look not working | Pointer lock lost (Esc) | Click the page again |
| Bots are too hard / too easy | Tuning | Edit `CONFIG.botDamage`, `botAttackCooldown`, `botChaseRange`, `botCount` |
| No sound | Browser autoplay policy | Click the page first (audio starts on first click) |
| Progress not saved | Private/incognito mode or storage disabled | Use a normal window |
| Low FPS | Shadows + many lights on weak GPU | Lower window size; set `renderer.shadowMap.enabled = false`; remove the torch point lights |
| Shop button disabled | Not enough gold or already owned | Kill more bots / earn gold |
| Game paused when clicking shop | By design — shop releases the pointer | Press **B** / "Back to the pit" to return |

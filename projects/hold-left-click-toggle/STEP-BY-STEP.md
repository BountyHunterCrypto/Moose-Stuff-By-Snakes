# Hold Left Click Toggle — Step-by-Step

## Prerequisites

| Requirement | Version | Install |
| --- | --- | --- |
| Windows | 10 / 11 | — |
| AutoHotkey | **v2.0** | Microsoft Store app "AutoHotkey v2" (free), or [autohotkey.com](https://www.autohotkey.com/) |
| The game, running in the setup described below | — | — |

> **Read first:** automation/macros may be against the game's rules. Check the game's ToS before using this; anti-cheat systems can ban accounts for synthetic input. Use at your own risk.

---

## 1. Install AutoHotkey v2

1. Open the **Microsoft Store** and install **"AutoHotkey v2"** (or download the v2 installer from autohotkey.com).
2. You don't need to open or configure it — having it installed is enough for `.ahk` files to run.

## 2. Run the script

1. Download/copy `HoldLeftClickToggle.ahk` to a folder you can find (e.g. `C:\Tools\HoldLeftClickToggle\`).
2. Double-click `HoldLeftClickToggle.ahk` — or right-click → **Run as administrator** (recommended if clicks don't register in-game).
3. A green **H** icon appears in the system tray; the script is now listening for hotkeys.

## 3. Set up the farm in-game (from `Instructions.txt`)

1. Build the **2×2 space with the "wood platform"** so you can stand against the wall — this positioning is **KEY**.
2. Stand **against the left wall, specifically the left side of the platform** (the red-marked area in the original guide). All the way against the left wall.
3. Place **one platform** (blue-marked area) and hit it **twice with the hammer**.
4. The crystal will be auto-placed in the **green-marked spot** once you press **F1** after activating the script.
5. Put **at least one crystal shard in any slot of every chest** you want filled. (Filling every slot with one shard is optional — only for looks.)
6. Repeat for as many chests as you want to fill.

## 4. Use the controls

| Key | What happens |
| --- | --- |
| **F1** | Starts/stops the auto-click loop. Press once to farm, again to stop. |
| **F2** | Stops farming → moves to the Quick Stack button → clicks it 3× → moves back → resumes farming. |
| **Ctrl+Alt+P** | Pops up a box showing the current mouse X/Y — use this to find coordinates for new click spots. |
| **Esc** | Exits the script immediately and returns normal game controls. |

- **Automatic quick-stack:** while farming is on (after F1), the script runs the F2 sequence by itself every **~39 minutes** (2,351,000 ms).
- The quick-stack only works if you have **16+ empty slots** (the script clicks the sort button 3 times; it doesn't check inventory state — the original guide's "whenever 14 are filled with shards" is the player-side expectation).

## 5. Adding more click locations ("more mouses")

1. Right-click `HoldLeftClickToggle.ahk` → **Edit script** (opens in Notepad).
2. Find:
   ```ahk
   clickLocations := [
       {x: 992, y: 541},  ; Location 1
       {x: 570, y: 286},  ; Location 2
       {x: 600, y: 300}   ; Add more locations as needed
   ]
   ```
3. Add a new line with the coordinates you want:
   ```ahk
   {x: 650, y: 400},  ; New Location 3
   ```
   (Get coordinates by pressing **Ctrl+Alt+P** with the cursor where you want to click.)
4. To remove a location, delete its line.
5. **File → Save**.
6. Right-click the tray icon → **Reload Script** (or exit with Esc and run it again).

> Note: changing `clickLocations` only changes the **farm loop**. The F2/auto quick-stack coordinates are separate hard-coded values on lines 46, 58, 85, 97, and 68 — edit those too if you move the farm spot or Quick Stack button.

## 6. Changing the auto quick-stack interval

Line 72:

```ahk
SetTimer AutoQuickStack, 2351000  ; 2351 seconds = ~39 minutes
```

Change the number (in milliseconds) and reload: `600000` = 10 minutes, `1800000` = 30 minutes.

## 7. Verify it works

- [ ] Press F1 with the game focused — the cursor should jump between the configured spots and click.
- [ ] Press F1 again — clicking stops.
- [ ] Press Ctrl+Alt+P — a MsgBox shows the current X/Y.
- [ ] Press F2 — cursor goes to the Quick Stack button, clicks 3×, returns, and clicking resumes.
- [ ] Press Esc — the script exits and the tray icon disappears.

## 8. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Double-clicking the `.ahk` opens it in Notepad | AutoHotkey v2 not installed / file association missing | Install AutoHotkey v2; right-click → **Run Script** |
| "This script requires AutoHotkey v2" error | AHK v1 is installed instead | Install v2; keep both via the launcher if needed |
| Clicks do nothing in-game | Game ignores synthetic input, or runs elevated | Run the script as administrator; try `SendEvent "{Click}"` instead of `mouse_event` |
| Clicks land in the wrong place | Wrong coordinates / resolution / UI scale | Re-measure with Ctrl+Alt+P; update both `clickLocations` and F2 coords |
| Clicks keep firing outside the game | No focus guard | Press F1 to stop before alt-tabbing (or add `#HotIf WinActive(...)`) |
| Quick stack doesn't sort | Button moved, or inventory not full enough, or wrong coords | Update coords on lines 46/85; make sure 16+ slots are empty |
| Script exits when you press Esc in a menu | `Esc::ExitApp` is global | Change line 115 to `^Esc::ExitApp` (Ctrl+Esc) |
| Auto quick-stack fires at a bad time | Timer only checks `toggle` | Press F1 to stop farming before opening menus |
| Coordinates shifted after display scaling change | No DPI awareness / virtualized coords | Set display scaling back, or add `A_ScreenDPI`/DPI-aware manifest |

## 9. Updating & sharing

1. Edit the `.ahk` file directly; right-click tray icon → **Reload Script** to apply.
2. To share as a standalone `.exe`: install **Ahk2Exe** (ships with AHK v2), right-click the script → **Compile Script**.
3. If the game UI changes, re-measure coordinates with Ctrl+Alt+P and update both the array and the F2/auto-stack values.

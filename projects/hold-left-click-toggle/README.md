# Hold Left Click Toggle

> **Status:** ✅ Working
> **Category:** Game automation / AutoHotkey v2 macro

## What is it?

An AutoHotkey v2 script that toggles rapid left-clicking at a list of fixed screen coordinates, so the player can auto-farm crystal shards without holding the mouse button. It also bundles a "quick stack" routine that opens the nearby-chest sort button, clicks it, and resumes farming — on demand (F2) and automatically every ~39 minutes.

Files in this folder:

| File | What it is |
| --- | --- |
| [`HoldLeftClickToggle.ahk`](HoldLeftClickToggle.ahk) | The script (AutoHotkey v2.0) |
| [`Instructions.txt`](Instructions.txt) | The original player-facing setup guide |

## Why it exists

Farming crystal shards means holding left-click for long stretches, and periodically sorting the loot into nearby chests. This script automates both: one key toggles the click loop, another runs the sort sequence, and a timer handles the sort automatically while you're away.

## Who it's for

- A player running the farm setup described in `Instructions.txt` (platform hammered twice, wall on the left, chests pre-seeded with one shard per slot)
- Anyone wanting a simple AutoHotkey v2 example of a toggleable click loop + timed routine

## At a glance

| | |
| --- | --- |
| **Stack** | AutoHotkey v2.0 |
| **Platform** | Windows 10/11 |
| **Cost to run** | Free (AutoHotkey v2 is free) |
| **Time to set up** | ~2 minutes (install AHK v2, double-click, press F1) |
| **Difficulty** | Beginner |

## Controls

| Key | Action |
| --- | --- |
| **F1** | Toggle the auto-click loop on/off (clicks each configured location in sequence every 10 ms) |
| **F2** | Pause farming → click the Quick Stack button 3 times → return to the farm spot → resume |
| **Ctrl+Alt+P** | Show the current mouse coordinates (for finding new click positions) |
| **Esc** | Exit the script immediately (restores normal controls) |
| *(automatic)* | Quick Stack runs by itself every ~39 minutes (2,351,000 ms) while farming is active |

## 30-second quick start

1. Install **AutoHotkey v2** (Microsoft Store app "AutoHotkey v2", or [autohotkey.com](https://www.autohotkey.com/)).
2. Double-click `HoldLeftClickToggle.ahk` (or right-click → Run as administrator).
3. Stand in the farm spot against the left wall, press **F1** to start/stop, **F2** to quick-stack, **Esc** to quit.

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — feature ideas, improvements, risks (including game anti-cheat/ToS)
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — line-by-line explanation of the script
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — install, in-game setup, adding click locations, troubleshooting

## Open questions / known gaps

- Coordinates are absolute screen pixels — they break if the game resolution or monitor layout changes.
- The script clicks wherever the cursor is sent even if the game is **not** focused (no `WinActive` guard).
- `Esc::ExitApp` exits even when you're in a menu or another app.
- `ForceMouseHold()` is defined but never called.
- `F2` uses the hard-coded coordinates `570,286` / `992,541` separately from the `clickLocations` array — changing the array doesn't update F2.
- Using macros may violate the game's rules and trigger anti-cheat bans — see [POSSIBILITIES.md](POSSIBILITIES.md#risks--constraints).

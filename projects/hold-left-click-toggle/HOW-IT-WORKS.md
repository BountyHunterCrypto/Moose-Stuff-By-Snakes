# Hold Left Click Toggle — How It Works

A line-by-line explanation of `HoldLeftClickToggle.ahk` (115 lines, AutoHotkey v2.0).

## Architecture

```text
                 ┌────────────────────────────────────────────┐
                 │  HoldLeftClickToggle.ahk (AHK v2, one file) │
                 └────────────────────────────────────────────┘
                   │              │               │
        F1 hotkey  │   F2 hotkey  │   timer       │  Ctrl+Alt+P / Esc
                   ▼              ▼               ▼
          toggle flag ──► ClickAtLocations()   AutoQuickStack()
          + SetTimer(10ms)  loop locations     every 2,351,000 ms
                            MouseMove +        pause → click 570,286
                            mouse_event down/up 3× → resume
```

## Components

| Component | Lines | Responsibility |
| --- | --- | --- |
| `#Requires AutoHotkey v2.0` | 1 | Refuses to run on AHK v1 |
| `global toggle` | 3 | On/off state of the farming loop |
| `clickLocations` array | 7–11 | List of `{x, y}` screen points clicked in sequence |
| `F1::` handler | 14–24 | Flips `toggle`; starts/stops the 10 ms click timer |
| `ClickAtLocations()` | 26–36 | Moves to each location and sends left-down, 10 ms, left-up |
| `F2::` handler | 39–63 | Stop farming → quick-stack sequence → resume |
| `ForceMouseHold()` | 66–69 | Unused helper that moves to the farm spot |
| `SetTimer AutoQuickStack, 2351000` | 72 | Schedules the automatic quick-stack every 39.18 min |
| `AutoQuickStack()` | 74–105 | Same sequence as F2, but guarded by `toggle` |
| `^!p::` hotkey | 108–112 | Shows current cursor coordinates in a MsgBox |
| `Esc::ExitApp` | 115 | Terminates the script |

## Data flow

1. **Input:** user presses F1 → `toggle` becomes `true` → `SetTimer(ClickAtLocations, 10)` runs the function every 10 ms.
2. **Processing:** `ClickAtLocations` loops the `clickLocations` array: `MouseMove(x, y, 0)` then `DllCall("mouse_event", ...)` for left-down (`0x0002`), `Sleep(10)`, left-up (`0x0004`).
3. **Quick stack:** F2 (or the timer) pauses the click timer, moves to `570,286`, sends three `SendEvent "{Click}"` with 300 ms gaps, moves back to `992,541`, and restarts the click timer.
4. **Output:** synthetic mouse clicks delivered to whatever window is under the cursor positions.

## Key mechanics explained

### `mouse_event` via `DllCall`
```ahk
DllCall("mouse_event", "UInt", 0x0002, "UInt", 0, "UInt", 0, "UInt", 0, "UInt", 0)  ; LEFTDOWN
DllCall("mouse_event", "UInt", 0x0004, "UInt", 0, "UInt", 0, "UInt", 0, "UInt", 0)  ; LEFTUP
```
Calls the Win32 `mouse_event` API directly to inject a left-button press/release at the current cursor position. Because `MouseMove` runs first, the click lands on that coordinate. Works in most games, but games using raw input or running elevated may ignore it unless the script is also run as administrator.

### Timers
`SetTimer(ClickAtLocations, 10)` repeats every 10 ms. With 3 locations, each cycle takes ~3 × (0 + 10 ms) = ~30 ms, so each location gets clicked ~33 times per second. `SetTimer(ClickAtLocations, 0)` deletes the timer.

### `SendEvent "{Click}"` vs `mouse_event`
The quick-stack sequence uses `SendEvent` (sends a click event through AHK's event stream) instead of `mouse_event`. That's why the author noted "with fixed clicking" — the quick-stack button needed a different injection method than the farm clicks.

### Toggle flag
`global toggle` is shared between F1, F2's pause, and `AutoQuickStack`. Note that F2's `Send("{F1}")` presses the F1 hotkey, which flips `toggle`; the F2 handler doesn't directly set `toggle` — it relies on that keypress to stop farming, and on a second `Send("{F1}")` at the end to resume.

## Configuration

| Setting | Where | Default | Meaning |
| --- | --- | --- | --- |
| Click locations | `clickLocations` (lines 7–11) | `(992,541)`, `(570,286)`, `(600,300)` | Screen points clicked in the farm loop |
| Click interval | `SetTimer(ClickAtLocations, 10)` | 10 ms | Delay between loop runs |
| Quick-stack button | Lines 46, 85 | `(570,286)` | Where F2/timer clicks 3× |
| Farm position | Lines 58, 68, 97 | `(992,541)` | Where F2/timer returns the cursor |
| Auto-stack period | Line 72 | `2351000` ms | ~39.18 minutes |
| Quick-stack click count | Lines 50–54, 89–93 | 3 | Number of `SendEvent "{Click}"` calls |
| Exit key | Line 115 | `Esc` | Immediately exits the script |

## Design decisions & trade-offs

| Decision | Why | Trade-off |
| --- | --- | --- |
| Hard-coded absolute coordinates | Fastest to write, no GUI | Breaks on resolution/UI-scale change; F2 coords duplicated |
| `mouse_event` for farm clicks | Reliable in the target game | May be blocked by elevated/raw-input games |
| `SendEvent` for quick-stack | Plain `mouse_event` didn't trigger the button | Different behavior from the farm loop; less consistent |
| `Send("{F1}")` inside F2 | Reuses the toggle logic | Fragile if F1 is rebound; hard to reason about state |
| `Esc::ExitApp` | One-key panic exit | Also fires while typing or in menus |
| No `WinActive` guard | Simplicity | Clicks land wherever the cursor is sent, even outside the game |

## Limitations & known issues

- **No focus check** — if the game loses focus, the loop keeps clicking at those screen coordinates (on the desktop, browser, etc.).
- **`ForceMouseHold()` is dead code** — never called.
- **F2 coordinates are hard-coded** separately from `clickLocations`; editing the array does not update F2.
- **`toggle` desync** — if the user presses F1 while the quick-stack sequence is running, the timer's `toggle` handling can get out of step with the actual timer state.
- **No DPI awareness declaration** — on scaled displays AHK may report/use virtualized coordinates.
- **Auto quick-stack only checks `toggle`** — it fires even if you're in a menu or another window.
- **No randomization** — perfectly regular 10 ms clicks are trivial for anti-cheat heuristics to flag.

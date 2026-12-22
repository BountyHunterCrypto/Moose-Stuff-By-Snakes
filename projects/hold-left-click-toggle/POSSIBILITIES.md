# Hold Left Click Toggle — Possibilities

## Core use cases

1. **Auto-farm crystal shards** — toggle F1 and let the script click the farm spot(s) indefinitely.
2. **Auto quick-stack** — F2 (or the ~39 min timer) sorts shards into nearby chests and resumes farming.
3. **Coordinate finder** — Ctrl+Alt+P shows the cursor position so new click spots can be added.

## Feature ideas

### Must-have
- [ ] Move the F2 quick-stack coordinates and farm coordinates into config variables at the top so they're changed in one place
- [ ] Add a `#HotIf WinActive("ahk_exe <game>.exe")` guard so hotkeys/clicks only fire when the game is focused
- [ ] Make `Esc` a double-tap or require `Ctrl+Esc` so it doesn't kill the script by accident

### Nice-to-have
- [ ] External `config.ini` (click locations, delays, timer interval, hotkeys) so non-coders can edit without touching the script
- [ ] Small GUI: "Add current mouse position", list of locations, delete, set farm spot
- [ ] `CoordMode("Mouse", "Screen")` + DPI-awareness declaration so coordinates match across scaling settings
- [ ] Tray icon / tooltip showing `Farming: ON/OFF` and time until next auto quick-stack
- [ ] Configurable click interval (currently fixed 10 ms) and configurable quick-stack click count
- [ ] Optional small random jitter (±2 px) and human-like click timing
- [ ] Save/restore the cursor position before the quick-stack sequence
- [ ] Pause/resume hotkey separate from the toggle (e.g. F3)
- [ ] Compile to a standalone `.exe` with Ahk2Exe for sharing

### Moonshot
- [ ] Detect inventory/chest state via screen pixel checks to quick-stack only when needed
- [ ] Multiple farm profiles (different games/resolutions) selectable from a menu
- [ ] Log farming sessions (start/stop times, clicks) to a local CSV

## Extensions & integrations

| Integration | What it adds | Effort | Value |
| --- | --- | --- | --- |
| `config.ini` + `IniRead` | Non-coder editing | S | High |
| Ahk2Exe | Single `.exe` distribution | S | Medium |
| Windows tray notifications | Status visibility | S | Medium |
| Discord webhook | Optional "session finished" notification (opt-in, local user only) | S | Low |

## Monetization / value paths

> Not a commercial project — personal automation. Realistic value is time saved.

| Path | How it works | Realistic upside | Effort |
| --- | --- | --- | --- |
| Personal use | Saves manual clicking hours | High (time) | Done |
| Share with friends | Same game, same setup | Low | S |
| Template for other AHK macros | Reuse the toggle-loop + timer pattern | Low | S |

## Audience & distribution

- **Audience:** players of the target game running this farm setup; AHK learners
- **Channels:** private Discord / friends; AHK forums for the generic pattern
- **Hook:** "one key to auto-farm, one key to quick-stack, hands free."

## Effort vs. value matrix

| Idea | Effort | Value | Priority |
| --- | --- | --- | --- |
| Config variables + WinActive guard | S | High | 1 |
| External config.ini | S | High | 2 |
| Status tooltip/tray | S | Medium | 3 |
| GUI coordinate picker | M | Medium | 4 |
| DPI-aware coordinates | S | Medium | 5 |
| Pixel-based quick-stack detection | L | Low | 6 |

## Risks & constraints

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Game anti-cheat / ToS treats macros as cheating → ban | Medium–High | High | Check the game's rules first; only use where automation is allowed; don't use on competitive servers |
| Coordinates wrong on another resolution / monitor / UI scale | High | Medium | Use Ctrl+Alt+P to re-measure; keep one config per setup |
| Script clicks outside the game if you alt-tab | High | Medium | Add `WinActive` guard; toggle off (F1) before alt-tabbing |
| `Esc::ExitApp` kills script mid-session | Medium | Low | Rebind exit to Ctrl+Esc |
| 10 ms timer with multiple locations = high CPU/click spam | Low | Medium | Raise interval or reduce locations |
| Auto quick-stack fires while you're in a menu or typing | Medium | Low | Gate on `WinActive` + toggle state |
| `mouse_event` clicks may not register in some games using raw input | Medium | Low | Try `SendEvent "{Click}"`/`ControlClick`; run as administrator |

## Things that could kill it

- A game update that changes the UI layout or blocks synthetic input.
- The game explicitly banning macro use.

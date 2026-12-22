# Moose Stuff By Snakes

> A living library of projects. Every project gets its own folder, and every folder explains **everything**: what it is, every possibility it opens up, how it actually works, and step-by-step instructions to set it up and use it.

---

## What's in here

| Path | What it is |
| --- | --- |
| [`projects/`](projects/) | One folder per project. This is where the actual work lives. |
| [`templates/project/`](templates/project/) | The standard structure every project entry follows. Copy it to start a new one. |
| [`docs/PROJECT_STANDARD.md`](docs/PROJECT_STANDARD.md) | The checklist for what "full detail" means for a project entry. |

---

## Projects index

| # | Project | Folder | Category | Status | One-line summary |
| --- | --- | --- | --- | --- | --- |
| 1 | [Handy Windows Toolkit](projects/handy-windows-toolkit/) | `projects/handy-windows-toolkit/` | PC tools / utilities | ✅ Working | 24 curated Windows utilities for diagnostics, benchmarking, cleanup, drivers, bootable USBs, file management, and customization — with full links and step-by-step usage. |
| 2 | [Hold Left Click Toggle](projects/hold-left-click-toggle/) | `projects/hold-left-click-toggle/` | Game automation / AutoHotkey | ✅ Working | AutoHotkey v2 macro that toggles rapid clicking at configured screen spots and auto quick-stacks nearby chests (F1/F2/Esc + ~39 min timer). |
| 3 | [Discord Archive Toolkit](projects/discord-archive-toolkit/) | `projects/discord-archive-toolkit/` | Discord export / archiving | ✅ Working | Config-driven incremental chat backups on DiscordChatExporter CLI + a dependency-free remake of the deleted favorites GIF downloader + research on the DiscordMate extension. |
| 4 | [Client Brand Analytics](projects/client-brand-analytics/) | `projects/client-brand-analytics/` | Minecraft server plugin | ✅ Working | Paper plugin that logs each player's client brand (vanilla/Fabric/Forge/Lunar…) server-side to console + Discord webhook — fully disclosed, no client-side code. |
| 5 | [AI Crawler Botlist](projects/ai-crawler-botlist/) | `projects/ai-crawler-botlist/` | Web / robots.txt | ✅ Working | Moose's 16-bot AI crawler list as a ready-to-deploy `robots.txt`, with per-bot explanations, side-effect warnings, and WAF enforcement snippets. |
| 6 | [MedTracker](projects/medtracker/) | `projects/medtracker/` | Web app / kanban | ✅ Working | Single-file kanban task & medication dashboard by Moose and Med — usage, architecture, backup/restore, self-hosting, and improvement ideas. |
| 7 | [Android Private DNS & Remote Toolkit](projects/android-private-dns-toolkit/) | `projects/android-private-dns-toolkit/` | Android / privacy / remote | ✅ Working | PrivDNSQt Quick Settings tile + ADB `WRITE_SECURE_SETTINGS` grant + DNS leak test + Unified Remote phone-to-PC control, fully documented. |
| 8 | [Git Basics: Install & Clone Guide](projects/git-basics-clone-guide/) | `projects/git-basics-clone-guide/` | Developer tooling | ✅ Working | Cleaned-up install Git / clone a repo guide for Windows, macOS, and Linux, plus update workflow and first-clone troubleshooting. |
| 9 | [The Hex0rb Pit — Discord Pit Bot](projects/discord-pit-bot/) | `projects/discord-pit-bot/` | Discord bot / game | ✅ Working | Hypixel Pit-style Discord text RPG — rebuilt from the original attempt with leveling, working combat timer, battles vs real players, shop, inventory, leaderboard. |
| 10 | [Wynncraft on Lunar Client](projects/wynncraft-lunar-guide/) | `projects/wynncraft-lunar-guide/` | Minecraft / modpack guide | ✅ Working | Install guide for the "Wynncraft for Lunar Client" modpack: mod list, Unpair workflow, optional QoL mods (Voices of Wynn, Wynnventory, Immersive UI + OctoLib/ShatterLib), troubleshooting. |
| 11 | [Moose Configs 2023](projects/moose-configs-2023/) | `projects/moose-configs-2023/` | Minecraft / Lunar Client configs | ✅ Working | Analyzed `Moose_Configs_2023.zip`: Lunar Client profile (76 mods, keybinds, FOV 108, performance settings) committed in `lunar-profile/` + 9 resource packs documented with SHA-256 manifest (binaries not committed). |
| 12 | [The Pit 3D](projects/pit-3d/) | `projects/pit-3d/` | 3D browser game (Three.js) | 🧪 Prototype | Playable first-person 3D Pit arena: sword + bow combat vs 7 bots, Mystic Well with **all 141 Pit enchants wired** (v3: bounty, pools, obsidian, ingots, contracts, throwables/allies, Beast events), 5-life mystics, full 50-prestige table, renown shop, 17 gold perks, golden apples, localStorage saves — 37/37 headless smoke checks pass. |

> When a project is added, it gets a row here and a folder under [`projects/`](projects/).

---

## Status legend

| Badge | Meaning |
| --- | --- |
| 💡 | Idea — written up, not built yet |
| 🧪 | Prototype — something exists, rough around the edges |
| 🚧 | In progress — actively being built |
| ✅ | Working — built, tested, usable |
| 📦 | Released — shipped / published / live |

---

## How each project is documented

Every folder under `projects/` uses the same four files, so nothing is ever missing:

1. **`README.md`** — The front door.
   What the project is, why it exists, who it's for, current status, a quick-start in 30 seconds, and links to the other docs.

2. **`POSSIBILITIES.md`** — The full map of what it can become.
   Every use case, feature idea, extension, monetization angle, integration, and future direction — with effort and value notes so priorities are obvious.

3. **`HOW-IT-WORKS.md`** — The technical truth.
   Architecture, components, data flow, dependencies, key files, design decisions, and the constraints/risks to know about.

4. **`STEP-BY-STEP.md`** — The walkthrough.
   Numbered, copy-pasteable instructions for setup, configuration, running, using, testing, troubleshooting, and publishing.

Plus optional extras when they help: `assets/` (screenshots, diagrams), `research/` (market notes, comparisons), `CHANGELOG.md`, `ROADMAP.md`.

---

## How to add a new project

1. Copy the template folder:
   ```bash
   cp -r templates/project "projects/<project-name>"
   ```
   Use `kebab-case` for the folder name (e.g. `crate-roulette`, `server-status-bot`).
2. Fill in all four files. Leave no section as "TBD" unless it's listed in the project's open questions.
3. Add a row to the **Projects index** table above.
4. Commit and push:
   ```bash
   git add .
   git commit -m "Add project: <project-name>"
   git push
   ```

---

## Writing conventions

- **Zero-context rule:** a doc should make sense to someone who has never seen the project and doesn't know the author.
- **Commands must be copy-pasteable** and specify the directory they run from.
- **Show, don't just tell:** include file paths, code snippets, config examples, diagrams, and screenshots where they help.
- **Name the trade-offs:** effort, cost, risk, and maintenance burden for each possibility.
- **Keep each project self-contained:** another project's folder should never be required reading.
- **Update the docs when the project changes** — the repo is the source of truth.

---

## Repo conventions

- Default branch: `main`
- Project folders: `projects/<kebab-case-name>/`
- Commit messages: `Add project: <name>`, `Update <name>: <what changed>`, `Fix <name>: <what>`

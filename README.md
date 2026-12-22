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

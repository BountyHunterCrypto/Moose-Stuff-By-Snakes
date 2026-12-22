# MedTracker

> **Status:** ✅ Working (live site) — external project, documented here
> **Category:** Web app / personal kanban task & medication tracker

## What is it?

**MedTracker** is a single-page kanban board for tracking medications and tasks, built by Moose and Med. Live at **https://mediles.github.io/MedTracker/** · source at **https://github.com/Mediles/MedTracker**.

It has three columns (**To Do**, **In Progress**, **Done**). You add a task with a priority, optional due date, and tags; drag cards between columns; right-click to edit or delete; and drag a card to the trash to remove it. Everything is saved in your browser automatically, and you can export/import your data as a compressed text backup.

## Why it exists

Moose and Med made it as a simple, no-account dashboard for keeping track of stuff to do — including medication tasks. No sign-up, no server, no database: open the page and your board is there.

## Who it's for

- Anyone who wants a zero-setup kanban board in the browser
- People tracking recurring tasks or medication schedules who don't want an account/cloud service

## At a glance

| | |
| --- | --- |
| **Stack** | Single `index.html` · vanilla JS · Tailwind CSS (CDN) · Lucide icons (CDN) · pako (gzip, CDN) |
| **Hosting** | GitHub Pages (`mediles.github.io/MedTracker`) |
| **Cost** | Free |
| **Time to set up** | 0 minutes (open the URL) |
| **Difficulty** | Beginner |
| **Data location** | Your browser's `localStorage` — never leaves the device |

## Features

| Feature | Details |
| --- | --- |
| Add task | Form at the top: name, priority (Low / Medium / High), optional due date, tags (comma-separated) |
| Board | Three columns: **To Do**, **In Progress**, **Done** |
| Drag & drop | Move cards between columns; drop on the trash area (bottom-left) to delete |
| Edit | Right-click a card → edit priority, due date, tags; or delete |
| Auto-save | Saved to `localStorage` on every change |
| Export / Import | Data Management section: **Export Data** produces a compressed text blob; paste it into the import box and click **Import Data** |
| First-run tutorial | Welcome modal explains the basics once |
| Celebration | Moving a task to **Done** triggers confetti |

## 30-second quick start

1. Open **https://mediles.github.io/MedTracker/**.
2. Type a task, pick a priority, optionally set a due date/tags → **Add Task**.
3. Drag it between columns as you work; right-click to edit; drag to the trash to delete.
4. Click **Export Data** now and then and save the text somewhere safe (see [STEP-BY-STEP.md](STEP-BY-STEP.md#4-back-up-your-data)).

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — improvements and feature ideas (offline/PWA, sync, encryption, reminders, license)
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — architecture, localStorage keys, export/import format, drag & drop, limitations
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — using it, backing up, running/hosting your own copy, troubleshooting

## Open questions / known gaps

- The repo has **no license file** — by default all rights are reserved, so fork/redistribution needs Moose's and Med's permission (they're the authors, so that's easy to add).
- External CDN dependencies (Tailwind, Lucide, pako) mean the page needs internet on first load; offline use needs local copies of those scripts.
- Data is per-browser/per-device — no sync between phone and PC unless you export/import manually.

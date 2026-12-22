# MedTracker — Possibilities

## Core use cases

1. **Personal kanban** — To Do / In Progress / Done for any tasks.
2. **Medication / health task tracking** — recurring "take meds" style tasks with due dates and tags.
3. **Portable data** — export/import as a compressed text blob to move between browsers/devices or back up.

## Feature ideas

### Must-have
- [x] Three-column board with drag & drop, edit, delete, trash
- [x] Priorities, due dates, tags
- [x] Auto-save to localStorage + export/import
- [ ] Add a `LICENSE` file to the repo (MIT or similar) so others can reuse it
- [ ] Save a copy of the CDN scripts locally so it works offline

### Nice-to-have
- [ ] **PWA / offline mode**: web app manifest + service worker so it installs and works with no internet
- [ ] **Export reminder**: warn when it's been N days since the last export
- [ ] **Import validation + merge**: preview imported tasks, choose replace or merge instead of overwrite
- [ ] **Recurring tasks**: "every day / every N days" for medications, auto-reset to To Do
- [ ] **Search / filter by tag, priority, due date**
- [ ] **Due-date highlighting** (overdue in red, due today in yellow)
- [ ] **Dark mode**
- [ ] **Keyboard accessibility** for drag & drop (move up/down/left/right via buttons)
- [ ] **Undo delete** (toast with "Undo" instead of instant delete)
- [ ] **Task notes / description field**
- [ ] **Archive completed tasks** instead of letting Done grow forever

### Moonshot
- [ ] **End-to-end encrypted sync** between devices (e.g. encrypted blob in a user-provided cloud/file)
- [ ] **Optional password lock / encryption at rest** for health data
- [ ] **Multi-board support** (separate boards per topic/person)
- [ ] **Calendar view** of tasks with due dates
- [ ] **Automated tests** (Playwright) for add/drag/export/import

## Extensions & integrations

| Integration | What it adds | Effort | Value |
| --- | --- | --- | --- |
| Service worker + manifest | Offline/installable PWA | M | High |
| Local copies of Tailwind/Lucide/pako | Works offline, no CDN dependency | S | High |
| GitHub Pages | Already hosted there | — | Done |
| Web Notifications API | Due-date reminders (while page is open) | M | Medium |
| File System Access API / drag-drop file | Easier export/import as `.json.gz` file | M | Medium |

## Audience & distribution

- **Audience:** Moose, Med, friends; anyone wanting a tiny local-first kanban
- **Channels:** private Discord, GitHub Pages link, r/selfhosted / r/webdev for a "single-file kanban" post
- **Hook:** "A kanban board in one HTML file — no account, no server, your data stays in your browser."

## Effort vs. value matrix

| Idea | Effort | Value | Priority |
| --- | --- | --- | --- |
| Add LICENSE + vendor CDN scripts locally | S | High | 1 |
| Export reminder | S | High | 2 |
| Import merge/preview | S | Medium | 3 |
| Recurring tasks | M | High (medication use case) | 4 |
| PWA / offline | M | Medium | 5 |
| Undo delete | S | Medium | 6 |
| Dark mode | S | Low | 7 |
| Encrypted sync | L | Medium | 8 |

## Risks & constraints

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Browser data cleared → tasks lost | Medium | High | Export regularly; store export in a safe place; consider adding a reminder |
| localStorage is per-browser/per-device | Certain | Medium | Export/import manually, or build sync |
| No license file → forks are legally murky | Certain | Medium | Authors add a LICENSE |
| CDN scripts change/break or CDN blocked | Low | Medium | Vendor the scripts locally |
| Health data on a shared computer | Medium | High | Don't use on shared PCs; add a lock/encryption option |
| Export blob pasted somewhere public leaks tasks | Medium | Medium | Treat export like a password; don't share it |
| `localStorage` quota (~5 MB) | Low | Low | Task text is small; archive old tasks if needed |
| No error boundary if `pako` fails to load | Low | Medium | Code already shows an error message when Pako is missing |

## Things that could kill it

- Relying on localStorage with no backups — one "clear browsing data" wipes everything.
- Losing access to the GitHub repo/account with no local copy of `index.html`.

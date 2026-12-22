# MedTracker — How It Works

## Architecture

```text
┌──────────────────────────── index.html (single file, ~48 KB) ───────────────────────────┐
│  <head>  Tailwind CDN · Lucide icons CDN · pako 2.1.0 CDN                                │
│                                                                                          │
│  UI:  add-task form  │  board: To Do / In Progress / Done  │  trash zone  │  modals     │
│                                                                                          │
│  State: tasks array  ──►  localStorage["medTrackerTasks_v5"]  (JSON, saved on every edit)│
│                                                                                          │
│  Export: tasks JSON → pako.gzip → bytes → base64 string  (shown in a textarea)           │
│  Import: base64 → bytes → pako.ungzip → JSON → replace tasks                             │
│                                                                                          │
│  Drag & drop: HTML5 dragstart / dragover / drop listeners on cards, columns, trash       │
│  Done column drop → confetti canvas animation                                            │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

No backend, no build step, no framework — one static HTML file served by GitHub Pages.

## Components

| Component | Where | Responsibility |
| --- | --- | --- |
| Add-task form | top of page | Task text, priority select (Low/Medium/High), optional due date, comma-separated tags → `addTaskFromInput()` |
| Board columns | `To Do`, `In Progress`, `Done` | Drop targets; cards are created by `createTaskElement(taskText, taskId, priority, dueDate, tags)` |
| Task card | board | Displays text, priority styling (`getPriorityClasses`), formatted due date (`formatDate`), tags; draggable |
| Edit modal | hidden `.modal-backdrop` | Right-click a card → `openEditModal(card)` → edit priority/due date/tags → save or delete |
| Trash area | bottom-left | Dropping a card here deletes it |
| Tutorial modal | first visit | Shown once; flagged by `localStorage["medTrackerTutorialShown_v2"]` |
| Data Management | top section | **Export Data** → gzip+base64 text; paste text → **Import Data** |
| Confetti | `<canvas id="confetti-canvas">` | Fires when a task lands in **Done** |
| Persistence | `saveTasksToLocalStorage()` / `loadTasksFromLocalStorage()` | JSON serialize/parse the whole task list; corrupt data is removed from localStorage |

## Data flow

1. **Load:** page opens → `loadTasksFromLocalStorage()` reads `medTrackerTasks_v5` → `populateBoardWithTasks(tasks)` renders cards into columns.
2. **Add:** `addTaskFromInput()` builds a task object with a generated id → pushes to the task list → `saveTasksToLocalStorage()` → new card appears in **To Do**.
3. **Move:** drag a card → `dragstart` stores the task id → column `drop` handler moves the task to that column → saved.
4. **Edit/delete:** right-click opens the edit modal; saving updates the task, deleting removes it → saved.
5. **Export:** all tasks → `JSON.stringify` → `pako.gzip` → bytes → `btoa` base64 → displayed for copying.
6. **Import:** pasted base64 → `atob` → bytes → `pako.ungzip` → JSON parsed → tasks replaced → rendered and saved.

## Storage keys

| Key | Contents |
| --- | --- |
| `medTrackerTasks_v5` | JSON array of tasks (text, id, priority, dueDate, tags, column/status) |
| `medTrackerTutorialShown_v2` | `"true"` once the welcome tutorial has been dismissed |

> The version suffixes (`_v5`, `_v2`) are bumped when the data shape changes; old keys are simply ignored.

## Dependencies

| Dependency | Loaded from | Why | Offline? |
| --- | --- | --- | --- |
| Tailwind CSS | `cdn.tailwindcss.com` | Utility classes for the whole UI | ❌ needs internet (unless vendored) |
| Lucide Static | `cdn.jsdelivr.net` | Icons | ❌ |
| pako 2.1.0 | `cdnjs.cloudflare.com` | gzip for export/import | ❌ |

## Design decisions & trade-offs

| Decision | Why | Trade-off |
| --- | --- | --- |
| Single HTML file, no build step | Zero setup, trivial GitHub Pages hosting | Everything in one 48 KB file; harder to maintain/test |
| localStorage instead of a server | No accounts, no backend cost, private by default | No sync across devices; data dies with browser storage |
| CDN libraries | Tiny repo, no vendoring | Needs internet; CDN outage/change breaks the page |
| gzip + base64 export | Short, copy-paste-friendly backup text | Not human-readable; pasting the blob is the only backup path |
| Replace-on-import | Simple and predictable | Importing an old backup overwrites newer tasks (no merge) |
| Right-click to edit | Keeps cards clean | Not discoverable on touch devices (no long-press handler) |
| Versioned storage keys | Safe schema evolution | Old data isn't auto-migrated |

## Limitations & known issues

- **No license file** in the source repo → all rights reserved by default.
- **No sync** — phone and PC boards are separate unless you export/import.
- **Data loss risk** — clearing site data, using private mode, or switching browsers loses tasks if not exported.
- **CDN dependency** — if any CDN script fails, parts of the UI (or export/import) break; the code shows an error if Pako is missing.
- **Touch devices** — drag & drop uses HTML5 DnD and edit is right-click; mobile support is limited.
- **No undo** for delete (trash drop removes immediately).
- **No task description/notes**, no recurring tasks, no search/filter.
- **Health data** sits unencrypted in browser storage — be careful on shared computers.

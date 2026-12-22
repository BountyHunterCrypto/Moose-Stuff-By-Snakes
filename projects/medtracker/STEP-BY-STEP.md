# MedTracker — Step-by-Step

## Prerequisites

| Requirement | Notes |
| --- | --- |
| A modern browser | Chrome, Edge, Firefox, Safari |
| Internet | To load the page and its CDN scripts |
| (Optional) Git | Only if you want a local copy of the source repo |

---

## 1. Open the app

Go to **https://mediles.github.io/MedTracker/**

The first time, a welcome tutorial explains the basics. Click **Got it** to dismiss it (it won't show again in that browser).

## 2. Add a task

1. At the top, type the task in **Add New Medication / Task**.
2. Pick a **Priority**: Low, Medium, or High.
3. Optionally set a **Due Date** and **Tags** (comma-separated, e.g. `health, morning`).
4. Click **Add Task** — the card appears in **To Do**.

## 3. Manage tasks

| Action | How |
| --- | --- |
| Move a task | Drag the card to another column (**To Do** → **In Progress** → **Done**) |
| Edit a task | Right-click the card → change priority, due date, or tags → **Save Changes** |
| Delete a task | Right-click → **Delete Task**, or drag the card to the **Drag here to delete** area (bottom-left) |
| Celebrate | Drop a card into **Done** — confetti fires |

Changes save automatically to this browser.

## 4. Back up your data

Your tasks live only in this browser's local storage. Back them up:

1. Click **Export Data** in the **Data Management** section.
2. Copy the long text string that appears and save it somewhere safe (a password manager note, an encrypted file, etc.).
3. To restore: paste the text into the **Paste exported data here to import** box → click **Import Data**.

> ⚠️ Import **replaces** the current board with the imported data — export first if you're unsure. Treat the export string like private data: it contains all your tasks.

## 5. Run your own copy / go offline

**Option A — single file:**
1. Download `index.html` from https://github.com/Mediles/MedTracker/blob/main/index.html (right-click **Raw** → Save as).
2. Double-click the saved file — it opens in your browser. Data is now stored for that local file's origin.

**Option B — clone the repo:**
```bash
git clone https://github.com/Mediles/MedTracker.git
cd MedTracker
start index.html      # Windows
# open index.html    # macOS
```

**Option C — host your own GitHub Pages:**
1. Fork the repo on GitHub (or create a new repo and add `index.html`).
2. Repo **Settings → Pages → Source: Deploy from a branch → main / (root)** → Save.
3. Your copy is at `https://<your-username>.github.io/<repo>/`.
4. Note: data is per-origin, so tasks saved on the original URL won't appear on your copy — use Export/Import to move them.

## 6. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Tasks disappeared | Cleared browser data, different browser/device, private window | Import your latest export; always export before clearing browser data |
| **Import Data** does nothing or errors | Text truncated / not the full export string | Copy the entire export text again; don't add line breaks manually |
| Page unstyled or icons missing | CDN blocked / offline | Connect to the internet; or vendor the CDN scripts locally |
| Export shows "Compression library (Pako.js) not loaded" | pako CDN failed to load | Reload with internet access; check content blockers |
| Can't edit on phone | Edit is right-click only | Use desktop, or request touch/long-press support (see POSSIBILITIES) |
| Confetti doesn't fire | Cosmetic only | Not a bug — ignore |
| Data not shared between phone and PC | localStorage is per-device | Export on one, import on the other |

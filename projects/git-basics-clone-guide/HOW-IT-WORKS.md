# Git Basics: Install & Clone — How It Works

## What `git clone` actually does

```text
git clone https://github.com/user/repository.git
        │
        ├─ 1. Contacts the remote over HTTPS (or SSH) and authenticates if needed
        ├─ 2. Creates a new local repository in ./repository/  (a .git/ folder inside)
        ├─ 3. Downloads the full commit history, branches and tags (packfiles)
        ├─ 4. Checks out the default branch (usually main) into the working tree
        └─ 5. Saves the remote URL as "origin" so git pull / git push work
```

## Key pieces

| Piece | What it is |
| --- | --- |
| Working tree | The actual files you see and edit |
| `.git/` folder | The entire local history, config, and refs — delete it and it's no longer a repo |
| `origin` | Default name for the remote URL you cloned from (`git remote -v` shows it) |
| `main` / `master` | Default branch checked out after cloning |
| `HEAD` | Pointer to the commit you currently have checked out |
| Index / staging area | What will go into the next commit (`git add`) |
| Commit | Snapshot with an author, message, and SHA-1/SHA-256 hash |

## HTTPS vs SSH

| | HTTPS | SSH |
| --- | --- | --- |
| URL | `https://github.com/user/repo.git` | `git@github.com:user/repo.git` |
| Auth | Personal Access Token (or credential manager) | SSH key pair |
| Works through restrictive firewalls | Usually yes (port 443) | Sometimes blocked (port 22) |
| Setup | Easier | One-time `ssh-keygen` + add public key to GitHub |

## Useful flags

| Flag | Effect |
| --- | --- |
| `--depth 1` | Shallow clone: latest snapshot only, much faster/smaller |
| `--branch <name>` | Clone and check out a specific branch/tag |
| `--recurse-submodules` | Also clone submodules |
| `--single-branch` | Only fetch one branch |
| `--filter=blob:none` | Partial clone (blobs fetched on demand) |

## Limitations

- A clone is a full copy of history by default — huge repos take time/space (use `--depth 1`).
- Cloning does not install dependencies — check the repo's README (`npm install`, `pip install -r requirements.txt`, etc.).
- Never commit secrets: anything committed is in history even if deleted later.

# Git Basics: Install & Clone — Possibilities

## Core use cases

1. Get any public repo onto your machine in under a minute.
2. Reference for fresh-machine setup (Git install + identity).
3. Fix the usual first-clone errors without searching.

## What to learn next

| Topic | Why it matters | Command / link |
| --- | --- | --- |
| Daily loop | Edit → stage → commit → push | `git status`, `git add .`, `git commit -m "msg"`, `git push` |
| Branches | Work on features without breaking main | `git switch -c feature`, `git switch main`, `git merge feature` |
| Remotes | Fork + upstream workflow for contributions | `git remote add upstream <url>`, `git fetch upstream` |
| SSH keys | No tokens to type | `ssh-keygen -t ed25519`, add to GitHub → Settings → SSH keys |
| `.gitignore` | Keep secrets/build junk out of git | Add `.env`, `node_modules/`, `dist/` |
| Undo basics | Recover from mistakes | `git restore <file>`, `git reset --soft HEAD~1`, `git revert <sha>` |
| Git LFS | Big binary files | `git lfs install && git lfs track "*.psd"` |
| GitHub CLI | Create/clone PRs from terminal | `gh repo clone user/repo` |

## Feature ideas for this guide

- [ ] One-page printable cheat sheet (`CHEATSHEET.md`)
- [ ] Windows-specific section with screenshots
- [ ] Script that checks a fresh machine (git installed? name/email set? SSH key present?)

## Risks & constraints

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Committing secrets (tokens, `.env`, keys) | High | `.gitignore` before first commit; never commit real tokens; rotate if leaked |
| Cloning unknown code and running it | High | Read before running; clone big/unknown repos into a sandbox folder |
| Using account password for HTTPS | Medium | Use PAT or SSH |
| Repo link from an untrusted source | Medium | Verify the owner/repo; beware look-alike repos |

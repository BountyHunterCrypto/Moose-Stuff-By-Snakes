# Git Basics: Install & Clone — Step-by-Step

## 1. Install Git

| OS | Command / link |
| --- | --- |
| **Windows** | [git-scm.com/downloads](https://git-scm.com/downloads) → run installer (defaults are fine; this also gives you **Git Bash**) |
| **Ubuntu/Debian** | `sudo apt update && sudo apt install git` |
| **Fedora** | `sudo dnf install git` |
| **macOS** | `brew install git` (Homebrew) or `xcode-select --install` |
| **Windows (winget)** | `winget install Git.Git` |

Verify:

```bash
git --version
# git version 2.x.x
```

## 2. Tell Git who you are (one time per machine)

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

Check:

```bash
git config --global --list
```

## 3. Open a terminal

- **Windows:** Git Bash (recommended) or Command Prompt / PowerShell
- **macOS / Linux:** Terminal

## 4. Go to where you want the repo

```bash
cd ~/Downloads          # macOS/Linux
cd %USERPROFILE%\Downloads   # Windows cmd
cd ~/Downloads          # PowerShell also accepts ~
```

> Tip: in Windows Explorer, click the address bar, type `cmd` and press Enter to open a terminal in that folder.

## 5. Clone the repository

```bash
git clone https://github.com/user/repository.git
```

Example:

```bash
git clone https://github.com/torvalds/linux.git
```

- This creates a folder named after the repo (`repository/`, `linux/`) in the current directory.
- To choose the folder name: `git clone <url> my-folder`
- To clone into the current folder (must be empty): `git clone <url> .`

## 6. Enter the folder

```bash
cd repository
```

## 7. Look around

```bash
ls      # macOS / Linux / Git Bash
dir     # Windows cmd
```

## 8. Keep it up to date later

```bash
git pull
```

Check what changed locally:

```bash
git status
```

## 9. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `git: command not found` / `'git' is not recognized` | Git not installed or not on PATH | Reinstall Git; on Windows reopen the terminal after install |
| `Repository not found` | Wrong URL, private repo without access, or typo | Copy the URL from the repo's **Code** button; for private repos sign in / use a token or SSH |
| Asks for username/password and rejects password | GitHub no longer accepts account passwords for Git | Use a **Personal Access Token** as the password (Settings → Developer settings → Personal access tokens) or set up SSH keys |
| `destination path 'x' already exists and is not an empty directory` | Folder already exists | `cd` into it (maybe it's already cloned) or clone with a different folder name |
| Clone is very slow / huge | Repo has big history | `git clone --depth 1 <url>` (shallow clone, latest snapshot only) |
| Line ending warnings on Windows | CRLF vs LF | Usually harmless; set `git config --global core.autocrlf true` |
| `fatal: unable to access ... SSL certificate problem` | Corporate proxy / VPN / clock | Check system date/time, VPN, proxy settings |
| Can't paste into Git Bash | Different paste shortcut | Right-click → Paste, or `Shift+Insert` |

# Sources

## 1. "Install Git / Clone a Repository" guide (from Moose)

The original pasted guide covered: install Git (Windows/macOS/Linux), open a terminal, `cd` to a folder, `git clone <url>`, `cd` into the repo, and list files. This project's `STEP-BY-STEP.md` keeps those steps and adds verification, identity config, `git pull`, and a troubleshooting table.

## 2. `https://github.com/ParrotSec/mimikatz`

- **What it is:** Mimikatz is a well-known Windows post-exploitation tool for extracting credentials (passwords, hashes, Kerberos tickets) from memory.
- **Status in this repo:** **Reference link only.** This repo does not include it, document its usage, or build/improve credential-dumping tooling. It was shared alongside the Git guide with no stated purpose.
- **Why it matters to know about it:** it's a common tool in red-team/pentest labs and a common one in real attacks; Windows Defender and most EDRs flag it immediately. If you're studying security, use it only in a lab/VM you own or a course environment with explicit permission.

# Git Basics: Install & Clone Guide

> **Status:** ✅ Working (reference guide)
> **Category:** Developer tooling / how-to

## What is it?

A cleaned-up, expanded version of the "how to install Git and clone a repository" guide Moose shared, with the steps for Windows, macOS, and Linux, what to do after cloning, and fixes for the most common errors.

## Why it exists

`git clone <url>` is the front door to every code project, and the original guide was missing the parts people actually get stuck on: verifying the install, setting your identity, `git pull` later, authentication, and error fixes.

## Who it's for

- First-time Git users
- Anyone who needs a copy-paste reference for cloning a repo on a fresh machine

## At a glance

| | |
| --- | --- |
| **Stack** | Git |
| **Platform** | Windows / macOS / Linux |
| **Cost** | Free |
| **Time** | 5 minutes |

## 30-second quick start

```bash
git --version                      # not installed? see STEP-BY-STEP
git clone https://github.com/user/repository.git
cd repository
ls        # Windows cmd: dir
```

## Documentation

- [STEP-BY-STEP.md](STEP-BY-STEP.md) — install, configure, clone, update, troubleshoot
- [POSSIBILITIES.md](POSSIBILITIES.md) — what to learn next (branches, SSH keys, forks, LFS)
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — what actually happens when you clone
- [research/sources.md](research/sources.md) — the original guide + the other link Moose included (reference only)

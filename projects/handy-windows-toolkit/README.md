# Handy Windows Toolkit

> **Status:** ✅ Working — curated, tested list of tools (download links + docs in this folder)
> **Category:** PC tools / Windows utilities / diagnostics

## What is it?

A curated toolkit of 24 free (or free-tier) Windows utilities that cover the whole lifecycle of a PC: checking its health, benchmarking it, cleaning it up, fixing drivers, making bootable USBs, moving files around, and customizing the shell. Everything here is a tool worth knowing about and knowing where it lives — download links, what each one does, when to reach for it, and exactly how to use it.

It also tracks five in-house tools — **SystemAnalyzer**, **FullScan**, **SpecCollector**, **DirMap_Script**, and **Tasklists** — which are placeholders until their details are added (see [HOW-IT-WORKS.md](HOW-IT-WORKS.md#custom--in-house-tools)).

## Why it exists

Every PC tinkerer ends up re-downloading the same 20 utilities from memory after every reinstall, hunting for the right link and forgetting which one tests RAM vs. which one tests the SSD. This folder is the single source of truth: what to grab, where it lives, and how to use it without breaking anything.

## Who it's for

- Anyone setting up, benchmarking, cleaning, or troubleshooting a Windows 10/11 PC
- People building a "fix-it" USB stick or a fresh-install folder
- Friends/family who ask "my PC is slow, what do I run?"

## At a glance

| | |
| --- | --- |
| **Stack** | Windows 10/11 x64 utilities (mostly portable EXEs + a few PowerShell scripts) |
| **Platform** | Windows |
| **Cost to run** | Free (AIDA64 is paid/trial; TeraCopy Pro is optional) |
| **Time to set up** | 30–60 min to download everything; each tool is 2–5 min to use |
| **Difficulty** | Beginner-friendly; a few tools (DDU, Win11Debloat, Autoruns, Ventoy) need care |

## Tool categories at a glance

| Category | Tools |
| --- | --- |
| Stress test & benchmark | MemTest64, AIDA64, Cinebench R20, CrystalDiskMark |
| Hardware info & monitoring | HWiNFO64, AIDA64, Process Explorer |
| Cleanup & debloat | BCUninstaller, WizTree, CTTUtils (WinUtil), Win11Debloat, MemReduct |
| Startup & deep diagnostics | Autoruns, Process Explorer, Everything |
| Drivers | DDU |
| Bootable USB | Ventoy, Rufus |
| File management & transfer | Everything, TeraCopy, LocalSend, WinMerge, PeaZip, WizTree |
| Customization | Vivaldi, WindHawk, NileSoft Shell |
| In-house (details pending) | SystemAnalyzer, FullScan, SpecCollector, DirMap_Script, Tasklists |

## 30-second quick start

1. Make a folder `C:\Tools\` and download everything into it (links in [HOW-IT-WORKS.md](HOW-IT-WORKS.md)).
2. Run **HWiNFO64** to see what hardware you have and whether temps look sane.
3. Run **CrystalDiskMark** (drive speed) and **MemTest64** (RAM stability).
4. When the PC feels slow: **WizTree** → **BCUninstaller** → **WinUtil** → **Autoruns**.
5. Making a bootable USB: follow the Ventoy steps in [STEP-BY-STEP.md](STEP-BY-STEP.md#workflow-b-make-a-ventoy-bootable-usb).

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — how to turn this list into a portable fix-it stick, installer script, and custom tool suite
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — every tool explained: what it does, how it works, risk level, download link
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — setup, per-tool usage, full workflows, troubleshooting

## Open questions / known gaps

- Details for **SystemAnalyzer**, **FullScan**, **SpecCollector**, **DirMap_Script**, and **Tasklists** are not provided yet — send descriptions/code and they get documented properly.
- A few links point to mirrors (HWiNFO via dappcdn, AIDA64 direct zip, Cinebench via Guru3D). Official download pages are listed as alternatives.
- Versions in the links are pinned snapshots; check for newer releases when downloading.

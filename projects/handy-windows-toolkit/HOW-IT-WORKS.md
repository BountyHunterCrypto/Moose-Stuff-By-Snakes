# Handy Windows Toolkit — How It Works

Every tool in the kit: what it actually does under the hood, when to use it, and how risky it is to run.

## Architecture

```text
                    ┌─────────────────────────────────────────────┐
                    │            C:\Tools\ (portable folder)      │
                    └─────────────────────────────────────────────┘
                       │            │             │           │
          ┌────────────┘            │             │           └────────────┐
          ▼                         ▼             ▼                        ▼
   DIAGNOSE & BENCH          CLEAN & TUNE     DRIVERS / BOOT          FILES & SHELL
   MemTest64                 BCUninstaller    DDU                     Everything
   AIDA64                    WizTree          Ventoy                  TeraCopy
   Cinebench R20             WinUtil (CTT)    Rufus                   LocalSend
   CrystalDiskMark           Win11Debloat                             WinMerge
   HWiNFO64                  MemReduct                                PeaZip
   Process Explorer                                                   Vivaldi
   Autoruns                                                           WindHawk
                                                                      NileSoft Shell
```

**Philosophy:** portable-first. Every tool that ships a portable build goes into `C:\Tools\<ToolName>\` so it survives a Windows reinstall, can live on a USB stick, and never needs an uninstaller. Installers are only used where the tool needs shell integration or drivers (DDU, TeraCopy, Vivaldi, MemReduct, WindHawk).

---

## Master tool table

| # | Tool | Category | What it does | Portable? | Admin? | Risk | Link |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **MemTest64** | RAM test | Tests system memory for errors from inside Windows | ✅ | Recommended | 🟢 Low | [techpowerup.com/memtest64](https://www.techpowerup.com/memtest64/) |
| 2 | **AIDA64 Extreme** | Info + bench + stress | Full hardware info, sensor monitoring, benchmarks, stress tests | Zip | For sensors | 🟢 Low | [aida64extreme830.zip](https://download2.aida64.com/aida64extreme830.zip) |
| 3 | **Cinebench R20** | CPU/GPU bench | Renders a 3D scene to score CPU single/multi and GPU | ✅ | No | 🟢 Low | [Guru3D download](https://www.guru3d.com/download/download-maxon-cinebench-r20/) |
| 4 | **HWiNFO64** | Monitoring | Deep hardware info + live sensors, logging, alerts | ✅ | For full sensors | 🟢 Low | [dappcdn mirror](https://dappcdn.com/download/utilities/hwinfo) · official: [hwinfo.com](https://www.hwinfo.com/download/) |
| 5 | **CrystalDiskMark** | Storage bench | Measures SSD/HDD read/write speeds and IOPS | ✅ | No | 🟢 Low | [crystalmark.info](https://crystalmark.info/en/download/) |
| 6 | **BCUninstaller** | Uninstaller | Bulk-uninstalls apps and cleans leftovers, detects portable apps | ✅ | ✅ | 🟡 Medium | [v6.2 portable zip](https://github.com/BCUninstaller/Bulk-Crap-Uninstaller/releases/download/v6.2/BCUninstaller_6.2.0_portable.zip) |
| 7 | **WizTree** | Disk analyzer | Finds what's eating disk space via treemap, reads the MFT directly | ✅ | Recommended | 🟡 Medium | [wiztree_4_31_portable.zip](https://diskanalyzer.com/files/wiztree_4_31_portable.zip) |
| 8 | **DDU** | Driver removal | Completely removes AMD/NVIDIA/Intel GPU drivers | ❌ | ✅ (Safe Mode) | 🔴 High | [DDU v18.1.5.5](https://download.wagnardsoft.com/DDU/DDU%20v18.1.5.5.exe) |
| 9 | **Ventoy** | Bootable USB | One USB stick that boots any number of ISO files copied onto it | ✅ | ✅ | 🟡 Medium | [ventoy-1.1.16-windows.zip](https://github.com/ventoy/Ventoy/releases/download/v1.1.16/ventoy-1.1.16-windows.zip) |
| 10 | **Vivaldi** | Browser | Chromium browser with tab stacks, workspaces, built-in blockers | ❌ | No | 🟢 Low | [Vivaldi 8.0 x64](https://downloads.vivaldi.com/stable/Vivaldi.8.0.4033.54.x64.exe) |
| 11 | **Autoruns** | Startup control | Shows/controls everything that auto-starts: apps, services, drivers, tasks | ✅ | For all entries | 🔴 High | [Autoruns.zip](https://download.sysinternals.com/files/Autoruns.zip) |
| 12 | **Process Explorer** | Process monitor | Advanced Task Manager: process tree, handles, DLLs, VirusTotal | ✅ | For full detail | 🟡 Medium | [ProcessExplorer.zip](https://download.sysinternals.com/files/ProcessExplorer.zip) |
| 13 | **CTTUtils (WinUtil)** | Install + tweak | PowerShell GUI to install apps, debloat, apply tweaks, fix updates | Script | ✅ | 🟡 Medium | [christitus.com/win](https://christitus.com/win/) |
| 14 | **Everything** | Instant search | Finds any file/folder instantly using the NTFS index | ✅ | For service | 🟢 Low | [Everything 1.5 beta x64](https://www.voidtools.com/Everything-1.5.0.1415b.x64.zip) |
| 15 | **MemReduct** | RAM cleaner | Trims process working sets and system caches on demand/threshold | ❌ | ✅ | 🟡 Medium | [memreduct-3.5.2-setup.exe](https://github.com/henrypp/memreduct/releases/download/v.3.5.2/memreduct-3.5.2-setup.exe) |
| 16 | **TeraCopy** | File copy | Faster, verifiable copy/move with pause/resume and error skipping | ❌ | For shell integration | 🟢 Low | [teracopy.exe](https://codesector.com/files/teracopy.exe) |
| 17 | **LocalSend** | File transfer | AirDrop-style transfer between devices on the same network | ✅ | No | 🟢 Low | [LocalSend 1.17.0 x64](https://github.com/localsend/localsend/releases/download/v1.17.0/LocalSend-1.17.0-windows-x86-64.zip) |
| 18 | **WinMerge** | Diff & merge | Visual comparison of files and folders, with merge | ✅ | No | 🟢 Low | [winmerge.org/downloads](https://winmerge.org/downloads/) |
| 19 | **PeaZip** | Archive manager | Opens/creates 7z, zip, rar, tar, gz… with AES-256 encryption | ✅ | No | 🟢 Low | [peazip_portable-11.1.0.WIN64.zip](https://github.com/peazip/PeaZip/releases/download/11.1.0/peazip_portable-11.1.0.WIN64.zip) |
| 20 | **Win11Debloat** | Debloat script | Removes preinstalled apps, disables telemetry, declutters Explorer | Script | ✅ | 🟡 Medium | [Raphire/Win11Debloat releases](https://github.com/Raphire/Win11Debloat/releases) |
| 21 | **Rufus** | Bootable USB | Writes a single ISO to a USB stick, with Win11 bypass options | ✅ | ✅ | 🟡 Medium | [rufus.ie/downloads](https://rufus.ie/downloads/) |
| 22 | **WindHawk** | Windows mods | Community mods for Explorer, taskbar, and system UI | ❌ | ✅ | 🟡 Medium | [windhawk_setup_offline.exe](https://github.com/ramensoftware/windhawk/releases/download/v1.7.3/windhawk_setup_offline.exe) |
| 23 | **NileSoft Shell** | Context menu | Fully customizable right-click / context menu via a config file | ✅ | For integration | 🟡 Medium | [nilesoft.org portable 1.9.18](https://nilesoft.org/download/shell/1.9.18/portable.zip) |
| 24 | **SystemAnalyzer** | In-house | _Details pending_ | — | — | — | — |
| 25 | **FullScan** | In-house | _Details pending_ | — | — | — | — |
| 26 | **SpecCollector** | In-house | _Details pending_ | — | — | — | — |
| 27 | **DirMap_Script** | In-house | _Details pending_ | — | — | — | — |
| 28 | **Tasklists** | In-house | _Details pending_ | — | — | — | — |

**Risk key:** 🟢 low = read-only or self-contained · 🟡 medium = changes system settings or deletes files · 🔴 high = can break boot/login/drivers if used carelessly.

---

## Tool details

### Stress test & benchmark

#### MemTest64
- **What it does:** runs a memory stress test inside Windows and reports errors. Good for a quick "is my RAM stable at this XMP/EXPO profile?" check and for catching bad sticks without rebooting.
- **How it works:** allocates large buffers in RAM and writes/reads/compares patterns across all cores. Any mismatch = error counter increments.
- **When to use:** after installing new RAM, enabling XMP/EXPO, or when you get random blue screens/freezes.
- **Watch out:** it's not a full boot-time memory test. For deep testing (especially with no OS loaded) use MemTest86 from a Ventoy USB. Run MemTest64 for at least 30–60 minutes; errors = unstable RAM/timings.

#### AIDA64 Extreme
- **What it does:** the "everything" hardware tool — full component inventory, sensor dashboard, CPU/cache/memory benchmarks, and system stability stress tests.
- **How it works:** talks to hardware sensors and benchmarks synthetic workloads (CPU Queen, FPU Julia, memory latency, etc.). Also has a stress-test mode that hammers CPU/FPU/cache/RAM/GPU/disk simultaneously.
- **When to use:** checking temps and voltages in detail, validating an overclock, or getting a complete spec sheet.
- **Watch out:** it's paid software — the zip may be a trial build or need a license key. HWiNFO64 covers most monitoring for free. Long stress tests make real heat — watch temps.

#### Cinebench R20
- **What it does:** renders a 3D scene on CPU (single and multi-threaded) and optionally GPU, producing comparable scores.
- **How it works:** runs Maxon's Cinema 4D render engine, times the render, and outputs points. Multi-core score shows throughput; single-core shows per-core speed; MP Ratio = multi ÷ single.
- **When to use:** quick CPU performance baseline before/after a cooler swap, undervolt, or upgrade; comparing two machines.
- **Watch out:** R20 is a legacy version — scores are **not** comparable to R23 or Cinebench 2024/2026. Close everything else first, and run it 2–3 times (the first run is often lower).

#### CrystalDiskMark
- **What it does:** measures SSD/HDD sequential and random read/write speeds, plus latency/IOPS.
- **How it works:** writes and reads test files to the selected drive using different queue depths and block sizes (e.g. SEQ1M Q8T1, RND4K Q1T1).
- **When to use:** verifying a new SSD hits its advertised speed, checking if a drive is degrading, comparing drives/ports.
- **Watch out:** the test writes several GB to the drive — don't run it on a nearly full disk or a USB stick you care about. Don't use the "real world" benchmark to judge your own files. Pair with **CrystalDiskInfo** to read S.M.A.R.T. health.

### Hardware info & monitoring

#### HWiNFO64
- **What it does:** the gold standard for hardware info + live sensor monitoring: temps, clocks, voltages, fan speeds, power, VRM, drive temps, and more. Logs to CSV, alerts on thresholds, and can show an on-screen display.
- **How it works:** reads sensors through the motherboard's Super I/O chip, CPU internal sensors (via MSR), GPU drivers, and S.M.A.R.T. Shows a tree of everything on first launch (Summary-only mode is faster).
- **When to use:** first launch on any new PC; during gaming/stress tests to watch for thermal throttling; when diagnosing random shutdowns (check PSU/VRM temps, voltages).
- **Watch out:** the provided link is a third-party mirror — prefer the official [hwinfo.com/download](https://www.hwinfo.com/download/). Run **Sensors-only** after the first launch. "Logging start" writes a CSV you can graph later.

#### Process Explorer
- **What it does:** Task Manager on steroids — process tree, who spawned what, loaded DLLs, open file handles, network connections, GPU usage, CPU history, and VirusTotal lookups for every running process.
- **How it works:** uses low-level Windows APIs to enumerate processes, handles, and modules. Runs standalone (no install).
- **When to use:** "what is this process?", "which app is locking this file?", "why is my disk at 100%?", checking if something suspicious is running.
- **Watch out:** killing the wrong process can crash apps or log you out. Use **Find Handle or DLL** (Ctrl+F) to find what's locking a file. Run as admin for full details.

### Cleanup & debloat

#### BCUninstaller (Bulk Crap Uninstaller)
- **What it does:** uninstalls many programs at once, runs silent uninstallers, removes leftover files/registry entries, and detects portable apps and orphaned installs.
- **How it works:** scans the registry's uninstall keys, Store apps, and known folders; ranks apps by "trustworthiness" (verified publisher, signature, etc.); can create a restore point and backup before uninstalling.
- **When to use:** after buying a prebuilt/laptop full of bloatware, or when Add/Remove Programs won't remove something.
- **Watch out:** it can remove things Windows needs if you check "system components" carelessly. Review the list, use the "create restore point" option, and don't bulk-select Microsoft runtime components (VC++ redistributables, .NET) unless you know what you're doing.

#### WizTree
- **What it does:** shows a treemap of everything using disk space on a drive — instantly. Click the biggest blocks to drill down, delete or open them.
- **How it works:** reads the NTFS Master File Table (MFT) directly instead of walking folders, which is why a full scan takes seconds. Also finds duplicate files and large files.
- **When to use:** "where did my free space go?", cleaning `C:\`, finding the 40 GB file from a game you uninstalled.
- **Watch out:** deleting via WizTree bypasses the Recycle Bin — double-check before hitting delete, especially under `C:\Windows`, `C:\ProgramData`, and `AppData`. Run as admin for a complete scan.

#### CTTUtils (WinUtil by Chris Titus Tech)
- **What it does:** a single PowerShell GUI with four tabs — **Install** (winget/choco apps), **Tweaks** (privacy, performance, Explorer, taskbar), **Config** (apply a preset JSON), and **Updates** (fix Windows Update). Also includes "Debloat" and "Create Restore Point".
- **How it works:** downloads and runs a PowerShell script (`irm christitus.com/win | iex`) that renders a WPF GUI and applies registry/winget changes.
- **When to use:** fresh Windows install — install your standard apps in one go, apply safe tweaks, fix Windows Update errors.
- **Watch out:** it's a system-wide tweaker. Run "Create Restore Point" first, apply tweaks in small batches, read each toggle. Don't enable every "performance" tweak blindly.

#### Win11Debloat
- **What it does:** removes preinstalled apps (Candy Crush, Bing, Copilot, etc.), disables telemetry and suggested content, hides taskbar search/web junk, and declutters the Start menu.
- **How it works:** a PowerShell script with a GUI (`Run.bat` / `-Run` mode) that removes Appx packages and sets registry policies. Supports a custom app list and has an undo/restore option.
- **When to use:** cleaning a new Windows 11 install without manually clicking through Settings.
- **Watch out:** medium risk — read the options (e.g. don't disable Windows Update or Store unless you mean it). Create a restore point first. Some removals can be reverted with the built-in "Undo" or via reinstall from Store.

#### MemReduct
- **What it does:** frees RAM on demand (or when usage crosses a threshold) by trimming working sets of processes and clearing system caches.
- **How it works:** calls Windows APIs (`EmptyWorkingSet`, system file cache / standby list trimming) to push memory to the free/standby pool.
- **When to use:** rarely — only when a machine is genuinely thrashing with 8 GB or less and you can't add RAM or close apps.
- **Watch out:** Windows already manages RAM well; "cleaning" makes apps reload data from disk and can feel slower. Don't leave aggressive auto-cleaning on. It does **not** fix a memory leak — find the leaking process with Process Explorer instead.

### Startup & deep diagnostics

#### Autoruns
- **What it does:** shows *everything* that starts automatically: Run keys, startup folders, services, drivers, scheduled tasks, shell extensions, codecs, WMI, and more. Lets you disable or delete entries and verify signatures.
- **How it works:** enumerates all known autostart locations in the registry and filesystem; "Hide Microsoft entries" + "Verify code signatures" + VirusTotal hash lookup help spot third-party/suspicious items.
- **When to use:** slow boot, "why is this starting?", removing persistent adware, finding a scheduled task that keeps coming back.
- **Watch out:** 🔴 highest-risk tool in the kit for non-experts — disabling a boot-critical service/driver can leave Windows unable to start. Always: **Options → Hide Microsoft entries**, uncheck (disable) rather than delete, and export/save a backup (`File → Save`) first. If something breaks, boot into Safe Mode and re-enable.

#### Everything (voidtools)
- **What it does:** instant search for files and folders by name across all drives, with filters, regex, and advanced search syntax. Can also run as an HTTP server or ETP/FTP server for remote search.
- **How it works:** reads the NTFS USN change journal and builds an in-memory index of every filename — results appear as you type. Content search is optional and slower.
- **When to use:** daily driver for finding files; "where is that config file?"; finding all `*.log` files over 1 GB.
- **Watch out:** the link is the **1.5 beta** build — stable enough, but if you want zero surprises use the 1.4 stable from voidtools.com. Indexing other drives/network shares requires enabling them in Tools → Options → Folders (and the Everything Service).

### Drivers

#### DDU (Display Driver Uninstaller)
- **What it does:** removes AMD, NVIDIA, or Intel GPU drivers and all leftovers (registry keys, folders, driver store entries) so a clean driver install is possible.
- **How it works:** runs in Safe Mode, stops driver services, deletes driver packages via the Driver Store and registry, and optionally blocks Windows Update from auto-installing a GPU driver.
- **When to use:** swapping GPUs between vendors (NVIDIA → AMD), fixing driver crashes/artifacts, downgrading a driver, or a clean reinstall after repeated "driver stopped responding" errors.
- **Watch out:** 🔴 after running it you'll be on the Microsoft Basic Display Adapter (low resolution, no 3D) until you install a new driver. **Download the new driver first**, create a restore point, disconnect the internet or tick "Prevent Windows Update from installing drivers" if you want to control which driver lands. Only remove the vendor you're replacing — don't run "clean and restart" for all vendors at once unless you mean to.

### Bootable USB

#### Ventoy
- **What it does:** installs a boot manager onto a USB stick once; after that you just **copy ISO/WIM/IMG/VHD files onto the stick** and pick which one to boot from a menu. No re-flashing per ISO.
- **How it works:** creates two partitions — a large exFAT data partition (visible in Explorer, where ISOs go) and a small 32 MB EFI boot partition holding Ventoy's GRUB-based bootloader. At boot, Ventoy scans the data partition and lists every bootable file. Supports Secure Boot (via MOK key enrollment), persistence, auto-install scripts, and themes via `ventoy.json`.
- **When to use:** the "fix-it stick" — Windows 10/11 ISOs, Linux distros, MemTest86, rescue tools all on one USB.
- **Watch out:** 🟡 **installing Ventoy wipes the selected USB completely.** Use an empty stick (or back it up), unplug other USB drives, and verify you picked the right device in `Ventoy2Disk.exe`. To update Ventoy later, use "Update" (not "Install") and it keeps your ISOs. Some very old or locked-down BIOSes may not boot it; keep Rufus as the fallback.

#### Rufus
- **What it does:** writes a single bootable ISO to a USB stick with fine control: partition scheme (GPT/MBR), file system (FAT32/NTFS/exFAT), and Windows 11 bypass options (TPM 2.0, Secure Boot, 8 GB RAM, Microsoft account requirement).
- **How it works:** writes the ISO's bootloader and files to the USB using syslinux/GRUB/UEFI:NTFS as appropriate, and can patch Windows setup files for the bypass toggles.
- **When to use:** when Ventoy won't boot on a particular machine, or you want a dedicated single-OS installer stick with Win11 requirements bypassed.
- **Watch out:** 🟡 wipes the target USB. The Win11 bypass options create an unsupported configuration — fine for testing, but Microsoft may not activate/update it normally.

### File management & transfer

#### TeraCopy
- **What it does:** replaces the Windows copy dialog with a faster, safer one: verification after copy, pause/resume, skip bad files instead of aborting, and a detailed error list.
- **How it works:** copies files in chunks with its own engine, optionally verifies by re-reading/hashing, and integrates into Explorer's right-click menu. Free for personal use; Pro adds more.
- **When to use:** copying large folders, moving data to/from failing drives (it skips unreadable files and tells you which failed), or when Explorer's copy dialog dies halfway.
- **Watch out:** verify mode is slower (it re-reads the data). If a drive is failing, copy *from* it, don't "repair" it with TeraCopy.

#### LocalSend
- **What it does:** sends files and text between devices on the same Wi-Fi/LAN — PC ↔ phone ↔ another PC — no account, no cloud, no cables.
- **How it works:** open-source, cross-platform; devices discover each other via mDNS/UDP broadcast and transfer over HTTPS (TLS) directly on the local network. Works offline from the internet.
- **When to use:** moving photos from phone to PC, sending a file to a friend on the same network, quick text/clipboard share.
- **Watch out:** devices must be on the same network and the firewall must allow it (Windows will prompt on first run — allow on Private networks). Some routers/APs have "client isolation" that blocks discovery.

#### WinMerge
- **What it does:** compares two files or two folders side by side, highlights differences, and lets you merge changes (including 3-way file merge).
- **How it works:** reads both inputs, aligns lines with diff algorithms, and shows a color-coded visual diff. Folder mode lists which files differ/are unique on each side.
- **When to use:** comparing config files, checking what changed between two versions of a script, syncing two backup folders, merging code changes.
- **Watch out:** it's not a backup tool — folder compare shows differences but you still choose what to copy. Turn on filters (e.g. ignore whitespace) if you only care about real changes.

#### PeaZip
- **What it does:** free archive manager for 7z, zip, rar, tar, gz, bz2, iso, and many more — create, extract, encrypt (AES-256), split files, and verify checksums.
- **How it works:** GUI front-end (and optional CLI) over open-source compression backends; portable build keeps settings in its own folder.
- **When to use:** opening any archive, making password-protected zips, extracting ISOs, splitting large files.
- **Watch out:** be careful extracting untrusted archives (path traversal / zip bombs). The portable build doesn't add shell context-menu entries unless you enable integration.

### Customization

#### Vivaldi
- **What it does:** a Chromium-based browser built for power users: tab stacks/tiling, workspaces, split view, built-in ad/tracker blocker, notes, and an optional Mail/Calendar/Feeds suite. Syncs across devices.
- **How it works:** Chromium engine with a heavily customized UI layer (its own tab model, panels, command chain). Extensions from the Chrome Web Store work.
- **When to use:** a daily browser that doesn't phone home to a big ad company and lets you organize hundreds of tabs.
- **Watch out:** per-user install doesn't need admin. It's Chromium, so the same extension/permission hygiene applies. Sync requires a Vivaldi account.

#### WindHawk
- **What it does:** a modding platform for Windows 10/11 — installs community "mods" that tweak Explorer, the taskbar, Start menu, window management, and system UI without patching system files.
- **How it works:** injects its mod DLLs into target processes at runtime (similar to how browser extensions work); mods are written in C++/Rust and published in WindHawk's catalog. Turning a mod off unloads it.
- **When to use:** bringing back classic taskbar behavior, custom clocks, better Alt+Tab, removing annoyances Windows won't let you configure.
- **Watch out:** 🟡 mods can break after Windows feature updates (Explorer crash-loops). Disable mods in WindHawk's safe mode / settings if Explorer misbehaves. Only install mods you can recognize as reputable.

#### NileSoft Shell
- **What it does:** replaces/extends the Windows right-click context menu with a declarative config — add custom commands, submenus, icons, run-as-admin, open-in-terminal, etc. Works on Windows 10 and 11 (including the modern Win11 menu via a classic-menu option).
- **How it works:** a shell extension (`Nilesoft Shell`) loaded into Explorer that renders menus from a config file (`shell.nss`). Portable build can register/unregister itself.
- **When to use:** making the Win11 context menu actually useful again, adding one-click actions you use constantly.
- **Watch out:** 🟡 a bad config can break or blank the right-click menu — keep the default config backed up, and use its built-in "safe mode"/uninstall option if Explorer misbehaves.

---

## Custom / in-house tools

These are listed in the original toolkit but have no links or descriptions yet. They're documented as placeholders so the project is ready to fill in.

| Tool | Likely purpose (based on name — unconfirmed) | Details needed |
| --- | --- | --- |
| **SystemAnalyzer** | Scans the machine and summarizes hardware/OS/health state | Script/code, language, what it outputs, where it lives |
| **FullScan** | Deep scan of system files, registry, or disk for issues | What it scans, what it reports, how to run |
| **SpecCollector** | Gathers PC specs into a shareable report (for forums/classifieds/support) | Output format (txt/HTML/JSON), source of data |
| **DirMap_Script** | Generates a directory tree/map of a folder to a text file | Script path, args, output file |
| **Tasklists** | Task list templates or a task-manager helper | What it contains, how it's used |

> Send the code, links, or a one-line description for each and this table gets replaced with real entries following the same format as the tools above.

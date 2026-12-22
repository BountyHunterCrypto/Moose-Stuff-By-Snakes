# Handy Windows Toolkit — Step-by-Step

Follow this top to bottom and you'll have the whole toolkit downloaded, organized, and know exactly what to run and when.

## Prerequisites

| Requirement | Version | Notes |
| --- | --- | --- |
| Windows | 10 or 11, 64-bit | Most tools are 64-bit only (HWiNFO64, Everything x64, etc.) |
| Administrator account | — | Needed for DDU, Ventoy, Rufus, Autoruns, WinUtil, Win11Debloat, WindHawk |
| Free disk space | ~5 GB | For tools, ISOs, and benchmark temp files |
| USB flash drive | 16 GB+ (32 GB+ recommended) | For Ventoy/Rufus — **everything on it gets erased** |
| Archiver | 7-Zip or PeaZip | To unpack portable zips |
| Internet | — | To download everything |

> **Safety first:** before running any tweak/cleanup tool, create a restore point:
> ```powershell
> # Run PowerShell as Administrator
> Checkpoint-Computer -Description "Before toolkit" -RestorePointType MODIFY_SETTINGS
> ```
> (System Protection must be enabled on C: for this to work.)

---

## 1. Set up the toolkit folder

> Working directory: `C:\`

Create the folder layout. Portable tools go in their own subfolder so their config files stay self-contained:

```powershell
mkdir C:\Tools
mkdir C:\Tools\Benchmarks, C:\Tools\Diagnostics, C:\Tools\Cleanup, C:\Tools\Drivers, C:\Tools\USB, C:\Tools\Files, C:\Tools\Shell
```

Target layout:

```text
C:\Tools\
├── Benchmarks\      MemTest64, Cinebench, CrystalDiskMark, AIDA64
├── Diagnostics\     HWiNFO64, ProcessExplorer, Autoruns, Everything
├── Cleanup\         BCUninstaller, WizTree, MemReduct, WinUtil, Win11Debloat
├── Drivers\         DDU
├── USB\             Ventoy, Rufus
├── Files\           TeraCopy, LocalSend, WinMerge, PeaZip
└── Shell\           Vivaldi installer, WindHawk, NileSoft Shell
```

## 2. Download everything

Save each file into the folder from the layout above, then extract any `.zip`.

### Benchmarks

| Tool | Link | Save to |
| --- | --- | --- |
| MemTest64 | https://www.techpowerup.com/memtest64/ | `C:\Tools\Benchmarks\MemTest64\` |
| AIDA64 Extreme | https://download2.aida64.com/aida64extreme830.zip | `C:\Tools\Benchmarks\AIDA64\` |
| Cinebench R20 | https://www.guru3d.com/download/download-maxon-cinebench-r20/ | `C:\Tools\Benchmarks\Cinebench\` |
| CrystalDiskMark | https://crystalmark.info/en/download/ | `C:\Tools\Benchmarks\CrystalDiskMark\` |

### Diagnostics

| Tool | Link | Save to |
| --- | --- | --- |
| HWiNFO64 | https://dappcdn.com/download/utilities/hwinfo (official: https://www.hwinfo.com/download/) | `C:\Tools\Diagnostics\HWiNFO\` |
| Process Explorer | https://download.sysinternals.com/files/ProcessExplorer.zip | `C:\Tools\Diagnostics\ProcessExplorer\` |
| Autoruns | https://download.sysinternals.com/files/Autoruns.zip | `C:\Tools\Diagnostics\Autoruns\` |
| Everything | https://www.voidtools.com/Everything-1.5.0.1415b.x64.zip | `C:\Tools\Diagnostics\Everything\` |

### Cleanup

| Tool | Link | Save to |
| --- | --- | --- |
| BCUninstaller | https://github.com/BCUninstaller/Bulk-Crap-Uninstaller/releases/download/v6.2/BCUninstaller_6.2.0_portable.zip | `C:\Tools\Cleanup\BCUninstaller\` |
| WizTree | https://diskanalyzer.com/files/wiztree_4_31_portable.zip | `C:\Tools\Cleanup\WizTree\` |
| MemReduct | https://github.com/henrypp/memreduct/releases/download/v.3.5.2/memreduct-3.5.2-setup.exe | `C:\Tools\Cleanup\MemReduct\` |
| CTTUtils (WinUtil) | https://christitus.com/win/ | run from PowerShell (see below) |
| Win11Debloat | https://github.com/Raphire/Win11Debloat/releases | `C:\Tools\Cleanup\Win11Debloat\` |

### Drivers, USB, Files, Shell

| Tool | Link | Save to |
| --- | --- | --- |
| DDU | https://download.wagnardsoft.com/DDU/DDU%20v18.1.5.5.exe | `C:\Tools\Drivers\DDU\` |
| Ventoy | https://github.com/ventoy/Ventoy/releases/download/v1.1.16/ventoy-1.1.16-windows.zip | `C:\Tools\USB\Ventoy\` |
| Rufus | https://rufus.ie/downloads/ | `C:\Tools\USB\Rufus\` |
| Vivaldi | https://downloads.vivaldi.com/stable/Vivaldi.8.0.4033.54.x64.exe | `C:\Tools\Shell\` |
| WindHawk | https://github.com/ramensoftware/windhawk/releases/download/v1.7.3/windhawk_setup_offline.exe | `C:\Tools\Shell\` |
| NileSoft Shell | https://nilesoft.org/download/shell/1.9.18/portable.zip | `C:\Tools\Shell\NileSoftShell\` |
| TeraCopy | https://codesector.com/files/teracopy.exe | `C:\Tools\Files\` |
| LocalSend | https://github.com/localsend/localsend/releases/download/v1.17.0/LocalSend-1.17.0-windows-x86-64.zip | `C:\Tools\Files\LocalSend\` |
| WinMerge | https://winmerge.org/downloads/ | `C:\Tools\Files\WinMerge\` |
| PeaZip | https://github.com/peazip/PeaZip/releases/download/11.1.0/peazip_portable-11.1.0.WIN64.zip | `C:\Tools\Files\PeaZip\` |

**Optional — winget shortcut** for the tools that have packages (run in PowerShell):

```powershell
winget install voidtools.Everything CrystalDewWorld.CrystalDiskMark Vivaldi.Vivaldi WinMerge.WinMerge PeaZip.PeaZip Rufus.Rufus BCUninstaller.BulkCrapUninstaller AntibodySoftware.WizTree LocalSend.LocalSend Microsoft.Sysinternals.ProcessExplorer Microsoft.Sysinternals.Autoruns CodeSector.TeraCopy henrypp.MemReduct HWiNFO.HWiNFO RamenSoftware.Windhawk Ventoy.Ventoy
```

> If a package ID fails, run `winget search <name>` to find the current ID.

## 3. Per-tool usage

### MemTest64
1. Open `memtest64.exe` (right-click → Run as administrator).
2. Leave **Tests to run** on "All tests" or use the default; set **Memory** to ~80% of free RAM if you want a harder test.
3. Click **Begin Test**. Let it run 30–60 minutes (longer for thorough testing).
4. Watch the **Errors** counter. `0 errors` after a long run = stable. Any error = suspect RAM/XMP/EXPO settings.
5. **Stop** when done. For deep testing, put MemTest86 on your Ventoy USB and boot it.

### AIDA64 Extreme
1. Extract the zip and run `aida64.exe`.
2. **Computer → Summary** gives a full spec sheet (screenshot it for `SpecCollector`-style reports).
3. **Tools → System Stability Test** — tick CPU/FPU/cache/RAM (and GPU if wanted), click **Start**, watch the temperature graph for 10–30 min.
4. **Benchmarks** menu → e.g. **Cache & Memory Benchmark** for memory latency/bandwidth.
5. Close it when done. Enter a license key only if you own one.

### Cinebench R20
1. Extract and run `Cinebench.exe` (no install).
2. Click **Run** next to **CPU (Multi Thread)**. Wait for the render to finish (1–5 min). Note the **Score**.
3. Click **Run** next to **CPU (Single Thread)**. Note the score and the **MP Ratio**.
4. Repeat 2–3 times and keep the best score (first run includes warm-up).

### CrystalDiskMark
1. Run `DiskMark64.exe` (portable) or the installed app.
2. Pick the target drive in the dropdown (e.g. `C: 25% (100/400 GiB)`).
3. Leave default profile (SEQ1M Q8T1 etc.) or choose **NVMe SSD** for modern drives.
4. Click **All** and wait (writes several GB temporarily).
5. Compare SEQ1M Q8T1 read/write against the drive's advertised specs. For health, run **CrystalDiskInfo** (same site).

### HWiNFO64
1. Run `HWiNFO64.exe`. On first launch choose **Sensors-only** (faster) or **Summary-only** to see specs.
2. Leave the sensor window open while gaming/stressing; watch **CPU Package**, **GPU Temperature**, **CPU Core VID**, and any red (thermal throttle) flags.
3. Click the **floppy/log icon** → *Logging Start* to write a CSV; open it in Excel/LibreOffice to graph.
4. Right-click any sensor → **Configure** to set alerts (e.g. beep above 95 °C).
5. **Report** button (in the main window) can export a full hardware report as HTML/CSV.

### BCUninstaller
1. Run `BCUninstaller.exe` as administrator.
2. Sort by **Publisher** or **Install Date** to spot bloatware. Select apps to remove (avoid Microsoft VC++/.NET runtimes unless you know you don't need them).
3. Optional: **Applications → Create restore point** (or tick the option in the uninstall dialog) and enable backup.
4. Click **Uninstall** → choose **Quiet** or normal uninstall. It will run the uninstaller and scan for leftovers.
5. Review leftovers, let it delete them, then reboot if asked.

### WizTree
1. Run `WizTree64.exe` as administrator.
2. Select drive `C:` → **Scan**. The treemap fills in seconds.
3. Click the biggest blocks to drill down; switch to the **Tree View** or **File View** tabs and sort by **% of Disk**.
4. Right-click a file/folder → **Delete** (goes to Recycle Bin if enabled in settings — check *Options* first) or **Open in Explorer**.
5. Use **File → Find large files** or duplicate detection if needed. Never delete under `C:\Windows\WinSxS` or `C:\ProgramData` manually.

### DDU
> Read all of this before starting.
1. Download the **new GPU driver** for your card from NVIDIA/AMD/Intel and save it to `C:\Tools\Drivers\`.
2. Create a restore point (see Prerequisites).
3. Disconnect the internet (or tick *Prevent Windows Update from installing drivers*) so Windows doesn't auto-install a random driver.
4. Run `DDU v18.1.5.5.exe` as administrator. Allow it to boot into **Safe Mode** when prompted.
5. In Safe Mode: select **Device type → GPU**, select your **vendor** (NVIDIA/AMD/Intel), then click **Clean and restart** (or **Clean and shutdown** if swapping GPUs).
6. Back in Windows, install the new driver you downloaded. Reboot.
7. Confirm in Device Manager (Win+X → Device Manager → Display adapters) that the correct GPU/driver is present.

### Ventoy
> From Moose's note: **"get any USB stick (empty it, it's gonna be wiped), plug it in, download Ventoy on your PC, select the USB and flash it."**
1. Back up anything on the USB stick — **installing Ventoy erases it**.
2. Extract `ventoy-1.1.16-windows.zip` and run `Ventoy2Disk.exe` as administrator.
3. In **Device**, pick your USB stick (double-check the drive letter and size).
4. Leave **Partition Style** on MBR (or GPT if you only boot modern UEFI PCs) and **Secure Boot Support** enabled.
5. Click **Install**, confirm both warnings, wait for "Ventoy successfully installed".
6. Copy your `.iso` files (Windows 10/11, Linux, MemTest86, etc.) straight onto the USB's large exFAT partition in File Explorer.
7. Boot the target PC from the USB (boot menu key: usually F12/F11/F8/Esc). Pick an ISO from the Ventoy menu.
8. If Secure Boot blocks it: enroll the Ventoy key (MOK) or disable Secure Boot in BIOS.
9. To update Ventoy later without losing ISOs: run `Ventoy2Disk.exe` → **Update**.

### Rufus
1. Plug in the USB (back it up — it gets wiped).
2. Run `rufus.exe` (portable, no install).
3. **Device:** select the USB. **Boot selection:** pick the ISO.
4. **Partition scheme:** GPT for modern UEFI; MBR for older/BIOS or CSM.
5. (Win11) Click **Start**; when the "Windows User Experience" dialog appears, tick **Remove requirement for 4GB+ RAM, Secure Boot and TPM 2.0** and **Remove requirement for an online Microsoft account** if wanted.
6. Wait for "READY", then boot from the USB.

### Vivaldi
1. Run `Vivaldi.8.0.4033.54.x64.exe` (per-user install, no admin needed).
2. Import bookmarks/passwords from your old browser on first run.
3. Explore: **Workspaces** (left panel), **Tab Stacks** (drag a tab onto another), **Split View**, and **Settings → Privacy** for the built-in tracker/ad blocker.
4. Optional: sign in to Vivaldi Sync to sync across devices.

### Autoruns
1. Extract and run `Autoruns64.exe` as administrator.
2. **Options → Hide Microsoft entries** and **Options → Verify code signatures**. (Also enable *Hide empty locations* to reduce noise.)
3. **File → Save** to export a backup of the current state before changing anything.
4. Browse the tabs (Logon, Services, Scheduled Tasks, Drivers). Uncheck an entry to disable it — don't delete until you're sure.
5. For suspicious items: right-click → **Check VirusTotal** (or Search Online).
6. Reboot and test. If something breaks, run Autoruns again and re-check the entry, or restore in Safe Mode.

### Process Explorer
1. Extract and run `procexp64.exe` as administrator.
2. Hover over the mini-graphs at the top for a quick system summary; double-click any process for details.
3. Click the **crosshair icon** and drag it onto any window to identify the process behind it.
4. **Ctrl+F** → type a filename to find which process has it locked.
5. Right-click a process → **Properties** (Threads, TCP/IP, Environment) or **Suspend/Kill** carefully.
6. **Options → Replace Task Manager** if you want it to open with Ctrl+Shift+Esc.

### CTTUtils (WinUtil)
1. Open PowerShell **as Administrator** and run:
   ```powershell
   irm christitus.com/win | iex
   ```
2. **Tweaks tab:** click **Create Restore Point** first. Then tick only tweaks you understand (e.g. *Disable Telemetry*, *Disable Bing Search*), click **Run Tweaks**.
3. **Install tab:** select your apps (browsers, 7-Zip, VLC, Discord, etc.) and click **Install/Upgrade** (uses winget).
4. **Config tab:** export your selections as a preset JSON for reuse on the next PC.
5. **Updates tab:** use **Fix Windows Update** if Windows Update is stuck.

### Everything
1. Extract and run `Everything64.exe`. Allow the indexing service/UAC prompt.
2. Type part of a filename in the search box — results are instant.
3. Useful searches: `*.log size:>1gb`, `ext:ps1`, `content:"password"` (slow), or `path:C:\Projects *.json`.
4. **Tools → Options → Folders** to add other drives or network shares to the index.
5. **Tools → Options → HTTP Server** to search from your phone/other PC on the LAN (optional).
6. Pin it to the taskbar; set **Run as administrator** so it can index everything.

### MemReduct
1. Run the setup installer and launch MemReduct as administrator.
2. Main window shows physical memory usage and the **Clear memory** button.
3. Click **Clear memory** only when you actually need RAM right now.
4. **Settings** → optionally set *Auto-reduce memory when above X%* (keep the threshold high, e.g. 80–90%, or leave off).
5. Don't expect miracles — if memory is constantly maxed, find the leaking process with Process Explorer or add RAM.

### TeraCopy
1. Run `teracopy.exe` to install (adds Explorer integration).
2. Copy/move files normally — TeraCopy's dialog appears instead of Explorer's.
3. Watch the list: **Skip** bad files, **Pause/Resume**, and enable **Verify** for important copies.
4. If a copy fails, open the **error report** to see exactly which files failed.
5. Use **File → Check** or compare files after a large copy if you want extra confidence.

### LocalSend
1. Extract and run `LocalSend.exe`. Allow it through Windows Firewall on **Private** networks.
2. On the other device (phone/PC) install/open LocalSend on the same Wi-Fi.
3. The devices appear automatically. On the sender: **Send → Files** (or Text) → pick the target device.
4. Accept the transfer on the receiving device; files land in its Downloads folder (configurable in Settings).
5. If nothing appears: check both devices are on the same network, firewall allows it, and router "AP/client isolation" is off.

### WinMerge
1. Install or run portable `WinMergeU.exe`.
2. **File → Open** → pick left file and right file (or **Select Files or Folders** for folders).
3. Differences are highlighted; use the **Diff** navigation buttons (Alt+Down / Alt+Up) to jump between them.
4. Copy changes left↔right with the arrow buttons, or **Merge → Recompare**.
5. Folder mode: compare two folders and copy only the files you want. Save filters in **Tools → Filters** (e.g. ignore `*.log`).

### PeaZip
1. Extract `peazip_portable-11.1.0.WIN64.zip` and run `peazip.exe`.
2. **Add** (create archive): pick files, choose format (7z for best compression, zip for compatibility), set password + **AES-256** if needed.
3. **Extract**: select archive → choose destination → **OK**. Use **Extract to** subfolder to avoid clutter.
4. **Tools → Checksum** to generate/verify SHA-256 of downloaded files.
5. **File → Split** for splitting large files; **Tools → Secure delete** for wiping files (optional).

### Win11Debloat
1. Download the latest release zip, extract it, and run `Run.bat` (or in PowerShell: `.\Win11Debloat.ps1 -Run`).
2. Choose **Default mode** or **Custom mode** (custom lets you tick exactly what to remove/disable).
3. Pick options: remove preinstalled apps, disable telemetry, disable Bing/Copilot, taskbar/Start tweaks.
4. Review the summary, confirm, and let it run. Reboot.
5. Undo with the built-in restore option if anything you wanted is gone (or reinstall from Microsoft Store).

### WindHawk
1. Run `windhawk_setup_offline.exe` and install.
2. Open WindHawk → **Explore** tab → browse the mod catalog.
3. Open a mod (e.g. taskbar clock customization) → **Install** → adjust settings → **Save**.
4. Use the **Installed** tab to toggle mods on/off without uninstalling.
5. If Explorer breaks after a Windows update: open WindHawk from a terminal (`windhawk.exe`) or Safe Mode and disable the offending mod.

### NileSoft Shell
1. Extract `portable.zip` and run `nilesoft-shell.exe` (or the install script inside) to register it.
2. Right-click anywhere to see the new menu. Edit `shell.nss` in the extracted folder to customize entries (the default config is heavily commented).
3. Add custom items: e.g. **Open in Terminal**, **Run as Administrator**, **Copy path**, submenus.
4. Reload the config from the tray icon or by restarting Explorer (`taskkill /f /im explorer.exe & start explorer`).
5. If the menu breaks: rename/delete `shell.nss` (or run the uninstall option) and restart Explorer.

---

## 4. Workflows

### Workflow A: New PC / fresh Windows install health check

Run in this order:

1. **HWiNFO64** — confirm CPU/RAM/GPU and check idle temps (CPU < 50 °C idle is normal for most desktops).
2. **CrystalDiskMark** — confirm SSD speed matches advertised; run CrystalDiskInfo for health %.
3. **MemTest64** — 30–60 min, confirm 0 errors.
4. **Cinebench R20** — record baseline CPU score (for before/after comparisons later).
5. **AIDA64** — 10–15 min stability test, watch temps for throttling.
6. **WinUtil** — create restore point, install apps, safe tweaks.
7. **Win11Debloat** — remove preinstalled junk (skip if WinUtil already handled it).
8. **BCUninstaller** — remove leftover OEM/Store bloat.
9. **Autoruns** — check startup with "Hide Microsoft entries" on; disable what you don't need.
10. **WizTree** — confirm disk usage looks sane.
11. **Everything** — install and pin; you're done.

### Workflow B: Make a Ventoy bootable USB

> The short version from Moose's Discord: *get any USB stick (empty it — it's going to be wiped), plug it in, download Ventoy on the PC, select the USB and flash it.*

1. Plug the (empty) USB into the PC.
2. Extract `ventoy-1.1.16-windows.zip`, run `Ventoy2Disk.exe` as admin.
3. **Device:** select the USB (verify drive letter + size — everything on it is erased).
4. Click **Install** → confirm → wait for success.
5. Open the USB in File Explorer (now a big empty exFAT drive) and copy your ISOs onto it — e.g. `Win11_24H2.iso`, `ubuntu.iso`, `memtest86.iso`.
6. On the target PC: boot menu (F12/F11/F8/Esc depending on vendor) → pick the USB → select the ISO in Ventoy's menu.
7. Done. Add or remove ISOs later by just copying/deleting files; update Ventoy itself with **Update** (keeps ISOs).

### Workflow C: Clean GPU driver reinstall (DDU)

1. Download the new driver installer from NVIDIA/AMD/Intel.
2. Create a restore point. Disconnect internet (or tick "Prevent Windows Update from installing drivers").
3. Run DDU as admin → **Safe Mode** → Device type: **GPU** → your vendor → **Clean and restart**.
4. Back in Windows, run the new driver installer → reboot.
5. Verify in Device Manager and test a game / HWiNFO sensors.

### Workflow D: Free up disk space

1. **WizTree** (as admin) → scan `C:` → find the biggest folders/files.
2. Safe wins first: `C:\Windows\Temp`, `%TEMP%`, `C:\Windows\SoftwareDistribution\Download`, old installers in `Downloads`, `C:\Windows.old` (Disk Cleanup), hibernation file (`powercfg /h off` if you don't use hibernate).
3. **BCUninstaller** → remove apps you don't use (watch for leftovers).
4. **WinUtil** → "Debloat" / remove unused Store apps if desired.
5. Don't manually delete `WinSxS`, `ProgramData`, or `AppData` contents unless you know exactly what they are.

### Workflow E: Move files between devices

- **PC → phone / phone → PC (same Wi-Fi):** open LocalSend on both → Send → pick device → Accept.
- **Big copy or failing drive:** TeraCopy (Verify on for important data; Skip on read errors).
- **Compare two folders (e.g. backup vs original):** WinMerge → folder compare → copy only the differences.
- **Bundle/split/encrypt:** PeaZip → Add to 7z with AES-256, or Split for large files.

### Workflow F: "My PC is slow" triage

1. **Process Explorer** (admin): sort by CPU, then Private Bytes, then Disk. Look for the actual hog.
2. **Autoruns** (admin): Hide Microsoft entries → disable suspicious/unneeded startup items and scheduled tasks.
3. **WizTree**: check for a full system drive (>90% full slows Windows).
4. **HWiNFO64**: check for thermal throttling during load.
5. **CrystalDiskMark + CrystalDiskInfo**: check drive health (a dying HDD/SSD makes everything slow).
6. **MemTest64**: if there are random freezes/crashes, rule out bad RAM.
7. **BCUninstaller**: remove the junk that reinstalled itself.
8. **MemReduct**: last resort only.

### Workflow G: Customize Explorer & context menu

1. **WindHawk** → install mods for taskbar/Explorer tweaks.
2. **NileSoft Shell** → edit `shell.nss` for right-click entries; restart Explorer to reload.
3. **Vivaldi** → set as default browser if desired; import bookmarks/passwords.
4. Create a restore point before/after so you can roll back if Explorer misbehaves.

---

## 5. Testing checklist

- [ ] Every tool launches (double-click each EXE once)
- [ ] HWiNFO64 shows plausible CPU/GPU temps
- [ ] CrystalDiskMark completes on `C:` without errors
- [ ] MemTest64 runs with 0 errors for at least a few minutes
- [ ] Ventoy USB boots on at least one machine (or test in a VM)
- [ ] Everything finds a known file instantly
- [ ] WizTree scan finishes in seconds
- [ ] Restore point created before running any tweak/cleanup tool

## 6. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| SmartScreen blocks a downloaded tool | Unsigned/rare executable | Click **More info → Run anyway** only if you trust the source; verify the hash/source |
| Tool won't start — "requires .NET" / missing DLL | Missing runtime or extracted zip incorrectly | Install the .NET Desktop Runtime / VC++ Redistributable; extract the whole zip, don't run from inside it |
| HWiNFO shows no fan/voltage sensors | Needs admin / driver not loaded | Run as admin; accept the driver prompt; update HWiNFO |
| CrystalDiskMark fails or drive disappears | Drive full, USB drive, or failing disk | Free space; don't benchmark USB sticks; check CrystalDiskInfo health |
| MemTest64 errors | Unstable RAM/XMP/EXPO | Disable XMP/EXPO and retest; test sticks one at a time; run MemTest86 from USB |
| DDU leaves low resolution / no GPU | Normal after driver removal | Install the downloaded GPU driver; reboot |
| Ventoy USB not in boot menu | Secure Boot, CSM/legacy mode, or wrong device | Enable Secure Boot support / enroll MOK; try GPT vs MBR; check boot menu key |
| Ventoy says "not a valid ISO" | ISO is corrupt or unsupported format | Re-download ISO; verify checksum; try Rufus |
| Autoruns: PC won't boot after disabling something | Disabled a critical service/driver | Boot into Safe Mode → run Autoruns → re-check the entry |
| WinUtil/Win11Debloat broke a feature | A tweak/removal you didn't want | Use restore point, undo option in Win11Debloat, or reinstall the app from Store |
| WindHawk: Explorer keeps crashing | Mod incompatible with Windows build | Disable the mod in WindHawk (safe mode / CLI) or uninstall WindHawk |
| NileSoft Shell: right-click menu blank | Bad `shell.nss` config | Restore the default `shell.nss` or uninstall, then restart Explorer |
| LocalSend can't see the other device | Different network, firewall, or AP isolation | Same Wi-Fi, allow on Private network, disable client isolation on router |
| Everything doesn't show other drives | Not indexed | Tools → Options → Folders → add drive; run Everything Service |
| Winget package not found | ID changed | `winget search <name>` and use the returned ID |

## 7. Updating & maintaining the kit

1. Portable tools: re-download the latest release into the same folder (keep your `C:\Tools` layout).
2. WindHawk / Vivaldi / TeraCopy / MemReduct: update from inside the app.
3. Ventoy: `Ventoy2Disk.exe` → **Update** (keeps ISOs).
4. Windows ISOs on the USB: refresh to the latest build a few times a year.
5. When a tool's link changes, update the table in [HOW-IT-WORKS.md](HOW-IT-WORKS.md) and commit.
6. Run **WinUtil → Create Restore Point** before each big cleanup/tweak session.

# Android Private DNS & Remote Toolkit — Step-by-Step

Two parts, independent of each other. Part 1 = Private DNS Quick Tile. Part 2 = Unified Remote.

## Prerequisites

| Requirement | Notes |
| --- | --- |
| Android phone (Android 9+) | Guide uses a **Samsung Galaxy S23 Ultra** (One UI); paths vary slightly on other phones |
| Windows PC | For ADB + Unified Remote Server |
| USB cable (data cable, not charge-only) | For the one-time ADB grant |
| ADB Platform Tools | [Download zip](https://developer.android.com/tools/releases/platform-tools) |
| Wi-Fi network | For Unified Remote (phone and PC on the same network) |

---

## Part 1 — Install PrivDNSQt and enable Private DNS

### 1.1 Install the app

**Option A — F-Droid (as in Moose's guide):**
1. On your phone's browser go to https://f-droid.org and install the F-Droid app.
2. Open F-Droid → search **PrivDNSQt** → tap the listing → **Install**.
   - (If F-Droid asks to allow installs from unknown sources, allow it for F-Droid.)

**Option B — direct APK:**
- Download the APK from the [GitHub releases](https://github.com/joshuawolfsohn/Private-DNS-Quick-Tile/releases) or F-Droid page and open it to install.
- The copy Moose shared locally (`PrivateDNSQuickTile.apk`, 262 KB) is the same app.

3. Open the app once. It may show *"WRITE_SECURE_SETTING permission not granted"* — that's expected; Part 2 fixes it.

### 1.2 Enable Private DNS (manual, for reference)

1. **Settings → Connections → More connection settings → Private DNS**.
2. Choose **Private DNS provider hostname** and enter one:
   - AdGuard DNS (ad-blocking): `dns.adguard-dns.com`
   - Google: `dns.google`
   - Cloudflare: `1dot1dot1dot1.cloudflare-dns.com`
   - Quad9 (malware blocking): `dns.quad9.net`
3. Tap **Save**.

---

## Part 2 — Grant `WRITE_SECURE_SETTINGS` via ADB (Windows PC)

### 2.1 Prepare the phone

1. **Settings → About phone → Software information → tap Build number 7 times** until "Developer mode has been turned on".
2. Go back → **Settings → Developer options → toggle USB debugging ON**.
3. Plug the phone into the PC with a data USB cable.
4. On the phone, tap **Allow** on the "Allow USB debugging?" prompt (tick "Always allow from this computer").

### 2.2 Install ADB on Windows

1. Download **SDK Platform Tools** for Windows from https://developer.android.com/tools/releases/platform-tools.
2. Extract the zip to `C:\adb` (you should see `adb.exe` inside).
3. Optional — add to PATH: **This PC → Properties → Advanced system settings → Environment Variables → System variables → Path → Edit → New → `C:\adb`**.

### 2.3 Verify the connection and grant the permission

Open **Command Prompt** (Win+R → `cmd`) or PowerShell:

```powershell
cd C:\adb
adb devices
```

You should see your phone listed, e.g.:

```text
List of devices attached
R5CT123456A     device
```

- `unauthorized` → accept the USB debugging prompt on the phone.
- Empty list → try another cable/port, or install the Samsung USB driver.

Now grant the permission:

```powershell
adb shell pm grant com.jpwolfso.privdnsqt android.permission.WRITE_SECURE_SETTINGS
```

No output = success. Force-stop and reopen PrivDNSQt on the phone — the error should be gone.

> Wireless alternative (Android 11+): Developer options → **Wireless debugging** → *Pair device with pairing code* → `adb pair <ip>:<port>` → `adb connect <ip>:<port>` → run the same `pm grant` command.

### 2.4 Add the Quick Settings tile

1. Swipe down from the top twice to open the full Quick Settings shade.
2. Tap the **pencil / edit** icon.
3. Scroll the available tiles and find **Private DNS** (or **DNS**).
4. Drag it into your active tiles → **Done / Save**.
5. Tap the tile to toggle Private DNS. If tapping doesn't prompt for a provider, set the hostname manually (step 1.2).

### 2.5 Test for DNS leaks

1. Connect to Wi-Fi or mobile data.
2. Open https://dnsleaktest.com (or https://dnsleak.com).
3. Click **Standard Test** and wait.
4. The listed DNS servers should belong to your chosen provider (e.g. AdGuard), not your ISP.

### 2.6 Troubleshooting (Part 1)

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| App says "WRITE_SECURE_SETTING permission not granted" | ADB grant not done | Run the `pm grant` command again; reopen the app |
| `adb devices` shows nothing | Charge-only cable, missing driver, USB mode | Use a data cable, install OEM driver, change USB mode to File Transfer |
| `adb devices` shows `unauthorized` | Didn't accept RSA prompt | Unplug/replug and tap Allow |
| `Error: Unknown package` on `pm grant` | App not installed / different package | `adb shell pm list packages | findstr privdns` to check the exact name |
| Tile missing from the edit list | App never opened / tile not registered | Open PrivDNSQt once, then check the edit list again |
| Websites fail on hotel/airport Wi-Fi | Captive portal can't resolve through Private DNS | Toggle the tile off, sign in, toggle back on |
| DNS leak test still shows ISP | Private DNS not applied or VPN/browser DNS override | Check Settings → Private DNS shows the hostname; disable browser "secure DNS" |
| Tile tap does nothing | First tap may open config; or permission missing | Re-check permission; set hostname manually |

---

## Part 3 — Unified Remote (control the PC from your phone)

1. **On the PC:** download and install **Unified Remote Server** from https://www.unifiedremote.com/download (Windows). Start it; allow it through Windows Firewall on **Private** networks.
2. **On the phone:** install **Unified Remote** from Google Play (free) or buy the Full version in the store.
   - ⚠️ The file `Unified Remote Full-v3.24.0_build_324000-Mod signed (1).apk` Moose shared is an **unofficial modded APK** — it is not included in this repo and isn't recommended: unverifiable, possibly pirated. Use the official app.
3. Make sure phone and PC are on the **same Wi-Fi**.
4. Open the app → your PC appears in the server list → tap it (first connection may ask to confirm a pairing code shown on the PC).
5. Use the remotes: **Mouse**, **Keyboard**, **Media**, **Apps**, **Power**, custom shortcuts.
6. Optional: enable **Phone as keyboard** / wake-on-LAN in the app settings.

### Troubleshooting (Part 3)

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| PC not found | Different networks, firewall, server not running | Same Wi-Fi; allow Unified Remote Server in Windows Firewall; start the server |
| Connects then drops | Wi-Fi power saving / AP isolation | Disable client isolation on router; keep phone awake |
| Some remotes locked | Free tier | Use free remotes or buy Pro |
| Modded APK flagged by Play Protect | Unofficial build | Uninstall; install official app |

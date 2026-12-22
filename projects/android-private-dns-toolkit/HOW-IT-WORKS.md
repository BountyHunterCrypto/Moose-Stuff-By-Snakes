# Android Private DNS & Remote Toolkit — How It Works

## Architecture

```text
PART 1 — Private DNS Quick Tile
┌──────────────────────┐        ┌──────────────────────────────┐        ┌──────────────────────┐
│  Quick Settings tile │──tap──▶│ PrivDNSQt (com.jpwolfso.     │──writes▶│ Settings.Secure      │
│  (Private DNS)       │        │ privdnsqt)                   │        │ "private_dns_mode"   │
└──────────────────────┘        │  needs WRITE_SECURE_SETTINGS │        │ "private_dns_specifier"│
                                └──────────────────────────────┘        └──────────┬───────────┘
                                          ▲                                        │
                          one-time ADB grant from PC                                  ▼
                          adb shell pm grant ... WRITE_SECURE_SETTINGS     Android DoT resolver
                                                                           (dns.adguard-dns.com, …)

PART 2 — Unified Remote
┌──────────────────────┐    Wi-Fi / LAN     ┌──────────────────────────────┐
│ Unified Remote app   │◀──────────────────▶│ Unified Remote Server (PC)   │──▶ mouse/keyboard/media/apps
│ (Android)            │                    │ + optional phone-as-keyboard │
└──────────────────────┘                    └──────────────────────────────┘
```

## Part 1 — Private DNS Quick Tile (PrivDNSQt)

### What Private DNS is
Android 9+ has a built-in **Private DNS** setting with three modes:
- **Off** — plain DNS (port 53, unencrypted)
- **Automatic** — opportunistic DoT if the network advertises a resolver
- **Private DNS provider hostname** — always use DNS-over-TLS (TCP 853) to the hostname you enter

### Why the app needs `WRITE_SECURE_SETTINGS`
`private_dns_mode` and `private_dns_specifier` live in Android's `Settings.Secure` table. Normal apps can't write there. `WRITE_SECURE_SETTINGS` is a signature/privileged permission — it can't be requested in the manifest, but it **can be granted over ADB**:

```text
adb shell pm grant com.jpwolfso.privdnsqt android.permission.WRITE_SECURE_SETTINGS
```

Once granted, the permission persists across reboots (until the app is uninstalled or the permission is revoked). Without it, the tile can't change the setting and the app shows "WRITE_SECURE_SETTINGS permission not granted".

### The tile
The app registers a `TileService` — Android shows it in the Quick Settings edit list as **Private DNS**. Tapping it toggles Private DNS on/off (or opens the config prompt the first time).

### ADB
`adb` (Android Debug Bridge) is part of Android SDK Platform Tools. `adb devices` lists connected phones (after the RSA fingerprint prompt is accepted on the phone). `adb shell` runs a command on the device as the `shell` user, which is allowed to grant `WRITE_SECURE_SETTINGS` and other privileged permissions.

### DNS leak test
`dnsleaktest.com` shows which resolvers your device actually queried. With Private DNS set to AdGuard, the results should show AdGuard's servers, not your ISP's.

## Part 2 — Unified Remote

- **PC side:** Unified Remote Server (Windows/macOS/Linux) listens on the local network (default port 9510) and pairs with the app.
- **Phone side:** the Unified Remote app connects over Wi-Fi/Bluetooth and presents remotes: mouse, keyboard, media player controls, file manager, custom shortcuts, and "phone as keyboard".
- **Network requirement:** phone and PC on the same network; Windows Firewall must allow the server on Private networks.
- **The attached `Unified Remote Full ... Mod signed` APK** is an unofficial modded build of the paid "Full" app — unverifiable, possibly pirated, and not included in this repo. Use the Play Store version or the official site.

## Key references

| Thing | Value |
| --- | --- |
| PrivDNSQt package | `com.jpwolfso.privdnsqt` |
| PrivDNSQt source | https://github.com/joshuawolfsohn/Private-DNS-Quick-Tile |
| F-Droid listing | https://f-droid.org/en/packages/com.jpwolfso.privdnsqt/ |
| ADB platform tools | https://developer.android.com/tools/releases/platform-tools |
| Grant command | `adb shell pm grant com.jpwolfso.privdnsqt android.permission.WRITE_SECURE_SETTINGS` |
| Revoke command | `adb shell pm revoke com.jpwolfso.privdnsqt android.permission.WRITE_SECURE_SETTINGS` |
| Unified Remote | https://www.unifiedremote.com/ |
| DNS leak test | https://dnsleaktest.com/ |

## Limitations

- Samsung One UI menus differ from stock Android; paths in the guide are for the Galaxy S23 Ultra (One UI).
- Private DNS can break captive-portal login; toggle it off for the portal.
- Some apps/networks force their own DNS (VPNs, private DNS in browsers) — the leak test tells you what's actually happening.
- Unified Remote free tier has limited remotes; some features need Pro.
- Wireless ADB needs Android 11+ and a paired connection.

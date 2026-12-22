# Android Private DNS & Remote Toolkit

> **Status:** ✅ Working (guides verified against upstream docs; APKs not committed)
> **Category:** Android / privacy / remote control

## What is it?

Two Android power-user setups Moose shared in Discord, documented end-to-end:

| Piece | What it does | Official source |
| --- | --- | --- |
| **Private DNS Quick Tile (PrivDNSQt)** | Adds a Quick Settings tile to toggle/configure Android's Private DNS (DNS-over-TLS), with a one-time ADB permission grant | [F-Droid](https://f-droid.org/en/packages/com.jpwolfso.privdnsqt/) · [GitHub](https://github.com/joshuawolfsohn/Private-DNS-Quick-Tile) |
| **Unified Remote** | Control your PC from your phone (mouse, keyboard, media, apps) — needs the Unified Remote **server** on the PC | [unifiedremote.com](https://www.unifiedremote.com/) |

> **About the attached APKs:** `PrivateDNSQuickTile.apk` and `Unified Remote Full-v3.24.0_build_324000-Mod signed (1).apk` were shared locally but are **not committed to this repo** (binaries don't belong in docs, and the Unified Remote file is an unofficial modded build). Install PrivDNSQt from F-Droid (or the official GitHub release) and Unified Remote from the Play Store / unifiedremote.com.

## Why it exists

- Android's Private DNS setting is buried several menus deep, and switching it off for a captive-portal Wi-Fi is annoying. PrivDNSQt puts a toggle in the Quick Settings shade.
- Unified Remote turns a phone into a wireless mouse/keyboard/media remote for a PC — useful for couch/bed setups and headless-ish machines.

## Who it's for

- Android 9+ users (guide written for a **Samsung Galaxy S23 Ultra**, One UI)
- Windows PC owners who want phone-as-remote

## At a glance

| | |
| --- | --- |
| **Stack** | Android 9+ · F-Droid app · ADB (platform-tools) · Unified Remote (Android + Windows) |
| **Platform** | Android + Windows PC |
| **Cost** | Free (PrivDNSQt, ADB) · Unified Remote free tier, Pro paid |
| **Time to set up** | ~15 minutes |
| **Difficulty** | Intermediate (ADB commands involved) |

## What Private DNS actually does

Android's Private DNS = **DNS-over-TLS (DoT)**: DNS queries are encrypted to your chosen resolver instead of going in plaintext to your ISP/router. Good providers:

| Provider | Hostname |
| --- | --- |
| AdGuard DNS | `dns.adguard-dns.com` (blocks ads/trackers) |
| Google Public DNS | `dns.google` |
| Cloudflare | `1dot1dot1dot1.cloudflare-dns.com` |
| Quad9 | `dns.quad9.net` (blocks known malicious domains) |

Caveat: some public Wi-Fi **captive portals** (hotels, airports) break when a custom Private DNS is set — that's exactly when the quick tile is handy: toggle it off, sign in, toggle it back on.

## 30-second quick start

```powershell
# Phone: enable Developer options + USB debugging, plug in, accept the prompt
cd C:\adb
adb devices
adb shell pm grant com.jpwolfso.privdnsqt android.permission.WRITE_SECURE_SETTINGS
```

Then add the **Private DNS** tile to Quick Settings and set your provider hostname in Settings → Connections → More connection settings → Private DNS. Full steps in [STEP-BY-STEP.md](STEP-BY-STEP.md).

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — ideas (automation, alternate remotes, DNS profiles)
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — how DoT, the tile, `WRITE_SECURE_SETTINGS`, ADB, and Unified Remote work
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — the complete walkthrough for both pieces + troubleshooting

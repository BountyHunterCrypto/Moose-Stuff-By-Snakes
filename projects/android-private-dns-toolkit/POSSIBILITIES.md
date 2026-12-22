# Android Private DNS & Remote Toolkit — Possibilities

## Core use cases

1. **One-tap Private DNS toggle** — turn DoT on/off from the Quick Settings shade (great for captive portals).
2. **Pick a resolver quickly** — switch between AdGuard (ad-blocking), Cloudflare (speed), Quad9 (security), Google.
3. **Phone as PC remote** — Unified Remote for mouse/keyboard/media/app shortcuts over Wi-Fi.
4. **Verify no DNS leaks** — dnsleaktest.com check after setup.

## Feature ideas

### Must-have
- [x] Full ADB permission grant guide (`WRITE_SECURE_SETTINGS`)
- [x] Quick Settings tile setup + provider hostnames
- [x] DNS leak test verification
- [x] Unified Remote setup notes

### Nice-to-have
- [ ] **Wireless ADB instructions** (Android 11+): `adb pair ip:port` + `adb connect ip:port` — no cable needed
- [ ] **Provider comparison table** (latency, blocking, logging policy)
- [ ] **Tasker / automation recipes**: auto-disable Private DNS on specific Wi-Fi SSIDs (captive portals), auto-enable on mobile data
- [ ] **Quick tile for Unified Remote** or alternatives (KDE Connect, Barrier, RustDesk, Moonlight)
- [ ] **ADB one-liner script** (`setup-privdns.ps1`) that checks `adb devices` and grants the permission
- [ ] **Notes for other OEMs** (Pixel, Xiaomi/MIUI, OnePlus) — Developer options paths differ

### Moonshot
- [ ] Home-lab guide: run your own DoT resolver (AdGuard Home / Unbound + `dns.` hostname) and point Private DNS at it
- [ ] Combined "phone toolkit" doc: PrivDNSQt + Unified Remote + LocalSend + ADB debloat apps

## Extensions & integrations

| Integration | What it adds | Effort | Value |
| --- | --- | --- | --- |
| Tasker / MacroDroid | Per-Wi-Fi auto toggling of Private DNS | M | High |
| AdGuard Home (self-hosted) | Your own DoT endpoint | L | Medium |
| KDE Connect / RustDesk / Moonlight | Free/open alternatives to Unified Remote | S | Medium |
| LocalSend (see `handy-windows-toolkit`) | Phone ↔ PC file transfer alongside remote control | S | High |

## Audience & distribution

- **Audience:** Android tinkerers, Samsung users, people who care about DNS privacy, couch-PC users
- **Channels:** r/Android, r/Adguard, r/selfhosted, Discord tech servers
- **Hook:** "Put Android's Private DNS toggle in your Quick Settings shade — and control your PC from the same phone."

## Effort vs. value matrix

| Idea | Effort | Value | Priority |
| --- | --- | --- | --- |
| Wireless ADB section | S | High | 1 |
| Provider comparison table | S | Medium | 2 |
| `setup-privdns.ps1` helper | S | Medium | 3 |
| Tasker recipes | S | Medium | 4 |
| Other-OEM notes | S | Low | 5 |
| Own DoT resolver guide | L | Medium | 6 |

## Risks & constraints

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Captive portals fail to load with custom Private DNS | High on public Wi-Fi | Medium | Use the quick tile to disable DNS before signing in |
| Choosing a DNS provider you don't trust = they see all your queries | Medium | High | Pick a provider with a clear no-log policy; or self-host |
| AdGuard DNS blocks something you need | Medium | Low | Temporarily switch to Automatic / another provider |
| Wrong package name in `pm grant` | Low | Low | Confirm with `adb shell pm list packages | findstr privdns` |
| Modded Unified Remote APK is unofficial/possibly pirated and unverifiable | High | High (malware/legal) | Use the official Play Store app / unifiedremote.com; don't commit or share the modded APK |
| Unified Remote requires PC server + same network | Certain | Low | Install Unified Remote Server on the PC; allow through firewall on Private network |
| ADB USB debugging left on permanently | Medium | Medium | Turn USB debugging off when done; revoke authorizations |
| Wrong ADB driver / cable on Windows | Medium | Low | Install OEM USB driver; use a data cable; try another port |

## Things that could kill it

- Android removing/changing the Private DNS setting or restricting `WRITE_SECURE_SETTINGS` further.
- A provider shutting down its DoT endpoint (switch hostname).

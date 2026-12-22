# Client Brand Analytics

> **Status:** ✅ Working (code complete; compiled/tested only once a JDK is available — see notes)
> **Category:** Minecraft server plugin (Paper) / analytics

## What is it?

A small Paper server plugin that logs **which Minecraft client each player joins with** — vanilla, Fabric, Forge, NeoForge, Lunar Client, Badlion, Feather, etc. — to the server console and optionally to a Discord webhook.

It works **server-side only**: it reads the `minecraft:brand` value that every client already sends to the server when joining (part of the normal vanilla protocol). No mod, resource pack, or hidden code ever touches a player's PC.

## Why it exists

Server owners want to know what clients their players actually use (to decide what to support, or just out of curiosity). That's legitimate analytics — and it can be done cleanly, with zero client-side payloads and full transparency about what's collected. This is the consent-respecting way to do the "client detection" idea.

## Who it's for

- Paper/Spigot server owners and admins
- Plugin developers who want a tiny, readable example of Paper events + `HttpClient` webhook posts

## At a glance

| | |
| --- | --- |
| **Stack** | Java 21 · Paper API · Gradle (Kotlin DSL) |
| **Platform** | Paper server (1.21.x API; likely works on 26.x — adjust `paperApiVersion`) |
| **Cost to run** | Free |
| **Time to set up** | ~10 minutes (build + drop jar + edit config) |
| **Difficulty** | Intermediate |

## What it collects (the complete list)

| Data | Why |
| --- | --- |
| Player name | Who joined |
| Player UUID | Stable account identifier |
| Client brand string | The thing being measured (`vanilla`, `fabric`, `lunarclient`, …) |
| Join time | When the log line / webhook was sent |

Nothing else. No IPs, no device fingerprints, no account correlation, no hidden payloads. Players can spoof their brand, so treat it as a hint, not proof. Tell your players you log this (server rules / privacy notice).

## Commands

| Command | What it does | Permission |
| --- | --- | --- |
| `/clientbrand` | List online players and their cached client brands | `clientbrand.lookup` (op by default) |
| `/clientbrand <player>` | Show the cached brand for one online player | `clientbrand.lookup` |
| `/clientbrand reload` | Reload `config.yml` | `clientbrand.lookup` |

## 30-second quick start

```powershell
cd plugin
gradle build                 # needs JDK 21 + Gradle
copy build\libs\ClientBrandLogger-1.0.0.jar <server>\plugins\
# start server once, then edit plugins/ClientBrandLogger/config.yml to add your webhook URL
```

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — features, integrations, realistic risks
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — plugin architecture, brand timing, webhook flow, config reference
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — install, build, configure, test, troubleshoot

## Open questions / known gaps

- Not compiled in this environment (no JDK/Gradle installed) — run `gradle build` once and report any API mismatch (most likely only `paperApiVersion` needs bumping).
- `paperApiVersion` defaults to `1.21.11-R0.1-SNAPSHOT`; Paper's 2026 line uses `26.x.build.N-alpha` — change it in `plugin/gradle.properties` if you're on a newer server.
- Brand is read by polling `Player#getClientBrandName()` shortly after join (40 ticks, retried up to 5×); a plugin-message listener for `minecraft:brand` would be an alternative.
- Not Folia-scheduled (uses the global Bukkit scheduler).

# Client Brand Analytics — Possibilities

## Core use cases

1. **Know your player base's clients** — vanilla vs Fabric vs Forge vs Lunar/Badlion/Feather, logged per join.
2. **Support decisions** — decide which mod loaders/versions to test against, which client-specific bugs to investigate.
3. **Discord visibility** — a webhook channel that shows joins with client brand in real time.
4. **Moderation context** — a brand string is a hint when investigating cheating reports (not proof; brands are spoofable).

## Feature ideas

### Must-have
- [x] Log brand + name + UUID to console
- [x] Optional Discord webhook forwarding (async, no extra dependencies)
- [x] `/clientbrand` lookup + `reload` command
- [ ] Compile once with JDK 21 and confirm against a live Paper server

### Nice-to-have
- [ ] **Brand summary command** `/clientbrand stats` — counts per brand (today / all time) from an in-memory map or a small `stats.json`
- [ ] **Join/leave history** — keep the last N brand records in a file (JSONL) with timestamps
- [ ] **Webhook embed** instead of plain content (brand as a field, player head as thumbnail)
- [ ] **Brand allow/deny filter** — e.g. only webhook for non-vanilla brands, or alert on unknown brands
- [ ] **Queue + batching** for webhook posts so mass joins don't hit Discord's rate limit (30 req/min per webhook)
- [ ] **Configurable message format** with placeholders (`{player}`, `{uuid}`, `{brand}`)
- [ ] **Ignore list** for bots / specific players

### Moonshot
- [ ] **Optional bStats metrics** (standard, disclosed, opt-out) for plugin usage stats — completely separate from player analytics
- [ ] **Prometheus/HTTP metrics endpoint** for server dashboards
- [ ] **Folia support** via RegionScheduler
- [ ] **Client brand + protocol version** via `minecraft:brand`/`ServerboundClientInformation` packet listeners for richer data

## Extensions & integrations

| Integration | What it adds | Effort | Value |
| --- | --- | --- | --- |
| Discord webhook | Real-time join feed | S | High (done) |
| bStats | Plugin usage metrics, public page | S | Low–Medium |
| Plan / LuckPerms / DiscordSRV | Enrich join messages with ranks, link to Discord | M | Medium |
| JSONL log file | Local history for offline analysis | S | Medium |
| Prometheus exporter | Grafana dashboards | M | Low |

## Monetization / value paths

> Free, small utility. Value is operational insight + a clean example of doing analytics right.

| Path | How it works | Realistic upside | Effort |
| --- | --- | --- | --- |
| Free resource (Modrinth/Hangar/Spigot) | Build rep, link to premium tools later | Rep | S |
| Custom server work | "I'll add client analytics + join feed to your network" | Low | S |

## Audience & distribution

- **Audience:** Paper/Spigot server owners, network admins
- **Channels:** Modrinth, Hangar, SpigotMC (free resources), Discord admin communities, r/admincraft
- **Hook:** "See which clients your players join with — server-side, no client mods, 100% disclosed."

## Effort vs. value matrix

| Idea | Effort | Value | Priority |
| --- | --- | --- | --- |
| Compile + live test | S | High | 1 |
| Brand stats command | S | Medium | 2 |
| Webhook batching/queue | S | Medium | 3 |
| Configurable message format | S | Medium | 4 |
| JSONL history file | S | Medium | 5 |
| Embed webhooks | S | Low | 6 |
| Folia support | M | Low | 7 |

## Risks & constraints

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Players see it as surveillance | Medium | High (reputation) | README/config state exactly what's collected; tell players in rules; no IPs/devices/hidden data |
| Client brand is spoofed | High | Low | Document it as a hint, not proof; don't use as sole moderation evidence |
| Webhook URL leaks (config.yml shared/screenshotted) | Medium | Medium | Treat the URL as a secret; regenerate the webhook in Discord if leaked; don't commit real config |
| Discord webhook rate limit (30/min per webhook) | Medium (large servers) | Low | Async sends + failure warning; add queue/batching before large deployments |
| Brand null on join (plugin message not yet received) | Medium | Low | Polls after 40 ticks and retries up to 5×; falls back to `unknown` |
| Paper API version mismatch | Medium | Low | `paperApiVersion` is one line in `gradle.properties`; check current metadata |
| Privacy law (GDPR/CCPA) if players in those regions | Low–Medium | Medium | Server-side join data (name/UUID/brand) is similar to normal join logs; still disclose it in your privacy notice |

## Things that could kill it

- Using it to secretly fingerprint or track players — that turns a clean analytics tool into spyware and would get it removed from every platform. Keep it server-side and disclosed.

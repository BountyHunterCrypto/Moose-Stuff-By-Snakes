# Client Brand Analytics — How It Works

A single-file Paper plugin: `plugin/src/main/java/io/github/moosestuff/clientbrand/ClientBrandLogger.java`.

## Architecture

```text
                 ┌──────────────────────────────────────────────────────────┐
                 │            Paper server (Java 21)                        │
                 │                                                          │
  player joins ──▶ PlayerJoinEvent ──▶ scheduleBrandCheck(attempt 1)       │
                 │        │                     │  (40 ticks later)         │
                 │        │                     ▼                           │
                 │        │            player.getClientBrandName()          │
                 │        │              │            │                     │
                 │        │          non-null       null ──▶ retry (20t,   │
                 │        │              │                   up to 5×)      │
                 │        │              ▼                                  │
                 │        │          report(player, brand)                 │
                 │        │             ├──▶ lastBrand map (for /clientbrand)│
                 │        │             ├──▶ console log (if enabled)      │
                 │        │             └──▶ Discord webhook (async HTTP)   │
                 └──────────────────────────────────────────────────────────┘
```

No client-side code. No packets are sent to the player. The brand string is already sent by the vanilla client to the server on join (the `minecraft:brand` plugin message); Paper surfaces it via `Player#getClientBrandName()`.

## Components

| Component | Where | Responsibility |
| --- | --- | --- |
| `ClientBrandLogger` (main class) | `ClientBrandLogger.java` | Plugin lifecycle, event listener, webhook sender, command executor + tab completer |
| `lastBrand` map | `ConcurrentHashMap<UUID, String>` | Caches the most recent brand per player for `/clientbrand` |
| `onEnable()` | main class | `saveDefaultConfig()`, load settings, build `HttpClient`, register listener + command |
| `loadSettings()` | main class | Reads config values; disables webhook if enabled but URL blank |
| `onPlayerJoin()` → `scheduleBrandCheck()` | main class | Waits for the brand to arrive, retries, then calls `report()` |
| `report()` | main class | Sanitizes brand, updates cache, logs to console, sends webhook |
| `sendWebhook()` | main class | Builds Discord JSON payload, POSTs asynchronously, logs failures |
| `jsonString()` | main class | Minimal JSON string escaper (no external JSON library needed) |
| `onCommand()` / `onTabComplete()` | main class | `/clientbrand [player|reload]` |
| `plugin.yml` | `src/main/resources` | Plugin metadata, command, permission |
| `config.yml` | `src/main/resources` | Default config (copied to `plugins/ClientBrandLogger/config.yml` on first run) |

## Data flow

1. Player connects → `PlayerJoinEvent` fires.
2. The plugin schedules a task `initial-delay-ticks` (default 40 = 2 s) later.
3. Task reads `player.getClientBrandName()`:
   - Non-blank → `report()`.
   - `null`/blank → reschedule every `retry-delay-ticks` (20) until `max-attempts` (5), then report `unknown`.
4. `report()`:
   - `sanitizeBrand()` strips control characters, trims, caps at 120 chars.
   - Stores in `lastBrand`.
   - If `log-to-console`: `getLogger().info("Name (uuid) joined with client brand: brand")`.
   - If webhook enabled: builds `{"username": "...", "content": "**Name** (`uuid`) joined with client brand: `brand`", "allowed_mentions": {"parse": []}}` and sends via `HttpClient.sendAsync(...)` (10 s timeout, discards response body, warns on HTTP ≥ 300 or exception).
5. `/clientbrand` reads `lastBrand` for online players; `/clientbrand reload` re-reads config.

## Why polling instead of reading in `PlayerJoinEvent`?

The brand arrives in a plugin message that may be processed slightly after the join event. Reading too early can return `null`. A short delayed read with retries is simple and avoids depending on Paper's internal ordering. (A `PlayerRegisterChannelEvent` listener for `minecraft:brand` is a valid alternative.)

## Webhook payload

```json
{
  "username": "Client Brand Logger",
  "content": "**Steve** (`069a79f4-44e9-4726-a5be-fca90e38aaf5`) joined with client brand: `fabric`",
  "allowed_mentions": { "parse": [] }
}
```

`allowed_mentions.parse: []` prevents a player named `@everyone` from pinging the channel.

## Configuration reference

| Key | Default | Meaning |
| --- | --- | --- |
| `log-to-console` | `true` | Log each join's brand to the server console |
| `brand-check.initial-delay-ticks` | `40` | Ticks to wait after join before first read (20 ticks = 1 s) |
| `brand-check.retry-delay-ticks` | `20` | Delay between retries |
| `brand-check.max-attempts` | `5` | Total attempts before reporting `unknown` |
| `webhook.enabled` | `false` | Master switch for Discord webhook |
| `webhook.url` | `""` | Discord webhook URL (secret) |
| `webhook.username` | `Client Brand Logger` | Webhook display name |
| `webhook.max-content-length` | `300` | Truncates content (Discord hard limit is 2000) |

## Build setup

| File | Purpose |
| --- | --- |
| `plugin/build.gradle.kts` | Java plugin; `compileOnly` Paper API from `repo.papermc.io`; Java 21 toolchain; expands `${version}` in `plugin.yml` |
| `plugin/gradle.properties` | `paperApiVersion=1.21.11-R0.1-SNAPSHOT` (change to the current Paper version) |
| `plugin/settings.gradle.kts` | Project name `ClientBrandLogger` |
| `plugin/.gitignore` | Ignores `build/`, `.gradle/`, IDE files |

Dependencies: **Paper API only** (`compileOnly`, provided by the server at runtime). `java.net.http.HttpClient` and Adventure components ship with the JDK / Paper API.

## Design decisions & trade-offs

| Decision | Why | Trade-off |
| --- | --- | --- |
| Server-side only, no client mod | Nothing to install for players, nothing hidden, nothing to get flagged as spyware | Can only see what the client sends to the server (brand string) |
| Poll with retries instead of packet listener | Simple, no NMS/ProtocolLib dependency | Slightly hacky timing; a couple of seconds' delay |
| `java.net.http.HttpClient` | Zero extra dependencies | No built-in retry/queue for rate limits |
| `allowed_mentions.parse: []` | Prevents mention abuse | None |
| Plain string JSON building | Avoids bundling Gson/Jackson | Only used for 3 known fields; `jsonString()` escapes correctly |
| In-memory cache only | No database/files to manage | Brand history lost on restart (see POSSIBILITIES for a JSONL option) |

## Limitations & known issues

- **Not compiled here** — no JDK/Gradle in the environment where this was written. The code uses standard Paper API (`Player#getClientBrandName()`, `PlayerJoinEvent`, `PluginCommand`, Adventure `Component`). If a method signature differs on your Paper version, the fix is usually bumping `paperApiVersion`.
- **Brand is spoofable** — clients can send any string.
- **Not Folia-compatible** — uses the global scheduler.
- **No webhook queue** — very large join bursts may exceed Discord's 30 requests/minute per webhook; failures are logged.
- `api-version: '1.21'` in `plugin.yml` — Paper 26.x servers generally still load 1.21 plugins, but set it to match if needed.

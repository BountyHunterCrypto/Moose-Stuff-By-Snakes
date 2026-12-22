# Client Brand Analytics — Step-by-Step

Build the plugin, drop it on a Paper server, point it at a Discord webhook, and watch joins.

## Prerequisites

| Requirement | Version | Install |
| --- | --- | --- |
| JDK | 21 | `winget install EclipseAdoptium.Temurin.21.JDK` or [adoptium.net](https://adoptium.net/) |
| Gradle | 8.x+ | `winget install Gradle.Gradle` or [gradle.org/install](https://gradle.org/install/) |
| Paper server | 1.21.x (or 26.x with matching `paperApiVersion`) | [papermc.io/downloads](https://papermc.io/downloads) |
| A Discord webhook URL (optional) | — | Discord → channel settings → Integrations → Webhooks → New Webhook → Copy URL |

---

## 1. Build the plugin

> Working directory: `projects/client-brand-analytics/plugin`

```powershell
cd "projects\client-brand-analytics\plugin"
gradle build
```

Output: `build\libs\ClientBrandLogger-1.0.0.jar`

- If Gradle complains about the Paper API version, open `gradle.properties` and set `paperApiVersion` to the current version from https://repo.papermc.io/repository/maven-public/io/papermc/paper/paper-api/maven-metadata.xml (e.g. `1.21.11-R0.1-SNAPSHOT` or a `26.x.build.N-alpha` build).
- Optional: `gradle wrapper` generates `gradlew.bat` so the project builds without a global Gradle install.

## 2. Install on the server

1. Copy `build\libs\ClientBrandLogger-1.0.0.jar` into your server's `plugins\` folder.
2. Start (or restart) the server.
3. Confirm the console shows:
   ```text
   [ClientBrandLogger] Enabled. Server-side only: reads the minecraft:brand value clients send on join.
   ```

## 3. Configure the webhook

> Working directory: `<server>\plugins\ClientBrandLogger\`

1. Open `config.yml`.
2. Set:
   ```yaml
   webhook:
     enabled: true
     url: "https://discord.com/api/webhooks/1234567890/abcdef..."
     username: "Client Brand Logger"
   ```
3. Either restart the server or run `/clientbrand reload` in-game/console.

> **Keep the webhook URL private.** Anyone with it can post to your Discord channel. If it leaks, delete the webhook in Discord and create a new one.

## 4. Test it

1. Join the server with a normal Minecraft client (vanilla / Fabric / Forge / Lunar — whatever you use).
2. Wait ~2 seconds.
3. Check:
   - **Console:** `Steve (069a79f4-...-fca90e38aaf5) joined with client brand: vanilla`
   - **Discord:** a message like `**Steve** (...) joined with client brand: `vanilla``
4. Run `/clientbrand` → list of online players with brands.
5. Run `/clientbrand Steve` → shows Steve's cached brand.
6. Run `/clientbrand reload` after editing config → settings applied without restart.

## 5. Use it

| Command | Result |
| --- | --- |
| `/clientbrand` | All online players + brands |
| `/clientbrand <player>` | One player's brand |
| `/clientbrand reload` | Reload config.yml |
| Tab key | Completes online player names and `reload` |

Permission: `clientbrand.lookup` (default `op`). Give it to a group with LuckPerms: `/lp group moderator permission set clientbrand.lookup true`.

## 6. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `gradle build` fails resolving `paper-api` | Wrong `paperApiVersion` | Set a version that exists in the Paper metadata URL above |
| Build fails: `invalid source release: 21` | Older JDK | Install JDK 21 and check `java -version` |
| Plugin not loading: `Unsupported API version` | `api-version` mismatch on a 26.x server | Change `api-version` in `plugin.yml` to match, rebuild |
| Console shows `joined with client brand: unknown` | Brand hadn't arrived within ~4 seconds, or client didn't send it | Usually self-resolves; increase `max-attempts` / delays if needed |
| Brand shows something weird | Clients can spoof the brand | Treat as a hint; don't rely on it for moderation |
| Webhook enabled but nothing in Discord | URL wrong/expired, or rate limited | Check console for `Webhook returned HTTP 404/401/429`; recreate webhook; reduce joins |
| `webhook.url is empty; webhook disabled` | Enabled without URL | Paste the webhook URL or set `enabled: false` |
| `/clientbrand` says no permission | Not op / no `clientbrand.lookup` | Grant the permission |

## 7. Publishing it (optional)

1. Bump `version` in `plugin/build.gradle.kts`, rebuild.
2. Add a README section listing exactly what it collects (already in the project README).
3. Upload the jar as a release asset on GitHub.
4. Publish as a **free** resource on Modrinth/Hangar/SpigotMC. State clearly: "server-side only; logs player name, UUID, client brand and join time to console and optionally a Discord webhook; no client-side code."

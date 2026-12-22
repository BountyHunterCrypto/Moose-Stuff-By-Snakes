# Wynncraft on Lunar Client — Possibilities

## Core use cases

1. **Play Wynncraft on Lunar Client** with the validated modpack (Wynntils + Spell Caster + performance mods).
2. **Customize the modpack** — unpair it (Modrinth App) to update bundled mods and add QoL mods.
3. **Share a ready-to-import setup** with friends.

## Feature ideas

### Must-have (done)
- [x] Modpack facts, download link, mod list, install steps
- [x] Optional QoL mod list with Modrinth slugs + dependency notes
- [x] "Unpair → update → add mods" workflow explained

### Nice-to-have
- [ ] **Modpack version table** — which Wynncraft modpack version matches which Minecraft version (1.20.2 / 1.21 / 1.21.4 / 1.21.11)
- [ ] **Export our customized modpack** as a `.mrpack` so friends can one-click import
- [ ] **Lunar Client settings recommendations** (allocated RAM, vsync, shader off with Nvidium, etc.)
- [ ] **Other useful Wynncraft mods** list: e.g. Wynntils alternatives, chat/quest mods, resource packs (Wynncraft resource pack is server-pushed)
- [ ] **Wynncraft class/build beginner tips** and how to read the Spell Caster HUD
- [ ] **Screenshot walkthrough** of the Lunar Modpacks tab and Modrinth App Unpair button

### Moonshot
- [ ] Automated `packwiz`/`mrpack` builder that pulls the latest compatible versions of the modpack + chosen QoL mods
- [ ] Config pack (keybinds, Wynntils settings) shared alongside

## Extensions & integrations

| Integration | What it adds | Effort | Value |
| --- | --- | --- | --- |
| Modrinth App | Easy install + Unpair + add mods with dependency prompts | S | High (documented) |
| Lunar Client Modpacks tab | One-click official install | S | High (documented) |
| Prism / MultiMC | Alternative launcher with full control | S | Medium |
| `mrpack` export | Share exact customized setup | S | Medium |
| Wynncraft wiki / Discord | Mod rules, build guides | — | Reference |

## Audience & distribution

- **Audience:** Wynncraft players, Lunar Client users, people returning to Wynncraft
- **Channels:** r/Wynncraft, Wynncraft Discord, Lunar Client community, friends
- **Hook:** "Wynncraft on Lunar Client — the modpack, the optional QoL mods, and the Unpair trick to customize it."

## Effort vs. value matrix

| Idea | Effort | Value | Priority |
| --- | --- | --- | --- |
| Version compatibility table | S | Medium | 1 |
| Screenshot walkthrough | S | Medium | 2 |
| Export `.mrpack` of customized setup | S | Medium | 3 |
| Lunar settings recommendations | S | Medium | 4 |
| Extra mods list | S | Low | 5 |
| Beginner class tips | M | Low | 6 |

## Risks & constraints

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Adding mods that Wynncraft considers disallowed | Low | High (ban) | Check Wynncraft's allowed-mods policy; stick to known QoL mods (Wynntils, VOW, Wynnventory, Immersive UI…) |
| Mod version mismatch after a Wynncraft/Minecraft update | Medium | Medium | Update Wynntils + Spell Caster (Moose's step); let the mod manager resolve dependencies |
| Unpairing stops automatic modpack updates | Certain | Low | Manually update mods; re-install the modpack to get updates back |
| Nvidium conflicts with shaders / non-NVIDIA GPUs | Medium | Low | Remove Nvidium if using shaders or AMD/Intel |
| Lunar Client modpack support changes | Low | Medium | Use Modrinth App / Prism fallback (documented) |
| Downloading mods from look-alike sites | Low | High (malware) | Only use Modrinth (and Lunar's built-in browser); check slugs in this guide |
| Low FPS / stutter | Medium | Low | Allocate more RAM, check render distance, Bobby/Nvidium settings |

## Things that could kill it

- Wynncraft changing its mod policy or breaking mod APIs on a major update.
- Lunar Client dropping modpack support (fallback: Modrinth App or Prism with Fabric).

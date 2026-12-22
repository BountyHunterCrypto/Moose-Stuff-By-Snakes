# AI Crawler Botlist — Possibilities

## Core use cases

1. **Opt out of AI training crawlers** — drop `robots.txt` at your domain root.
2. **Selective blocking** — keep search engines (Googlebot, Bingbot) while blocking AI-only tokens (GPTBot, Google-Extended, ClaudeBot, CCBot…).
3. **Reference** — know which user-agent belongs to whom when reading server logs.

## Feature ideas

### Must-have
- [x] Ready-to-use `robots.txt` with all 16 user-agents from Moose's list
- [x] Per-bot documentation (operator, purpose, side effects)

### Nice-to-have
- [ ] **Extended list**: `Amazonbot`, `Applebot-Extended`, `Meta-ExternalAgent`, `PerplexityBot`, `Perplexity-User`, `DuckAssistBot`, `MistralAI-User`, `cohere-training-data-crawler`, `Claude-User`, `PanguBot`, `Timpibot`, `Webzio-Extended`, `YouBot`, `AI2Bot`
- [ ] **Generator script** (`make-robots.ps1`) that builds a `robots.txt` from a config of allowed/blocked bots
- [ ] **Allow search, block AI** preset (exclude YandexBot/YandexMobileBot from the block list)
- [ ] **Server-log scanner** that counts hits from these UAs in IIS/Apache/Nginx logs
- [ ] **Cloudflare / Nginx / Apache snippets** for real enforcement

### Moonshot
- [ ] Small dashboard that reads access logs and charts AI-bot traffic over time
- [ ] `robots.txt` + `llms.txt` side-by-side policy template ("allowed for search, not for training")

## Extensions & integrations

| Integration | What it adds | Effort | Value |
| --- | --- | --- | --- |
| Cloudflare "Block AI bots" / WAF custom rules | Actual enforcement (bots that ignore robots.txt get blocked) | S | High |
| Nginx `map $http_user_agent` | UA blocking at the web server | S | Medium |
| GitHub Pages | Just commit `robots.txt` to the site repo root | S | High |
| Log analysis (GoAccess, AWStats) | See which bots actually visit | S | Medium |

## Audience & distribution

- **Audience:** personal-site owners, indie devs, docs maintainers
- **Channels:** GitHub topics (`robots-txt`, `ai-crawlers`), r/webdev, r/selfhosted, Hacker News-adjacent posts
- **Hook:** "One file, 16 AI crawlers blocked — with a note on which ones also affect search."

## Effort vs. value matrix

| Idea | Effort | Value | Priority |
| --- | --- | --- | --- |
| Extended bot list | S | Medium | 1 |
| "Allow search, block AI" preset | S | High | 2 |
| Cloudflare/WAF enforcement snippet | S | High | 3 |
| Generator script | S | Low | 4 |
| Log scanner | M | Medium | 5 |

## Risks & constraints

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Blocking `YandexBot` / `YandexMobileBot` drops site from Yandex Search | High if those markets matter | Medium | Remove those blocks if you want Yandex traffic |
| Blocking `CCBot` also removes you from Common Crawl (used by many tools) | Certain | Low–Medium | Accept or allow CCBot |
| Blocking `Google-Extended` is misunderstood as blocking Google Search | Medium | Low | Comment in the file explains it; `Googlebot` is untouched |
| Bots ignore robots.txt (e.g. Bytespider reported to) | Medium | Medium | Enforce with Cloudflare/WAF/server rules |
| User-agent strings are trivially spoofed | Medium | Low | Enforcement is best-effort; don't rely on it for security |
| `robots.txt` syntax errors make rules ignored | Low | Medium | Validate; keep one `User-agent` + one `Disallow: /` per bot; blank line between groups |
| Sites behind a CDN may not see/serve origin `robots.txt` | Low | Low | Put the file in the static site or CDN config |

## Things that could kill it

- Search engines changing how they honor AI-specific tokens (already evolving; e.g. Google-Extended).
- A site depending on AI-assistant referrals from `ChatGPT-User`/`PerplexityBot` — blocking those stops that traffic.

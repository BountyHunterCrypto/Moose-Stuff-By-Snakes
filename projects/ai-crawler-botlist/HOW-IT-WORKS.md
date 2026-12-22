# AI Crawler Botlist — How It Works

## Architecture

```text
https://yourdomain.com/robots.txt
        │
        ▼
┌──────────────────────────────────────────────┐
│ Crawler fetches /robots.txt before crawling  │
│   → finds "User-agent: GPTBot" + "Disallow: /"│
│   → well-behaved crawler skips the whole site │
└──────────────────────────────────────────────┘
        │
        ├── compliant bot  → stops crawling
        └── non-compliant  → crawls anyway (needs WAF/server rule)
```

## How `robots.txt` rules are matched

- A group starts with one or more `User-agent:` lines followed by rules (`Disallow:` / `Allow:`).
- `Disallow: /` means "do not crawl anything on this site".
- Blank lines separate groups; `#` starts a comment.
- A crawler picks the most specific matching group for its user-agent token (case-insensitive substring match).
- `robots.txt` is advisory only — it is not access control. Real blocking needs a CDN/WAF or web-server rule.

## File layout

| File | Purpose |
| --- | --- |
| `robots.txt` | The deployable block list: 16 `User-agent` + `Disallow: /` groups |
| `README.md` | Overview + bot table |
| `POSSIBILITIES.md` | Extensions, enforcement, risks |
| `HOW-IT-WORKS.md` | This file |
| `STEP-BY-STEP.md` | Deploy + verify + enforce |

## Bot notes (beyond the README table)

- **`Google-Extended`** is not a separate crawler; it is a token Google uses to let site owners opt out of Gemini/Vertex AI training and grounding. Blocking it has **no effect on Googlebot or Search**.
- **`ChatGPT-User`** is the live-browsing agent (when a user asks ChatGPT to open a page), not the training crawler — that's `GPTBot`. Blocking it stops ChatGPT from reading your site for user requests.
- **`anthropic-ai`** is Anthropic's older token; **`ClaudeBot`** is the current training crawler. Listing both covers older and newer behavior.
- **`CCBot`** feeds Common Crawl, a public web archive that many AI teams use as training data. Blocking it means you're out of Common Crawl entirely.
- **`Bytespider`** (ByteDance) has been widely reported to ignore `robots.txt` — pair with a WAF rule if it matters.
- **`YandexBot` / `YandexMobileBot` / `YandexCalendar`** are search/utility crawlers, not primarily AI. Blocking `YandexBot` and `YandexMobileBot` removes the site from Yandex Search.
- **`Omgilibot` / `Omgili`** are Webz.io's crawlers; **`Diffbot`**, **`ImagesiftBot`**, **`cohere-ai`**, **`FacebookBot`** are dataset/training crawlers for their respective companies.

## Design decisions & trade-offs

| Decision | Why | Trade-off |
| --- | --- | --- |
| One `User-agent` + `Disallow: /` per bot, separated by blank lines | Universally parsed correctly, easy to delete a block | Verbose file |
| Keep Yandex bots in the default file | They were in Moose's original list | Blocks Yandex Search traffic — remove those blocks if unwanted |
| No `Allow:` rules | Blocking everything is the point | Can't selectively allow parts of the site |
| Comments explain side effects | Prevents accidental self-deindexing | File is longer |

## Limitations

- Cannot stop bots that ignore `robots.txt` or spoof user-agents.
- Does not block humans or browser-based scrapers.
- `robots.txt` must be served at the domain root with `text/plain` and HTTP 200.
- Subdomains need their own `robots.txt` (e.g. `docs.example.com/robots.txt`).
- `robots.txt` has no standard way to block by IP or ASN — use firewall rules for that.

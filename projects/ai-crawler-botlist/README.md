# AI Crawler Botlist (`robots.txt`)

> **Status:** ✅ Working — ready-to-use `robots.txt` included
> **Category:** Web / privacy / SEO utility

## What is it?

Moose's list of 16 AI and crawler user-agents, turned into a ready-to-paste `robots.txt` that tells those bots not to crawl a site. Every entry is documented: who runs the bot, what it's for, and what blocking it actually does.

## Why it exists

Site owners who don't want their content scraped for AI training or AI answers can opt out with `robots.txt`. This project keeps the list in one place, explains the side effects (some entries affect search engines, some don't), and gives the exact file to deploy.

## Who it's for

- Anyone with a personal site, blog, docs site, or GitHub Pages project
- People who want to opt out of AI crawlers without accidentally de-indexing themselves from Google

## At a glance

| | |
| --- | --- |
| **Stack** | Plain text (`robots.txt`) |
| **Platform** | Any website / static host |
| **Cost** | Free |
| **Time to set up** | 2 minutes |
| **Difficulty** | Beginner |

## The list

| User-agent | Operator | What it is | Blocking side effect |
| --- | --- | --- | --- |
| `CCBot` | Common Crawl | Open web crawl dataset used to train many LLMs | Removed from Common Crawl (used by many models) |
| `ChatGPT-User` | OpenAI | ChatGPT browsing a page because a user asked it to | ChatGPT can't fetch your pages on user request |
| `GPTBot` | OpenAI | OpenAI model training crawler | Opts out of OpenAI training |
| `Google-Extended` | Google | Controls Gemini / Vertex AI training & grounding | **No effect on Google Search** |
| `anthropic-ai` | Anthropic | Legacy Anthropic crawler token | Opts out of Anthropic training |
| `ClaudeBot` | Anthropic | Current Anthropic training crawler | Opts out of Anthropic training |
| `Omgilibot` | Webz.io | Data crawler for AI/analytics | Removed from Webz.io datasets |
| `Omgili` | Webz.io | Older Webz.io crawler token | Same as above |
| `FacebookBot` | Meta | Meta language-model training crawler | Opts out of Meta training |
| `Diffbot` | Diffbot | Web data extraction for AI/analytics | Diffbot can't crawl you |
| `Bytespider` | ByteDance | TikTok/Toutiao AI training crawler | Opts out (note: reportedly ignores robots.txt sometimes) |
| `ImagesiftBot` | Imagesift | Builds image datasets for AI training | Your images excluded from that dataset |
| `cohere-ai` | Cohere | Cohere training crawler | Opts out of Cohere training |
| `YandexCalendar` | Yandex | Calendar-related crawler | Minor |
| `YandexMobileBot` | Yandex | Yandex mobile search crawler | Removed from Yandex mobile search |
| `YandexBot` | Yandex | Yandex search crawler | **Removed from Yandex Search** |

> `robots.txt` is a voluntary convention. Bots that ignore it (or don't publish an identity) are unaffected — use a CDN/WAF rule for enforcement. See [POSSIBILITIES.md](POSSIBILITIES.md).

## 30-second quick start

1. Copy [`robots.txt`](robots.txt) to the root of your website (`https://yourdomain.com/robots.txt`).
2. If you already have a `robots.txt`, merge the `User-agent:` / `Disallow: /` blocks into it.
3. Visit `https://yourdomain.com/robots.txt` to confirm it loads.

## Documentation

- [POSSIBILITIES.md](POSSIBILITIES.md) — more bots to add, enforcement options, monitoring
- [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — how `robots.txt` matching works and details on every entry
- [STEP-BY-STEP.md](STEP-BY-STEP.md) — deploy, verify, enforce, troubleshoot

# AI Crawler Botlist — Step-by-Step

## Prerequisites

| Requirement | Notes |
| --- | --- |
| A website you control | Static host (GitHub Pages, Netlify, Cloudflare Pages), VPS, or shared host |
| Ability to write files at the site root | `robots.txt` must live at `https://yourdomain.com/robots.txt` |
| (Optional) Cloudflare account | For real enforcement beyond `robots.txt` |

---

## 1. Deploy `robots.txt`

### Static site (GitHub Pages / Netlify / Cloudflare Pages)
1. Copy [`robots.txt`](robots.txt) into the publish root of your site (the folder served as `/`).
2. Commit and push/deploy.
3. Open `https://yourdomain.com/robots.txt` — you should see the file contents.

### Site with an existing `robots.txt`
1. Open your existing file.
2. Paste the `User-agent:` / `Disallow: /` blocks from this project below your existing rules (keep your `Sitemap:` line).
3. Save and deploy.

### Subdomains
Repeat for every subdomain you want covered (`docs.example.com/robots.txt`, etc.).

## 2. Verify

1. Fetch the URL in a browser or:
   ```powershell
   (Invoke-WebRequest -UseBasicParsing "https://yourdomain.com/robots.txt").Content
   ```
2. Confirm it returns HTTP 200 and `content-type: text/plain`.
3. Optional: Google Search Console → **Settings → robots.txt report** shows the fetched file and any parse warnings.
4. Check that `Googlebot` is **not** listed anywhere (so Google Search still works).

## 3. Decide on the Yandex blocks

The file blocks `YandexBot`, `YandexMobileBot`, and `YandexCalendar` because they were in the original list. If you want Yandex Search traffic, delete those three blocks.

## 4. Enforce it (optional, recommended)

`robots.txt` only stops bots that choose to obey. To actually block them:

### Cloudflare
1. Dashboard → your site → **Security → Bots → Block AI bots** (toggle on).
2. Or **Security → WAF → Custom rules** → expression:
   ```text
   (http.user_agent contains "GPTBot") or (http.user_agent contains "ClaudeBot") or (http.user_agent contains "CCBot") or (http.user_agent contains "Bytespider") or (http.user_agent contains "ImagesiftBot") or (http.user_agent contains "Omgilibot") or (http.user_agent contains "Diffbot") or (http.user_agent contains "cohere-ai") or (http.user_agent contains "FacebookBot")
   ```
   Action: **Block**.

### Nginx
```nginx
map $http_user_agent $ai_bot {
    default 0;
    ~*(GPTBot|ChatGPT-User|ClaudeBot|anthropic-ai|CCBot|Bytespider|ImagesiftBot|Omgilibot|Omgili|Diffbot|cohere-ai|FacebookBot) 1;
}
server {
    if ($ai_bot) { return 403; }
}
```

### Apache (.htaccess)
```apache
RewriteEngine On
RewriteCond %{HTTP_USER_AGENT} (GPTBot|ChatGPT-User|ClaudeBot|anthropic-ai|CCBot|Bytespider|ImagesiftBot|Omgilibot|Omgili|Diffbot|cohere-ai|FacebookBot) [NC]
RewriteRule .* - [F,L]
```

## 5. Check whether bots actually obey

1. Wait a few days.
2. Search your server/CDN access logs for the user-agent strings:
   ```powershell
   Select-String -Path "C:\logs\access.log" -Pattern "GPTBot|ClaudeBot|CCBot|Bytespider|ImagesiftBot|Omgilibot|Diffbot|cohere-ai|FacebookBot|ChatGPT-User"
   ```
3. Hits after the `robots.txt` deploy = the bot ignored it (or cached the old file). Enforce with step 4.

## 6. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `/robots.txt` returns 404 | File not in the publish root / wrong folder | Put it where `index.html` is; redeploy |
| Site disappeared from Google | `Googlebot` or `*` blocked by mistake | Remove those rules; request re-index in Search Console |
| Site disappeared from Yandex | Yandex blocks kept | Delete the `YandexBot` / `YandexMobileBot` blocks |
| Robots file shows old content | CDN cache | Purge CDN cache |
| Bot still crawling | Ignores robots.txt or cached old file | Use WAF/server rules from step 4 |
| Parse warning in Search Console | Missing blank line between groups or stray characters | Keep one blank line between blocks; re-copy the file |
| Rules ignored on subdomain | `robots.txt` is per-origin | Add the file to each subdomain |

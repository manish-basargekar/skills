---
name: launch-check
description: Check a website before or right after it goes live, and fix what would embarrass you first. Covers how the link looks when shared (Open Graph card, image size under 290 KB, favicon), titles and descriptions, robots, sitemap and 404s, leftovers that make a site look unfinished (lorem ipsum, placeholder emails, dead links, framework-default titles and icons), mobile layout, and things that must never be public (.env, .git, source maps, secret keys in the JavaScript). Includes a crawler script that needs nothing installed. Use when the user says "check my site", "is this ready to launch", "pre-launch check", "before I deploy", "launch checklist", "SEO check", "why does my link preview look wrong", "OG image", or has just deployed a site.
---

# Launch check

One pass over a site before people see it, ranked by what they would notice first. The goal is not a score; it is a short list of fixes, the embarrassing and the dangerous ones on top.

## 1. How to work

1. **Get a URL.** Production if it is live; otherwise build the project and serve the production build locally (`npm run build && npm run preview`, `wrangler dev`, `python3 -m http.server` in the output folder). Check the build, not the dev server: dev servers inject scripts, skip minification and often serve a different 404.
2. **Run the crawler** (section 2). It reads up to 8 pages and the site-wide files.
3. **Look at it in a browser** (section 3), if you have browser tools. The crawler cannot see layout, console errors or what a button does.
4. **Read the code** (section 4) for what only the repo shows.
5. **Report** (section 5), then offer to fix. Fix nothing without asking, except when the user asked for fixes up front.

Run it again after fixing, and after the deploy: production differs from local (env vars, the site URL, headers, redirects).

## 2. The crawler

```sh
python3 scripts/check_site.py https://example.com
python3 scripts/check_site.py http://localhost:4321 --pages 15
python3 scripts/check_site.py https://example.com --json
```

Standard library only, read-only (GET and HEAD, nothing submitted). Exit code 1 when anything is at error level, so it can gate a deploy script. It checks:

| Group | Checks |
|---|---|
| identity | title missing, framework default ("Vite + React", "Create Next App"…) or over 60 characters; Open Graph and `twitter:card` present; `og:image` absolute, reachable, https, PNG/JPEG (not SVG/WebP/AVIF), at most 290 KB, about 1200×630; favicon present and not a framework default; apple-touch-icon; theme-color |
| seo | description present and at most 155-160 characters; canonical present and on this host; `noindex` left on; JSON-LD parses; robots.txt not blocking everything; sitemap present without localhost URLs; missing pages return a real 404, not 200; titles unique across pages |
| tells | lorem ipsum, "Your Company", example.com emails, 555 numbers, `[Your …]`, TODO; builder badges; stale © year; `href="#"` links; localhost URLs; placeholder image services; default 404 page |
| a11y | `lang`, one `h1`, images without alt or with alt like "image" or a file name |
| mobile | viewport meta |
| perf | images over 500 KB |
| security | https and the http→https redirect; www and bare host both serving; mixed content; `.env`, `.git`, `.DS_Store` readable; public source maps; secret keys in the JavaScript (Stripe, AWS, OpenAI, Anthropic, GitHub, Slack, Resend, private keys, Supabase `service_role`); HSTS, nosniff and frame-ancestors headers |
| interaction | internal links that 404; scripts that 404 |

Anon and publishable keys (Supabase anon, Stripe `pk_`, Firebase web config) are public by design and are not flagged.

## 3. In the browser

If browser tools are available, open the production build and check, in this order:

1. **The share card.** Fetch the `og:image` and look at it. Is it the real card or a framework placeholder? Is the text legible at 600 px wide?
2. **Phone width (390 px).** No sideways scroll (`document.documentElement.scrollWidth > innerWidth`); body text at least 14 px; inputs at least 16 px (iOS zooms otherwise); a primary action in the first screen.
3. **The console.** Any error on load is a finding. More than a few `console.log` lines look unfinished.
4. **Every visible button.** Click the ones outside forms. If nothing navigates, opens, changes or makes a request within a second or two, it is dead. Never submit a real form; note forms instead.
5. **Keyboard.** Tab through the first ten focusable things: is the focus ring visible on each?
6. **Reduced motion.** With `prefers-reduced-motion: reduce` emulated, large animations should stop or soften.
7. **A missing URL** (`/this-does-not-exist`): a designed 404 with a way home.

Optional: link to `https://pagespeed.web.dev/analysis?url=<url>` for Core Web Vitals; don't repeat Lighthouse.

## 4. In the code

- **Secrets.** `git ls-files | grep -E '(^|/)\.env'` (a committed .env is a finding even if the site doesn't serve it). Search the source for the key patterns above, and for server-only env vars used in client code (`NEXT_PUBLIC_`, `VITE_`, `PUBLIC_` prefixes expose the value to browsers).
- **Site URL.** The production URL is set for the build (`site` in Astro, `metadataBase` in Next.js, `VITE_SITE_URL` or similar); otherwise canonical, OG and sitemap URLs fall back to localhost or relative paths.
- **Defaults left in.** Framework README text, `public/vite.svg` or `favicon.ico` still the default, a manifest named "Vite App" or "React App", the template's OG image.
- **Leftovers.** `TODO`, `FIXME`, `console.log`, commented-out sections in rendered components, test routes (`/test`, `/demo`, `/admin` without auth).
- **Analytics and consent.** If analytics run, does the site need a consent banner where its users are?

## 5. The report

Group by what people notice, worst first:

1. **Dangerous**: anything in security at error level. Always first, whatever else is wrong. Say plainly when a key must be rotated: deleting it from the code doesn't un-leak it.
2. **Seen by everyone, right away**: broken share card, default title or favicon, placeholder text, dead buttons, sideways scroll on phones.
3. **Seen by some**: missing alt text, stale year, slow images, missing descriptions.
4. **Seen only by tools**: canonical, sitemap, headers, JSON-LD.

For each finding: what is wrong (with the actual value: the title, the size, the URL), what people will see because of it, and the fix as a concrete edit in this project's files: which file, what to change. Fix suggestions name the project's framework conventions (Next.js `metadata`, Astro `<head>` in the layout, a `_headers` file on Cloudflare, `vercel.json` headers).

End with what passed, in one line, so the user knows what was checked.

## 6. Numbers worth knowing

| What | Limit | Why |
|---|---|---|
| Title | about 60 characters | Google truncates by pixel width, roughly 580 px |
| Meta description | about 155 characters | Longer is cut with an ellipsis |
| OG image | 1200×630, PNG or JPEG | 1.91:1 is what Facebook, LinkedIn and X large cards use |
| OG image weight | under 290 KB | WhatsApp skips previews over about 300 KB; X allows 5 MB, Facebook 8 MB |
| OG image width | at least 600 px | Smaller gets the small card on X and Slack |
| apple-touch-icon | 180×180 PNG | iOS home screen; SVG isn't used there |
| Tap targets | at least 24 px, 44 px on touch | WCAG 2.2 target size; Apple HIG |
| Input font size | at least 16 px | iOS Safari zooms into smaller inputs |

## Sources

- Open Graph protocol: https://ogp.me
- X cards: https://developer.x.com/en/docs/x-for-websites/cards/overview/abouts-cards
- Google, title links and snippets: https://developers.google.com/search/docs/appearance/title-link and https://developers.google.com/search/docs/appearance/snippet
- Google, soft 404s: https://developers.google.com/search/docs/crawling-indexing/http-network-errors#soft-404-errors
- MDN, security headers: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security
- WCAG 2.2 target size: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html

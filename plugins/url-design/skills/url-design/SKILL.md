---
name: url-design
description: Design, review and fix URLs so they are short, readable, hackable, shareable and permanent. Covers slugs, path hierarchy, query parameters, fragments, SPA routing, multilingual paths, trailing slashes, redirects, short links and file names, with a linter for URL lists and sitemaps. Use when planning a site's URL structure or routes, naming a page slug, reviewing a sitemap or route table, adding filters/search/pagination state to URLs, migrating or renaming pages, setting up redirects or vanity links, or when asked "what should this URL be", "review my URLs", "clean up these routes", "is this a good slug".
---

# URL design

A URL is interface. People read it in search results and link previews, type it from a poster, say it over the phone, paste it into chats, and trim it to go up a level. A good URL does three jobs: it says **where you are or where you're going**, it **survives being shared** out of context, and it is a **clear signal to search engines**. The way to do all three is to keep it short, plain and stable.

## 1. How to work

**Designing a new scheme or route table**
1. List the pages and the things a user can see or share (a filtered list, a search, a tab, a step in a form). Each one that is useful on its own needs a URL.
2. Sketch the tree the way users think about the content, not how the org chart or the codebase is split. Keep it shallow.
3. Name each segment with the page's main keyword (from its H1), then shorten.
4. Decide the site-wide policies once: trailing slash or not, `www` or not, language prefix, date format, parameter names. Write them down (section 5).
5. Run the checklist (section 3) on the result.

**Reviewing existing URLs**
1. Gather them: a sitemap, route files (`app/`, `pages/`, `routes.ts`, `urls.py`), or a list.
   Route files aren't URLs yet: turn each into a realistic sample first. Fill `[param]` with a real-looking value, drop route groups `(marketing)`, give a catch-all one example, and use the real host so length checks are right (or `example.com`, and say so).
2. Run the linter for the mechanical problems: `python3 scripts/lint_urls.py sitemap.xml` (also accepts a text file, args or stdin; `--json` for machine output).
3. Compare with the before → after gallery in `references/examples.md`. Then judge what a script can't: is the word right, is the hierarchy honest, will it still make sense in five years.
4. Report as a table: **current → proposed, why, redirect needed (301) yes/no**. Never propose a change to a live URL without its redirect. Before launch there is nothing to redirect: rename freely, and say "no (not live yet)" in that column.

**Changing a live URL**: only if the old one is wrong enough to justify it. Add a 301 from old to new in the same change, update internal links and the sitemap, and keep the redirect forever.

## 2. The rules

### Shape
- **Lowercase only.** Paths are case-sensitive: `/About` and `/about` are two URLs to a search engine. Redirect stray uppercase to lowercase.
- **Hyphens between words.** Not underscores (they disappear under link underlines and read as one token, like `format_date`), not camelCase, not words run together (`/greendress`, `publicationsoffice`).
- **Only `a-z`, `0-9` and `-` in path segments.** No spaces (`%20`), no reserved or special characters (`# ? & = + % /` inside a name), no accented letters (`ü` becomes `%C3%BC`). Transliterate: `/gemuese` or `/vegetables`, not `/gemüse`. (Exception: a site written in a non-Latin script may use native words in slugs, percent-encoded in `href`; see section 4.)
- **No double hyphens, no leading or trailing hyphen**, no punctuation in file names.

### Length
- **Aim for 60-75 characters for the whole URL**, and treat **80 including `https://` and the host** as the ceiling: email clients wrap around there and the link breaks.
- 2,000 characters is the technical limit browsers handle; if you are near it, the state belongs somewhere else.
- Shorter is better only while the meaning survives. `/u`, `/pnt`, `/shc` are too cryptic for anyone but the owner.

### Words
- **One or two keywords are enough.** A URL is a mini description, not the title. Don't keyword-stuff, and don't repeat a word across segments (`/blog/blog-post-about-x`).
- **Slugs don't have to match titles.** Cut what the path already says: `/reviews/shawshank-redemption` not `/reviews/shawshank-redemption-review`. "I finally saw The Shawshank Redemption and here's my review" → `shawshank-redemption-review`.
- **Use the conventional short forms:** `/about`, `/contact`, `/faq`, `/press`, `/careers`, `/pricing`, `/blog`, `/docs`, `/login`. Not `/about-us`, `/contact-us`, `/frequently-asked-questions`, `/press-releases-announcements`.
- **Stop words** (a, an, the, and, of, in, is) can usually go, but read the slug afterwards: `/i-ate-my-family` needs its "with" back. Remove them all, then restore one or two if the meaning breaks.
- **Verb stems for actions:** `/make-thing` not `/making-thing`; `/deliver-features` not `/delivering-new-features`.
- **Nouns for resources** in apps and APIs: `/users/123`, not `/get-user/123`.
- **Words the page supports.** Use the term from the H1 and use it the same way in headings, links, nav and URLs. Don't put "eligibility" in the URL of a page with no eligibility information.
- **Only abbreviations your audience already uses** (`/faq`, `/api`), applied consistently. If both forms will be typed, redirect the other one (`/rego` → `/registration`).
- **Spell-check every segment.** A typo in a URL is permanent.
- **No words that rot:** `current`, `new`, `latest`, `2024-guide` on evergreen pages, counts (`/10-tips` becomes wrong when you add an eleventh), team or product code names.

### Hierarchy
- **Each `/` is a promise of a level.** Use as few as the content needs. Many segments often means thin pages spread too thin: `/about/locations/usa/nebraska/lincoln/havelock` → `/locations/havelock`.
- **Every parent must exist (hackable URLs).** If `/houses/building/applications` exists, so must `/houses/building` and `/houses`, and each should help you find its children. People trim URLs to go up. Never leave an empty directory; if one is unavoidable, redirect it to the nearest real page.
- **Reflect how users think, not internal structure.** No department names, CMS folders or server paths users don't care about.
- **Similar things get similar URLs**, predictably: `/reports/1999-q1` implies `/reports/2000-q1`.

### Hide the machinery
- **No technology:** no `.php`, `.asp(x)`, `.jsp`, `.do`, `.cgi`, `index.html`, `home.html`, `/cgi-bin/`. They change when the stack changes. Extensions that describe the *content* are fine for real files (`.pdf`, `.jpg`, `.csv`).
- **No system identifiers** when a word will do: `/licensing` not `/tabid23`, `/articles/about-the-moon` not `/Articles.aspx?articleid=12`, `/products/blue-kettle` not `?product_id=65847135468`. If an ID is needed for uniqueness, put it with a slug: `/products/4821-blue-kettle` or `/products/blue-kettle-4821`, and redirect wrong slugs to the right one.
- **IDs that do show (orders, invoices, shared files) are random, not sequential.** `/orders/55` invites guessing `/orders/56` and tells competitors your volume. A number is fine on a private page where no word would help (`/account/orders/482913`).
- **No session IDs, tokens or temporary state** in URLs. Use cookies.
- **Links that must carry a secret** (magic sign-in links, guest order links, share links) are the exception. Make the token long and random, single-use or expiring, and good for that one thing only. Send `Referrer-Policy: no-referrer` on the page, and on the first visit swap it for a cookie and redirect to the clean URL.
- **No ports, no development leftovers** (`/newstyle/`, `v2.`, `/test/`, `/staging/`) in production.
- **Drop `www`** (or pick it), and make the other form redirect. Always `https`; `http` redirects.

### Dates and languages
- **Date-specific documents carry their date:** `/2025/03/board-minutes`, `/news/2025-03-31-budget`. Use `YYYY`, `YYYY/MM` or `YYYY-MM-DD`, as precise as the content needs. Evergreen pages get no date.
- **Yearly roundups: decide edition or evergreen.** Updated in place each year: no year in the slug (`/blog/best-indoor-plants`), and show "Updated 2026" on the page. A new piece each year, old ones kept: the year in the slug (`/blog/best-indoor-plants-2026`), a new URL every year, never reused.
- **Multilingual sites use a language subfolder**: `/en/`, `/fr/`, `/de/`. Translations should differ *only* in that code (`/en/about-us/who-we-are` ↔ `/fr/about-us/who-we-are`) so switching language is a one-segment edit.
- Multi-regional: country domain (`example.de`) or country folder (`example.com/de/`).

### One page, one URL
- **Pick a trailing-slash policy** (`/news` or `/news/`) and 301 the other. Same for case, `www`, `http` and `index.html`. Each page has exactly one canonical URL.
- **Every URL is unique and specific enough** that two pages can't be confused.
- **Never reuse a URL for different content**, not even for a new edition of the same document. Give the new thing a new URL.

### Query parameters
Parameters are for state that *modifies* a view (filter, sort, search, page), not for *identifying* a resource. If changing a parameter gives a completely different page, make it a path segment.
- **Standard encoding:** `?key=value&key2=value2`. Multiple values for one key use commas: `?color=purple,pink` (not `color=purple&color=pink`, not brackets or colons).
- **Keys are one clear word, lowercase:** `q`, `page`, `sort`, `color`, `size`. Not `parm`, `key`, `x`, `N`, `Ne`. Values are lowercase and hyphenated, and short, because the whole URL still has to fit in 80: `sort=price-low`, `sort=newest`, not `sortBy=priceAsc` or `sort=price-low-to-high`.
- **Omit empty and default values.** `?page=1&filter=` should be the bare URL. After a form submits, redirect to the cleaned URL.
- **Always the same order** for the same keys, so one view has one URL.
- **As few as possible.** Remove anything that doesn't change the content.
- **Canonicalize:** pages whose parameters only re-sort or track should `<link rel="canonical">` to the clean URL. Link internally to clean URLs, not parameterised ones.
- **Control combinations:** additive filters explode into millions of crawlable URLs. Keep crawlers to a few lists that reach every item (robots.txt or `nofollow` on filter combinations, infinite calendars, sort orders).
- **Never put personal data in a URL**, parameters and fragments included: names, emails, phone numbers, account or health IDs, IPs. URLs end up in logs, analytics, referrers and screenshots.
- **Tracking parameters** (`utm_*`, `ref`, `fbclid`) belong only on inbound links, with a canonical to the clean URL.

### Fragments and app state
- **`#` is for jumping within a page.** Make the id from the heading's words (`#manage-your-benefits`). Don't make a fragment the only way to reach content.
- **SPAs route with the History API** (`/potatoes`), never hash routes (`/#/potatoes`): search engines don't treat fragments as separate pages.
- **Every useful view is addressable:** tabs, filters, search results, an opened item, a step you'd send a colleague to. Copying the address bar and opening it later must show the same thing. Back and forward must work.
- **After a POST, redirect to a GET URL** for the result (Post/Redirect/Get). Never show results that only exist as a POST response.

### Multi-step forms
- Link to the form's root (`/apply-for-x/`), never to a step inside it. The root shows the first step or redirects to the first unfinished one.
- Keep steps flat: `/apply/contact`, `/apply/address`, not `/apply/contact/address`.
- Use standard step names: `/introduction`, `/review-and-submit`, `/confirmation`.
- Repeated items count from 1: `/dependent-1-contact`, `/dependent-2-contact`.
- Name steps after the question, not the chapter, so renaming a chapter doesn't break URLs. Never `step1`, `step2`.
- Checkout: `/checkout` → `/checkout/shipping`, `/checkout/payment`, `/checkout/review`, `/checkout/confirmation`. After the order is placed, redirect to the confirmation and read the order from the session, not from the URL. The permanent record lives at `/account/orders/<random-number>`.

### Shops and catalogues
- **Categories go in the path** when they're pages worth linking from the nav and finding in search: `/shop/indoor-plants`. Filters within them (colour, size, price, sort, page) are parameters.
- **Products get their own folder**, not nested under a category: `/products/monstera-deliciosa`. A product in three categories then has one URL, not three, and a product slug can't collide with a category slug.
- **Product slugs are unique.** If two products could share a name, add a short id (`/products/monstera-deliciosa-4821`) and redirect a wrong slug with the right id to the right URL.
- **Filtered and sorted views canonicalize** to the category or `/shop`, and crawlers stay off filter combinations (section 2, Query parameters).
- **No empty folders:** if `/products` has no page of its own, redirect it to `/shop`.

### Permanence
- **"301" in this skill means any permanent redirect.** 308 is the same to search engines and keeps the method; Next.js `permanent: true` sends 308.
- **URLs should never stop working.** Moved: 301. Temporarily elsewhere: 302/307. Removed on purpose: 410 with a helpful page. Redirect whole sections with one rule (`/news-room/*` → `/media-center/newsroom/*`).
- **Once a URL is public, leave it alone** unless it's actively wrong. Design for the next five years: will this URL still make sense if the content evolves, the team is renamed, or the stack changes?

### Short links and domains
- **Give important pages a short alias** for print, ads, slides and talks: `europarl.eu/go/dma2025`, `example.com/sale`. The alias 301s to the canonical URL; it is not a second copy of the page. Keep aliases under one prefix (`/go/`) so they can't collide with real pages.
- **Domains:** short, lowercase, hyphen between words in a multi-word level (`fsa-ssy.gov`, not `fsassy.gov`). No more than three levels (`ssy.fsa.gov`), one subdomain level where you can. Tenant subdomains are named for the customer (`acme.salesforce.com`), never for the server (`na111.salesforce.com`).

### File names (downloads, images, documents)
- Lowercase, hyphenated, correct extension, no spaces.
- Descriptive beats short-and-obscure: `summary-of-farmland-findings.pdf`, not `findings.pdf` or `sumflfind.pdf`.
- Dates as `YYYY-MM-DD`: `board-minutes-2025-03-31.pdf`.

### Writing URLs in text
- In links on the web, show the URL without the protocol: `example.com/faq`.
- In email and plain text, wrap long URLs in `<` `>` so they don't break.

## 3. Checklist

Run this on every new URL or scheme before it ships:

1. Could you write it on paper, and **spell it over the phone**, without explaining it?
2. Could you remember it tomorrow?
3. Is it lowercase, hyphenated, spell-checked, with no spaces, accents or special characters?
4. Is it under ~75 characters (80 with `https://` and the host)?
5. Does it hint at the content, using the page's own main keyword?
6. Does every parent path lead somewhere useful?
7. Will it still make sense if the content changes, the team is renamed or the stack is replaced? Is there any reason it might have to move?
8. Is it the one canonical form (slash, case, `www`, `https` all settled and redirected)?
9. If it has a query string: are the parameters only state, named clearly, in a fixed order, without empties, and does the URL still lead somewhere useful if they're removed?
10. Is there nothing personal or secret in it, fragment included?
11. Would a short alias make it more marketable or memorable?
12. If this replaces an old URL, is the 301 in place?

## 4. Where the sources disagree

| Topic | Disagreement | Use |
|---|---|---|
| Underscores | EU calls them "also valid"; Google, VA, USDA, Queensland, Semrush say hyphens only | Hyphens only |
| Acronyms | EU forbids them (with exceptions); USDA encourages known ones | Only ones the audience already uses (`faq`, `api`), consistently |
| Length | 60-75 (SIDP), 80 incl. host (Queensland), 2,000 (VA: technical max), "short" (others) | Aim 60-75, ceiling 80 |
| Query strings | USDA: avoid; VA, Google: allowed with rules | Allowed for view state only, with section 2's rules |
| Non-ASCII slugs | SIDP: avoid accents; Google: use your audience's language, percent-encoded | Latin-script sites transliterate; non-Latin sites may use native words, always percent-encoded in `href` |
| Translated slugs | EU: keep English slugs, only the language code changes; Google: use the audience's words | Same slug across languages when switching language matters (gov, docs); localised slugs when local search matters (commerce, media) |
| Hash routing | Soriano: `#` fine for SPA routes; Google: don't use fragments for content | History API routes; `#` only for in-page anchors |
| Subdomains | Soriano: "almost always necessary"; FPAC: max 3 domain levels; common SEO advice prefers folders | Folders by default; a subdomain for a genuinely separate product or app (`app.`, `docs.`, `help.`) |
| Stop words | Remove (VA, EU) vs. keep when meaning needs them (Morehead, SIDP) | Remove, read back, restore if meaning breaks |
| Keyword value for SEO | Semrush, Google: helps; EU: no major ranking impact | Write for people; the SEO benefit follows |
| Trailing slash | SIDP: pick one; VA's examples use `/form/` | Either, consistently, with a 301 from the other |

## 5. Write it down

Put the decided policy in the project (README, design system, or `docs/urls.md`) so the next person follows it: separator, case, slash policy, `www`, language prefix, date format, parameter names and order, alias prefix, redirect rules. A short template:

```md
## URLs
- lowercase, hyphens, a-z 0-9 only; max 75 chars
- no trailing slash (301 from /x/ to /x); no www; https only
- language: /en/, /fr/ prefix; slugs identical across languages
- dated content: /news/YYYY/MM/slug
- params: q, page, sort, filter keys = field names; comma for multi-values; fixed order: q, filters, sort, page
- aliases: /go/<word> → 301
- moved pages: 301 forever, listed in redirects.ts
```

## 6. The linter

`scripts/lint_urls.py` checks lists of URLs for the mechanical rules above: case, separators, characters, length, depth, technology extensions, `/home`, numbered form steps, system IDs, words and years that go stale, session and tracking parameters, personal data, empty and generic parameter keys, camelCase values, IDs passed as parameters, repeated keys, hash routing, stop words, repeated words, and, across the whole list, case and slash duplicates, mixed trailing-slash policy and parent paths that aren't in the list. Notes (`·`) are prompts to judge, not faults; `--quiet` hides them. Python 3 standard library only.

```sh
python3 scripts/lint_urls.py https://example.com/About_Us/index.php?sid=9f8e
python3 scripts/lint_urls.py urls.txt            # one URL per line
python3 scripts/lint_urls.py sitemap.xml         # reads <loc> entries
curl -s https://example.com/sitemap.xml | python3 scripts/lint_urls.py -
python3 scripts/lint_urls.py sitemap.xml --json  # machine-readable
python3 scripts/lint_urls.py urls.txt --max-length 80 --quiet   # errors + warnings only
```

It exits 1 if any error is found, so it can run in CI. It can't judge whether a word is the right word or whether the hierarchy matches how people think; that part is yours.

## 7. Framework notes

- **Next.js (app router):** `trailingSlash` defaults to `false`, which already redirects `/about/` to `/about`. Lowercase stray uppercase paths in `proxy.ts` (`middleware.ts` before Next 16). Set canonicals with `alternates: { canonical: '/shop' }` in `generateMetadata`. Redirects in `next.config` with `permanent: true` (308). Read comma lists with `searchParams.get('color')?.split(',')`, and `router.replace` to a cleaned URL when a filter changes.
- **Astro:** `trailingSlash` defaults to `'ignore'`, which serves both forms: set `'never'` or `'always'`. On a static build, `redirects` in the config become meta-refresh pages unless the adapter or host writes real redirects (Vercel, Netlify and Cloudflare adapters do); check with `curl -I`.
- **SPAs (React Router, Vue Router, TanStack Router):** history mode, never hash mode. Keep view state in search params (`useSearchParams`), so the address bar is always shareable.

## Sources

Notes on what each one contributes: `references/sources.md`.

- Smart Interface Design Patterns, UX Guidelines for Better URL Design: https://smart-interface-design-patterns.com/articles/ux-guidelines-for-better-url-design/
- Google Search Central, URL structure best practices: https://developers.google.com/search/docs/crawling-indexing/url-structure
- Queensland Government, URL design guidelines and checklist: https://www.forgov.qld.gov.au/information-and-communication-technology/communication-and-publishing/website-and-digital-publishing/website-standards-guidelines-and-templates/url-design-guidelines
- VA.gov Design System, URL standards: https://design.va.gov/ia/ia-standards/url-standards/
- EU Publications Office, Web guide, URLs: https://op.europa.eu/en/web/webguide/urls
- USDA FPAC Design System, URLs and filenames: https://usda-fsa.github.io/fsa-design-system/guides/content/urls-and-filenames.html
- Semrush, What is a URL?: https://www.semrush.com/blog/what-is-a-url/
- Jason Morehead, Your Website's URLs Can and Should Be Beautiful: https://opus.ing/posts/your-websites-urls-can-should-be-beautiful
- Michael Soriano, The Hidden UX of URLs: https://michaelsoriano.com/the-hidden-ux-mastering-url-design-for-better-user-experience/

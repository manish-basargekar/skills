#!/usr/bin/env python3
"""Pre-launch check for a website: what people see when the link is shared, what search
engines see, leftovers that make it look unfinished, and files or keys that should not be public.

Usage:
  check_site.py https://example.com
  check_site.py http://localhost:4321 --pages 10
  check_site.py https://example.com --json

Standard library only. Read-only: GET and HEAD requests, nothing is submitted.
Exit code 1 when anything at "error" level is found.
"""
import argparse
import base64
import datetime
import json
import re
import ssl
import struct
import sys
import uuid
from html.parser import HTMLParser
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlparse, urldefrag
from urllib.request import Request, build_opener, HTTPRedirectHandler, HTTPSHandler

UA = "Mozilla/5.0 (compatible; launch-check/1.0)"
TIMEOUT = 15
YEAR = datetime.date.today().year

# ---------------------------------------------------------------- http

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None

_ctx = ssl.create_default_context()
_follow = build_opener(HTTPSHandler(context=_ctx))
_nofollow = build_opener(HTTPSHandler(context=_ctx), NoRedirect)


class Resp:
    def __init__(self, url, status, headers, body, final_url, error=None):
        self.url, self.status, self.headers, self.body, self.final_url, self.error = url, status, headers, body, final_url, error

    @property
    def text(self):
        ct = self.headers.get("content-type", "")
        m = re.search(r"charset=([\w-]+)", ct)
        try:
            return self.body.decode(m.group(1) if m else "utf-8", "replace")
        except LookupError:
            return self.body.decode("utf-8", "replace")


_cache = {}

def fetch(url, method="GET", follow=True, limit=6_000_000):
    key = (url, method, follow)
    if key in _cache:
        return _cache[key]
    req = Request(url, method=method, headers={"User-Agent": UA, "Accept": "*/*"})
    opener = _follow if follow else _nofollow
    try:
        with opener.open(req, timeout=TIMEOUT) as r:
            body = r.read(limit) if method == "GET" else b""
            res = Resp(url, r.status, {k.lower(): v for k, v in r.headers.items()}, body, r.geturl())
    except HTTPError as e:
        body = b""
        try:
            body = e.read(200_000)
        except Exception:
            pass
        res = Resp(url, e.code, {k.lower(): v for k, v in (e.headers or {}).items()}, body, url)
    except (URLError, TimeoutError, ConnectionError, ssl.SSLError, OSError) as e:
        res = Resp(url, 0, {}, b"", url, error=str(getattr(e, "reason", e)))
    _cache[key] = res
    return res


# ---------------------------------------------------------------- html

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = None
        self._in_title = False
        self.meta = {}           # name/property -> content (first wins)
        self.links = []          # (rel, href, attrs)
        self.anchors = []        # (href, attrs)
        self.imgs = []           # attrs
        self.scripts = []        # src
        self.h1 = 0
        self.lang = None
        self.text = []
        self._skip = 0
        self.jsonld = []
        self._in_jsonld = False
        self._buf = []
        self.srcs = []           # every src/href for mixed content and localhost
        self._svg = 0            # inside <svg>: its <title> is a tooltip, not the page title
        self._code = 0           # inside <pre>/<code>: example text, not page copy

    def handle_starttag(self, tag, attrs):
        a = {k: (v or "") for k, v in attrs}
        for k in ("src", "href", "content", "srcset", "poster", "action"):
            if a.get(k):
                self.srcs.append(a[k])
        if tag == "html":
            self.lang = a.get("lang")
        elif tag == "svg":
            self._svg += 1
        elif tag in ("pre", "code", "kbd", "samp", "textarea"):
            self._code += 1
        elif tag == "title" and not self._svg and self.title is None:
            self._in_title = True
            self.title = ""
        elif tag == "meta":
            k = (a.get("name") or a.get("property") or a.get("http-equiv") or "").lower()
            if k and k not in self.meta:
                self.meta[k] = a.get("content", "")
            if k == "theme-color":
                self.meta.setdefault("_theme", a.get("content", ""))
        elif tag == "link":
            self.links.append((a.get("rel", "").lower(), a.get("href", ""), a))
        elif tag == "a":
            self.anchors.append((a.get("href"), a))
        elif tag == "img":
            self.imgs.append(a)
        elif tag == "script":
            if a.get("src"):
                self.scripts.append(a["src"])
            if a.get("type", "").lower() == "application/ld+json":
                self._in_jsonld = True
                self._buf = []
            self._skip += 1
        elif tag == "style":
            self._skip += 1
        elif tag == "h1":
            self.h1 += 1

    def handle_endtag(self, tag):
        if tag == "svg":
            self._svg = max(0, self._svg - 1)
        elif tag in ("pre", "code", "kbd", "samp", "textarea"):
            self._code = max(0, self._code - 1)
        elif tag == "title":
            self._in_title = False
        elif tag in ("script", "style"):
            self._skip = max(0, self._skip - 1)
            if tag == "script" and self._in_jsonld:
                self.jsonld.append("".join(self._buf))
                self._in_jsonld = False

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        elif self._in_jsonld:
            self._buf.append(data)
        elif not self._skip and not self._code and not self._svg:
            self.text.append(data)


def parse(html):
    p = Page()
    try:
        p.feed(html)
    except Exception:
        pass
    p.title = (p.title or "").strip() if p.title is not None else None
    p.body_text = re.sub(r"\s+", " ", " ".join(p.text))
    return p


# ---------------------------------------------------------------- images

def image_size(body):
    """(width, height) for PNG, JPEG, GIF, WebP; None if unknown."""
    try:
        if body[:8] == b"\x89PNG\r\n\x1a\n":
            return struct.unpack(">II", body[16:24])
        if body[:6] in (b"GIF87a", b"GIF89a"):
            return struct.unpack("<HH", body[6:10])
        if body[:4] == b"RIFF" and body[8:12] == b"WEBP":
            if body[12:16] == b"VP8X":
                return (int.from_bytes(body[24:27], "little") + 1, int.from_bytes(body[27:30], "little") + 1)
            if body[12:16] == b"VP8 ":
                w, h = struct.unpack("<HH", body[26:30])
                return (w & 0x3FFF, h & 0x3FFF)
        if body[:2] == b"\xff\xd8":
            i = 2
            while i < len(body) - 9:
                if body[i] != 0xFF:
                    i += 1
                    continue
                marker = body[i + 1]
                if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                    h, w = struct.unpack(">HH", body[i + 5:i + 9])
                    return (w, h)
                seg = struct.unpack(">H", body[i + 2:i + 4])[0]
                i += 2 + seg
    except Exception:
        return None
    return None


def kind_of(body, ct):
    if body[:8] == b"\x89PNG\r\n\x1a\n": return "png"
    if body[:2] == b"\xff\xd8": return "jpeg"
    if body[:6] in (b"GIF87a", b"GIF89a"): return "gif"
    if body[:4] == b"RIFF" and body[8:12] == b"WEBP": return "webp"
    if b"<svg" in body[:500]: return "svg"
    if body[4:12] in (b"ftypavif", b"ftypavis"): return "avif"
    return ct.split(";")[0] or "unknown"


# ---------------------------------------------------------------- findings

LEVELS = {"error": 0, "warn": 1, "note": 2}


class Report:
    def __init__(self):
        self.items = []
        self._seen = set()

    def add(self, level, group, check, msg, fix, where=None):
        key = (check, msg)
        if key in self._seen:
            return
        self._seen.add(key)
        self.items.append({"level": level, "group": group, "check": check, "message": msg, "fix": fix, "where": where})


DEFAULT_TITLES = {"vite + react", "vite + react + ts", "vite app", "react app", "create next app", "welcome to nuxt",
                  "astro", "my app", "lovable generated project", "untitled", "document", "home", "index", "svelte app",
                  "sveltekit app", "my v0 project", "bolt", "new project"}
PLACEHOLDERS = [
    (r"lorem ipsum", "Lorem ipsum"),
    (r"\byour company\b", "\"Your Company\""), (r"\bcompany name\b", "\"Company Name\""),
    (r"\bjohn doe\b", "\"John Doe\""), (r"\bjane (doe|smith)\b", "\"Jane Doe/Smith\""),
    (r"\b(jane|john|hello|you)@example\.com\b", "an example.com email"),
    (r"\+1 \(555\)|555-01\d\d", "a 555 phone number"), (r"\b123 main st", "\"123 Main St\""),
    (r"\[your [^\]]{1,30}\]", "a \"[Your …]\" slot"), (r"\binsert (text|image|title|description) here\b", "\"Insert … here\""),
    (r"\bTODO\b", "TODO"), (r"\bFIXME\b", "FIXME"),
]
BADGES = [r"edit with lovable", r"built with bolt", r"made (in|with) framer", r"made in webflow", r"built with v0", r"made with replit"]
SECRET_PATTERNS = [
    (r"sk_live_[0-9A-Za-z]{16,}", "Stripe live secret key", "error"),
    (r"rk_live_[0-9A-Za-z]{16,}", "Stripe live restricted key", "error"),
    (r"sk_test_[0-9A-Za-z]{16,}", "Stripe test secret key", "warn"),
    (r"AKIA[0-9A-Z]{16}", "AWS access key ID", "error"),
    (r"sk-ant-[A-Za-z0-9_\-]{20,}", "Anthropic API key", "error"),
    (r"sk-(proj-)?[A-Za-z0-9_\-]{32,}", "OpenAI-style secret key", "error"),
    (r"gh[pousr]_[A-Za-z0-9]{36,}", "GitHub token", "error"),
    (r"xox[baprs]-[A-Za-z0-9\-]{10,}", "Slack token", "error"),
    (r"-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----", "private key", "error"),
    (r"re_[A-Za-z0-9]{8}_[A-Za-z0-9]{20,}", "Resend API key", "error"),
]
JWT = re.compile(r"eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}")


def b64json(seg):
    try:
        return json.loads(base64.urlsafe_b64decode(seg + "=" * (-len(seg) % 4)))
    except Exception:
        return {}


# ---------------------------------------------------------------- checks

def check_page(url, resp, page, rep, is_home):
    where = urlparse(url).path or "/"
    ttl = page.title
    if ttl is None or not ttl:
        rep.add("error", "identity", "title.missing", "No <title>: tabs and search results show the bare URL.", "Add a <title> naming the page and the site.", where)
    else:
        if ttl.lower() in DEFAULT_TITLES:
            rep.add("error", "identity", "title.default", f"Title is the framework default: \"{ttl}\".", "Replace it with the product name and what the page is.", where)
        if len(ttl) > 60:
            rep.add("warn", "identity", "title.truncates", f"Title is {len(ttl)} characters; Google cuts at about 60: \"{ttl[:57]}…\".", "Shorten it, most important words first.", where)

    desc = page.meta.get("description")
    if not desc:
        rep.add("warn", "seo", "description.missing", "No meta description: search results show whatever text Google picks.", "Add <meta name=\"description\"> of 70-155 characters.", where)
    elif len(desc) > 160:
        rep.add("note", "seo", "description.truncates", f"Description is {len(desc)} characters; Google shows about 155.", "Cut it to 155 characters or fewer.", where)

    if not page.lang:
        rep.add("note", "a11y", "lang.missing", "<html> has no lang attribute.", "Add lang=\"en\" (or the page's language) to <html>.", where)
    if "viewport" not in page.meta:
        rep.add("error", "mobile", "viewport.missing", "No viewport meta: phones render the desktop layout zoomed out.", "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">.", where)
    if page.h1 == 0:
        rep.add("note", "a11y", "h1.missing", "No <h1> on the page.", "Give the page one <h1> that says what it is.", where)
    elif page.h1 > 1:
        rep.add("note", "a11y", "h1.multiple", f"{page.h1} <h1> elements on the page.", "Keep one <h1>; make the others <h2>.", where)

    robots = (page.meta.get("robots", "") + " " + resp.headers.get("x-robots-tag", "")).lower()
    if "noindex" in robots:
        rep.add("error", "seo", "seo.noindex", "Page says noindex: search engines will drop it.", "Remove the noindex meta tag or X-Robots-Tag header (keep it only on pages that should stay out of search).", where)

    canon = [h for r, h, _ in page.links if "canonical" in r.split()]
    if not canon:
        rep.add("note", "seo", "canonical.missing", "No canonical link.", "Add <link rel=\"canonical\" href=\"<absolute URL of this page>\">.", where)
    else:
        c = urlparse(urljoin(url, canon[0]))
        if c.netloc and c.netloc != urlparse(resp.final_url).netloc and not is_local(url):
            rep.add("warn", "seo", "canonical.elsewhere", f"Canonical points to another host: {canon[0]}.", "Point the canonical at this page's own URL.", where)
        if is_local(url) is False and c.hostname in ("localhost", "127.0.0.1"):
            rep.add("error", "seo", "canonical.localhost", f"Canonical points to localhost: {canon[0]}.", "Build with the production site URL set.", where)

    for i, raw in enumerate(page.jsonld):
        try:
            json.loads(raw)
        except Exception:
            rep.add("warn", "seo", "jsonld.invalid", f"JSON-LD block {i + 1} does not parse.", "Fix the JSON (trailing commas and unescaped quotes are the usual cause).", where)

    check_share(url, page, rep, where, deep=is_home)
    check_icons(url, page, rep, where, deep=is_home)
    check_tells(url, page, rep, where)
    check_images(url, page, rep, where)


def check_share(url, page, rep, where, deep):
    m = page.meta
    has_any = any(k in m for k in ("og:title", "og:description", "og:image"))
    if not has_any:
        rep.add("error", "identity", "og.missing", "No Open Graph tags: links shared in Slack, WhatsApp, LinkedIn or X show a bare URL.", "Add og:title, og:description, og:image (1200x630 PNG/JPEG under 290 KB) and og:url.", where)
        return
    for k in ("og:title", "og:description"):
        if not m.get(k):
            rep.add("warn", "identity", f"{k.replace(':', '.')}.missing", f"No {k}.", f"Add <meta property=\"{k}\">.", where)
    if not m.get("twitter:card"):
        rep.add("warn", "identity", "twitter.card.missing", "No twitter:card: X shows a small card at best.", "Add <meta name=\"twitter:card\" content=\"summary_large_image\">.", where)
    img = m.get("og:image")
    if not img:
        rep.add("error", "identity", "og.image.missing", "No og:image: shared links get a text-only card.", "Make a 1200x630 PNG or JPEG under 290 KB and set it as og:image (absolute URL).", where)
        return
    if not re.match(r"https?://", img):
        rep.add("error", "identity", "og.image.relative", f"og:image is not an absolute URL: {img}. Most platforms will not resolve it.", "Use the full https:// URL.", where)
    full = urljoin(url, img)
    if urlparse(url).scheme == "https" and full.startswith("http://"):
        rep.add("error", "identity", "og.image.http", "og:image is http on an https site; some platforms drop it.", "Serve it over https.", where)
    if urlparse(full).hostname in ("localhost", "127.0.0.1", "0.0.0.0") and not is_local(url):
        rep.add("error", "identity", "og.image.localhost", f"og:image points to localhost: {img}.", "Build with the production site URL.", where)
        return
    r = fetch(full)
    if r.status != 200:
        rep.add("error", "identity", "og.image.unreachable", f"og:image returns {r.status or r.error}: {img}.", "Fix the path or upload the image.", where)
        return
    kind = kind_of(r.body, r.headers.get("content-type", ""))
    size_kb = len(r.body) / 1024
    if kind in ("svg", "webp", "avif"):
        rep.add("error", "identity", "og.image.type", f"og:image is {kind.upper()}; several platforms (Facebook, LinkedIn, iMessage, X) will not render it.", "Export it as PNG or JPEG.", where)
    if size_kb > 290:
        lvl = "error" if size_kb > 300 else "warn"
        rep.add(lvl, "identity", "og.image.heavy", f"og:image is {size_kb:.0f} KB; WhatsApp skips previews over about 300 KB.", "Re-export under 290 KB (JPEG at a lower quality, or a flatter PNG).", where)
    dim = image_size(r.body)
    if dim:
        w, h = dim
        ratio = w / h if h else 0
        if w < 600:
            rep.add("warn", "identity", "og.image.small", f"og:image is {w}x{h}; under 600 px wide gets the small card on X and Slack.", "Make it 1200x630.", where)
        elif abs(ratio - 1.91) > 0.15:
            rep.add("warn", "identity", "og.image.ratio", f"og:image is {w}x{h} (ratio {ratio:.2f}); LinkedIn and Facebook crop to 1.91:1.", "Make it 1200x630.", where)
    if not m.get("og:image:alt"):
        rep.add("note", "a11y", "og.image.alt", "No og:image:alt.", "Add <meta property=\"og:image:alt\"> describing the card.", where)


def check_icons(url, page, rep, where, deep):
    rels = [(r, h) for r, h, _ in page.links]
    icons = [h for r, h in rels if "icon" in r.split()]
    if not icons:
        r = fetch(urljoin(url, "/favicon.ico"), "GET")
        if r.status != 200:
            rep.add("error", "identity", "favicon.missing", "No favicon: the tab shows a blank page icon.", "Add <link rel=\"icon\" href=\"/favicon.svg\"> (and a 32px PNG or .ico for older browsers).", where)
    elif deep:
        for h in icons[:3]:
            r = fetch(urljoin(url, h))
            if r.status != 200:
                rep.add("error", "identity", "favicon.broken", f"Favicon {h} returns {r.status or r.error}.", "Fix the path.", where)
            elif r.body and any(sig in r.body[:4000] for sig in (b"vite", b"Vite Logo")):
                rep.add("error", "identity", "favicon.default", f"Favicon {h} is the Vite default.", "Replace it with your own icon.", where)
    if deep and not any("apple-touch-icon" in r for r, _ in rels):
        rep.add("note", "identity", "favicon.apple", "No apple-touch-icon: iPhone home-screen and some link previews use a screenshot.", "Add a 180x180 PNG: <link rel=\"apple-touch-icon\" href=\"/apple-touch-icon.png\">.", where)
    if deep and "theme-color" not in page.meta:
        rep.add("note", "identity", "theme_color.missing", "No theme-color: the mobile browser bar stays default grey.", "Add <meta name=\"theme-color\"> (one per colour scheme with media=\"(prefers-color-scheme: dark)\").", where)


def check_tells(url, page, rep, where):
    text = page.body_text
    low = text.lower()
    for pat, label in PLACEHOLDERS:
        flags = 0 if label in ("TODO", "FIXME") else re.I
        mm = re.search(pat, text, flags)
        if mm:
            s = max(0, mm.start() - 40)
            ctx = text[s:mm.end() + 40].strip()
            rep.add("error" if label != "TODO" else "warn", "tells", "tells.placeholder", f"Placeholder text left in: {label} (\"…{ctx}…\").", "Replace it with the real content or remove it.", where)
    for pat in BADGES:
        if re.search(pat, low):
            rep.add("warn", "tells", "tells.builder_badge", f"Builder badge visible (\"{re.search(pat, low).group(0)}\").", "Remove the badge in the builder's settings (usually a paid-plan toggle).", where)
    for mm in re.finditer(r"(©|&copy;|copyright)\s*(\d{4})(\s*[-–]\s*(\d{4}))?", text, re.I):
        last = int(mm.group(4) or mm.group(2))
        if last < YEAR:
            rep.add("warn", "tells", "tells.copyright_year", f"Copyright says {last}; it is {YEAR}.", "Print the year at build time, or drop it.", where)
            break
    dead = []
    for href, a in page.anchors:
        if href is None or href.strip() in ("", "#") or href.strip().lower().startswith("javascript:"):
            label = re.sub(r"\s+", " ", a.get("aria-label") or a.get("title") or "").strip()
            dead.append(label or "(no label)")
    if dead:
        rep.add("warn", "tells", "tells.placeholder_links", f"{len(dead)} link(s) go nowhere (href=\"#\", empty or javascript:).", "Point them somewhere real, make them <button>s if they run code, or remove them.", where)
    local = sorted({s for s in page.srcs if re.search(r"//(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?", s)})
    if local and not is_local(url):
        rep.add("error", "tells", "tells.localhost_refs", f"{len(local)} URL(s) point to localhost, e.g. {local[0]}.", "Build with the production URL; search the code for localhost.", where)
    if urlparse(url).scheme == "https":
        mixed = sorted({s for s in page.srcs if s.startswith("http://") and not re.search(r"//(localhost|127\.0\.0\.1)", s)})
        mixed = [s for s in mixed if not s.startswith("http://www.w3.org") and not s.startswith("http://schema.org")]
        if mixed:
            rep.add("warn", "security", "sec.mixed_content", f"{len(mixed)} http:// URL(s) on an https page, e.g. {mixed[0]}.", "Switch them to https:// (browsers block mixed scripts and images).", where)


def check_images(url, page, rep, where):
    no_alt = [i.get("src", "")[:60] for i in page.imgs if "alt" not in i and i.get("aria-hidden") != "true" and i.get("role") != "presentation"]
    if no_alt:
        rep.add("warn", "a11y", "a11y.missing_alt", f"{len(no_alt)} image(s) without alt, e.g. {no_alt[0]}.", "Add alt text that says what the image shows, or alt=\"\" if it is decoration.", where)
    generic = [i.get("alt") for i in page.imgs if (i.get("alt") or "").strip().lower() in ("image", "photo", "picture", "img", "hero", "logo image", "screenshot") or re.search(r"\.(png|jpe?g|webp|gif)$", (i.get("alt") or "").lower())]
    if generic:
        rep.add("note", "a11y", "a11y.generic_alt", f"{len(generic)} image(s) with meaningless alt text, e.g. \"{generic[0]}\".", "Describe what the image shows.", where)
    stock = [i.get("src") for i in page.imgs if re.search(r"placehold|placekitten|via\.placeholder|picsum\.photos|source\.unsplash\.com/random|dummyimage", i.get("src", ""))]
    if stock:
        rep.add("error", "tells", "tells.placeholder_image", f"Placeholder image service in use: {stock[0]}.", "Replace it with a real image.", where)
    heavy = []
    for i in page.imgs[:20]:
        src = i.get("src", "")
        if not src or src.startswith("data:"):
            continue
        r = fetch(urljoin(url, src), "HEAD")
        n = int(r.headers.get("content-length", "0") or 0)
        if n > 500 * 1024:
            heavy.append((src, n))
    for src, n in heavy[:3]:
        rep.add("warn", "perf", "perf.image_heavy", f"Image is {n // 1024} KB: {src[:80]}.", "Resize it to the largest size it is shown at and export as WebP or AVIF.", where)


def check_site(base, pages, rep, home_resp, home_page):
    root = f"{urlparse(base).scheme}://{urlparse(base).netloc}"
    local = is_local(base)

    # 404
    probe = fetch(urljoin(root, f"/launch-check-{uuid.uuid4().hex[:8]}"))
    if probe.status == 200:
        same = probe.body[:3000] == home_resp.body[:3000]
        rep.add("warn", "seo", "seo.soft_404", "Missing pages return 200" + (" with the homepage" if same else "") + ": search engines index junk URLs and broken links look like they work.", "Return a real 404 status with a 404 page (most hosts: a 404.html in the output, or a not-found handler).", "/")
    elif probe.status == 404:
        pg = parse(probe.text)
        if pg.title and re.search(r"^(404|not found|404: this page could not be found\.?|page not found)$", pg.title.strip(), re.I) and len(pg.body_text) < 200:
            rep.add("note", "tells", "tells.default_404", "The 404 page is the framework default.", "Make a 404 page with your header and a link home.", "/404")

    # robots and sitemap
    rb = fetch(urljoin(root, "/robots.txt"))
    sitemap_urls = []
    if rb.status != 200:
        rep.add("note", "seo", "seo.robots_missing", "No robots.txt.", "Add one that allows crawling and names the sitemap: \"User-agent: *\\nAllow: /\\nSitemap: <url>/sitemap.xml\".", "/robots.txt")
    else:
        agent_all, blocks = False, False
        for line in rb.text.splitlines():
            line = line.split("#")[0].strip()
            if line.lower().startswith("user-agent:"):
                agent_all = line.split(":", 1)[1].strip() == "*"
            elif agent_all and re.match(r"disallow:\s*/\s*$", line, re.I):
                blocks = True
            elif line.lower().startswith("sitemap:"):
                sitemap_urls.append(line.split(":", 1)[1].strip())
        if blocks and not local:
            rep.add("error", "seo", "seo.robots_blocks_all", "robots.txt blocks every crawler (Disallow: /).", "Remove \"Disallow: /\" from the * group (it is often left over from staging).", "/robots.txt")
    sm = fetch(sitemap_urls[0] if sitemap_urls else urljoin(root, "/sitemap.xml"))
    if sm.status != 200 or b"<urlset" not in sm.body and b"<sitemapindex" not in sm.body:
        rep.add("note", "seo", "seo.sitemap_missing", "No sitemap.xml found.", "Generate one at build time and list it in robots.txt.", "/sitemap.xml")
    else:
        locs = re.findall(rb"<loc>\s*([^<]+?)\s*</loc>", sm.body)
        bad = [l.decode() for l in locs if re.search(rb"//(localhost|127\.0\.0\.1)", l)]
        if bad and not local:
            rep.add("error", "seo", "seo.sitemap_localhost", f"sitemap.xml lists localhost URLs, e.g. {bad[0]}.", "Set the production site URL in the build config.", "/sitemap.xml")

    # titles repeated across pages
    titles = {}
    for u, (_, p) in pages.items():
        if p.title:
            titles.setdefault(p.title, []).append(urlparse(u).path or "/")
    for t, ps in titles.items():
        if len(ps) > 1 and len(pages) > 2:
            rep.add("warn", "seo", "title.same_everywhere", f"{len(ps)} pages share the title \"{t}\": {', '.join(ps[:4])}.", "Give each page its own title.", None)

    # https, redirects, headers
    if not local:
        u = urlparse(base)
        if u.scheme == "https":
            r = fetch(f"http://{u.netloc}/", follow=False)
            loc = r.headers.get("location", "")
            if r.status == 200:
                rep.add("error", "security", "sec.http_not_redirected", "http:// serves the site instead of redirecting to https://.", "Turn on \"always use HTTPS\" at the host or CDN.", "/")
            elif r.status in (301, 302, 307, 308) and not loc.startswith("https://"):
                rep.add("warn", "security", "sec.http_redirect", f"http:// redirects to {loc}, not https.", "Redirect http to https directly.", "/")
            host = u.hostname or ""
            other = host[4:] if host.startswith("www.") else "www." + host
            if host.count(".") >= 1:
                r2 = fetch(f"https://{other}/", follow=False)
                if r2.status == 200:
                    rep.add("warn", "seo", "sec.www_both", f"Both {host} and {other} serve the site without redirecting.", f"Redirect {other} to {host} (one canonical host).", "/")
                elif r2.status == 0 and not other.startswith("www."):
                    pass
        else:
            rep.add("error", "security", "sec.no_https", "The site is served over plain http.", "Put it behind https (every modern host does this for free).", "/")
        h = home_resp.headers
        missing = [n for n, k in (("HSTS", "strict-transport-security"), ("X-Content-Type-Options", "x-content-type-options")) if k not in h]
        csp = h.get("content-security-policy", "")
        if "frame-ancestors" not in csp and "x-frame-options" not in h:
            missing.append("frame-ancestors / X-Frame-Options")
        if missing:
            rep.add("note", "security", "sec.headers", f"Missing security headers: {', '.join(missing)}.", "Add them at the host (a _headers file, vercel.json headers, or the CDN's transform rules).", "/")

    # exposed files
    for path, sig in (("/.env", rb"^[A-Z0-9_]+\s*=", ), ("/.env.local", rb"^[A-Z0-9_]+\s*=", ), ("/.env.production", rb"^[A-Z0-9_]+\s*=", ),
                      ("/.git/HEAD", rb"^ref: refs/", ), ("/.git/config", rb"\[core\]", ), ("/.DS_Store", rb"Bud1", )):
        r = fetch(urljoin(root, path))
        if r.status == 200 and re.search(sig, r.body[:2000], re.M):
            lvl = "note" if path == "/.DS_Store" else "error"
            rep.add(lvl, "security", "sec.file_exposed", f"{path} is publicly readable.", f"Delete it from the deployed output, block dotfiles at the host, and rotate any secrets it held.", path)

    # scripts: source maps and secrets
    scripts = []
    for u, (_, p) in pages.items():
        for s in p.scripts:
            full = urljoin(u, s)
            if urlparse(full).netloc == urlparse(root).netloc and full not in scripts:
                scripts.append(full)
    maps, found = [], {}
    for s in scripts[:15]:
        r = fetch(s)
        if r.status != 200:
            rep.add("error", "interaction", "ux.script_404", f"Script returns {r.status or r.error}: {urlparse(s).path}.", "Fix the path or the build output.", None)
            continue
        body = r.text
        mm = re.search(r"//# sourceMappingURL=(\S+)\s*$", body[-500:])
        mp = urljoin(s, mm.group(1)) if mm and not mm.group(1).startswith("data:") else s + ".map"
        if not local and fetch(mp, "HEAD").status == 200:
            maps.append(urlparse(mp).path)
        for pat, label, lvl in SECRET_PATTERNS:
            for hit in re.findall(pat, body)[:1]:
                hit = hit if isinstance(hit, str) else hit[0]
                found.setdefault((label, lvl), urlparse(s).path)
        for tok in JWT.findall(body)[:20]:
            claims = b64json(tok.split(".")[1])
            if claims.get("role") == "service_role":
                found.setdefault(("Supabase service_role key (full database access)", "error"), urlparse(s).path)
    if maps:
        rep.add("note", "security", "sec.sourcemaps_public", f"{len(maps)} source map(s) are public, e.g. {maps[0]}: anyone can read your original source.", "Turn off production source maps or upload them to your error tracker instead of serving them.", None)
    for (label, lvl), where in found.items():
        rep.add(lvl, "security", "sec.secret_in_bundle", f"A {label} is in the JavaScript sent to browsers ({where}).", "Rotate the key now, then move the call that needs it to a server function and read the key from server-only env vars.", where)


def is_local(url):
    h = urlparse(url).hostname or ""
    return h in ("localhost", "127.0.0.1", "0.0.0.0", "::1") or h.endswith(".localhost") or h.endswith(".test") or h.endswith(".local")


# ---------------------------------------------------------------- crawl

def crawl(base, limit, rep):
    pages, queue, seen = {}, [base], set()
    host = urlparse(base).netloc
    internal_links = {}
    while queue and len(pages) < limit:
        u = urldefrag(queue.pop(0))[0]
        if u in seen:
            continue
        seen.add(u)
        r = fetch(u)
        if r.status != 200 or "html" not in r.headers.get("content-type", "html"):
            if u == base:
                return None, r
            continue
        final = urldefrag(r.final_url)[0]
        seen.add(final)
        if final in pages:
            continue
        p = parse(r.text)
        pages[final] = (r, p)
        for href, _ in p.anchors:
            if not href or href.startswith(("#", "mailto:", "tel:", "javascript:")):
                continue
            full = urldefrag(urljoin(r.final_url, href))[0]
            if urlparse(full).netloc == host and urlparse(full).scheme in ("http", "https"):
                internal_links.setdefault(full, urlparse(u).path or "/")
                if not re.search(r"\.(png|jpe?g|gif|webp|svg|pdf|zip|md|txt|xml|json|mp4|webm)$", urlparse(full).path, re.I):
                    queue.append(full)
    # broken internal links (checked, not crawled)
    checked = 0
    for link, src in internal_links.items():
        if link in pages or checked >= 60:
            continue
        checked += 1
        r = fetch(link, "HEAD")
        if r.status in (405, 501):
            r = fetch(link)
        if r.status >= 400 or r.status == 0:
            rep.add("error", "interaction", "ux.broken_internal_link", f"Link to {urlparse(link).path} returns {r.status or r.error}.", "Fix or remove the link.", src)
    return pages, None


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("url")
    ap.add_argument("--pages", type=int, default=8, help="pages to crawl (default 8)")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    base = a.url if re.match(r"https?://", a.url) else "https://" + a.url
    if not urlparse(base).path:
        base += "/"
    rep = Report()
    pages, fail = crawl(base, max(1, a.pages), rep)
    if pages is None:
        print(f"Could not load {base}: {fail.status or fail.error}", file=sys.stderr)
        sys.exit(2)
    home_url = next(iter(pages))
    for i, (u, (r, p)) in enumerate(pages.items()):
        check_page(u, r, p, rep, is_home=(i == 0))
    check_site(base, pages, rep, pages[home_url][0], pages[home_url][1])

    items = sorted(rep.items, key=lambda x: (LEVELS[x["level"]], x["group"]))
    counts = {k: sum(1 for i in items if i["level"] == k) for k in LEVELS}
    if a.json:
        print(json.dumps({"url": base, "pages": [urlparse(u).path or "/" for u in pages], "counts": counts, "findings": items}, indent=2))
    else:
        print(f"{base}  ·  {len(pages)} page(s): {', '.join(urlparse(u).path or '/' for u in pages)}\n")
        for i in items:
            w = f"  [{i['where']}]" if i["where"] else ""
            print(f"{i['level'].upper():5}  {i['group']:<11} {i['message']}{w}\n       fix: {i['fix']}")
        print(f"\n{counts['error']} errors · {counts['warn']} warnings · {counts['note']} notes")
    sys.exit(1 if counts["error"] else 0)


if __name__ == "__main__":
    main()

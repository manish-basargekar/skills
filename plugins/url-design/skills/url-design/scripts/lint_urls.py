#!/usr/bin/env python3
"""Lint URLs against the url-design rules. Standard library only.

Usage:
  lint_urls.py URL [URL ...]
  lint_urls.py urls.txt | sitemap.xml | -        (file of URLs, sitemap, or stdin)
Options:
  --json            machine-readable output
  --quiet           hide info-level notes
  --max-length N    warn above N characters for the whole URL (default 75)
Exit code 1 if any error is found.
"""
import json
import os
import re
import sys
from collections import Counter, defaultdict
from urllib.parse import urlsplit, parse_qsl, unquote

ERROR, WARN, INFO = "error", "warn", "info"

TECH_EXT = re.compile(r"\.(php\d?|aspx?|ascx|jspx?|do|action|cgi|pl|cfm|shtml|phtml|nsf|wss)$", re.I)
INDEX_FILE = re.compile(r"^(index|home|default|main)\.(html?|php|aspx?|jsp)$", re.I)
SESSION_KEYS = {"sid", "sessionid", "session_id", "session", "jsessionid", "phpsessid",
                "aspsessionid", "cfid", "cftoken", "token", "auth", "access_token"}
TRACKING_KEYS = re.compile(r"^(utm_[a-z]+|fbclid|gclid|dclid|msclkid|mc_cid|mc_eid|ref|referrer|referrerid|click|clickpage|_hs[a-z]+|yclid|igshid)$", re.I)
GENERIC_KEYS = {"parm", "param", "params", "key", "val", "value", "x", "y", "z", "var", "data", "arg", "a", "b", "n", "ne"}
PII_KEYS = re.compile(r"^(e-?mail|phone|mobile|tel|name|first-?name|last-?name|full-?name|ssn|dob|birth-?date|address|ip|password|pwd|pass)$", re.I)
EMAIL = re.compile(r"[^\s/@]+@[^\s/@]+\.[a-z]{2,}", re.I)
STOP_WORDS = {"a", "an", "the", "and", "or", "but", "of", "in", "on", "at", "to", "for",
              "is", "are", "was", "were", "be", "with", "by", "from", "our", "your", "us"}
ROT_WORDS = {"new", "latest", "current", "old", "temp", "tmp", "test", "testing",
             "staging", "draft", "copy", "final", "newstyle", "beta"}
LONG_FORMS = {"about-us": "/about", "contact-us": "/contact", "frequently-asked-questions": "/faq",
              "about-our-company": "/about", "press-releases": "/press", "our-team": "/team"}
SYSTEM_ID = re.compile(r"^(\d{6,}|[0-9a-f]{16,}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|(tab|page|art|doc|item|node)id\d+)$", re.I)
FILE_EXT = re.compile(r"\.[a-z0-9]{2,5}$", re.I)
TIME_WORDS = {"new", "newest", "latest", "current", "upcoming", "recent"}
STEP_SEG = re.compile(r"^(step|page|part|stage|screen)-?\d+$", re.I)
NEW_NAMES = re.compile(r"(^|-)new-(york|jersey|zealand|delhi|mexico|orleans|england|hampshire|south-wales|brunswick|caledonia|guinea|year|years|balance)($|-)")
SEARCH_KEYS = {"q", "query", "search", "s", "term", "keyword", "keywords"}
YEAR_ROUNDUP = re.compile(r"(^|-)(for|in|of)-(19|20)\d\d($|-)")


def read_inputs(args):
    """Expand args into a list of URLs: literal URLs, files, sitemaps, or '-' for stdin."""
    urls = []
    for a in args:
        if a == "-":
            text = sys.stdin.read()
        elif os.path.isfile(a):
            with open(a, encoding="utf-8", errors="replace") as fh:
                text = fh.read()
        else:
            urls.append(a)
            continue
        if "<loc>" in text:
            urls += [unquote_xml(m).strip() for m in re.findall(r"<loc>(.*?)</loc>", text, re.S)]
        else:
            urls += [ln.strip() for ln in text.splitlines() if ln.strip() and not ln.strip().startswith("#")]
    return urls


def unquote_xml(s):
    return s.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", '"').replace("&apos;", "'")


def lint(url, max_len):
    issues = []
    add = lambda sev, rule, msg: issues.append({"severity": sev, "rule": rule, "message": msg})

    has_scheme = re.match(r"^[a-z][a-z0-9+.-]*://", url, re.I)
    parts = urlsplit(url if has_scheme or url.startswith("/") else "https://" + url)
    host, path, query, frag = (parts.hostname or ""), parts.path, parts.query, parts.fragment

    # --- whole URL ---
    full_len = len(url)
    if full_len > 2000:
        add(ERROR, "length", f"{full_len} chars; browsers struggle past 2,000. State belongs elsewhere.")
    elif full_len > max(max_len, 80) and has_scheme:
        add(WARN, "length", f"{full_len} chars; keep the whole URL under 80 (email clients wrap there).")
    elif full_len > max_len:
        add(WARN, "length", f"{full_len} chars; aim for {max_len} or fewer.")
    if " " in url:
        add(ERROR, "spaces", "Contains a raw space; use hyphens.")

    # --- scheme / host ---
    if parts.scheme == "http":
        add(ERROR, "https", "Uses http; serve https and 301 http to it.")
    if host.startswith("www."):
        add(INFO, "www", "Has www; pick www or bare, and 301 the other.")
    if parts.port and parts.port not in (80, 443):
        add(WARN, "port", f"Exposes port {parts.port}; production URLs shouldn't.")
    if host and host.count(".") >= 3:
        add(INFO, "host-depth", f"Host has {host.count('.') + 1} levels; three is usually enough.")
    if host and re.search(r"(^|\.)(staging|stage|dev|test|v\d+|deptver\d+)\.", host):
        add(WARN, "dev-host", "Host looks like a development or version name.")

    # --- path ---
    raw_path = path
    if "//" in raw_path:
        add(WARN, "double-slash", "Path has '//'.")
    if ";" in raw_path:
        add(ERROR, "matrix-session", "Path has ';' (often ;jsessionid=…); keep sessions in cookies.")
    if re.search(r"[A-Z]", re.sub(r"%[0-9A-Fa-f]{2}", "", raw_path)):
        add(ERROR, "case", "Uppercase in path; paths are case-sensitive. Use lowercase and 301 the rest.")
    if "_" in raw_path:
        add(WARN, "underscore", "Underscore in path; separate words with hyphens.")
    if "%20" in raw_path or "+" in raw_path:
        add(ERROR, "encoded-space", "Encoded space (%20 or +) in path; use hyphens.")
    decoded = unquote(raw_path)
    if re.search(r"[^\x00-\x7f]", decoded):
        add(WARN, "non-ascii", "Non-ASCII characters (e.g. ü → %C3%BC); transliterate, or percent-encode in href if intentional.")
    bad = sorted(set(re.findall(r"[^a-zA-Z0-9\-._~/%;\x80-\U0010ffff ]", raw_path)))
    if bad:
        add(WARN, "special-chars", f"Special characters in path: {' '.join(bad)}")

    segments = [s for s in decoded.split("/") if s]
    last = segments[-1] if segments else ""
    if len(segments) > 4:
        add(WARN, "depth", f"{len(segments)} path segments; flatten (e.g. /locations/havelock).")
    if segments and segments[0].lower() in ("home", "homepage", "index", "start"):
        add(WARN, "home-path", f"'/{segments[0]}' duplicates the home page; the home page is '/'.")
    steps = [s for s in segments if STEP_SEG.match(s)]
    if steps:
        nested = " (nested; keep steps flat)" if len(steps) > 1 else ""
        add(WARN, "numbered-step", f"{', '.join(steps)}: name steps after what they ask (/checkout/shipping, /checkout/payment){nested}.")
    for seg in segments:
        low = seg.lower()
        if TECH_EXT.search(seg):
            add(WARN, "technology", f"'{seg}' exposes server technology; drop the extension.")
        elif INDEX_FILE.match(seg):
            add(WARN, "index-file", f"'{seg}' in URL; link to the folder instead.")
        if low in ("cgi-bin", "servlet", "webapp", "default", "php", "asp"):
            add(WARN, "technology", f"'{seg}' is an implementation detail.")
        if SYSTEM_ID.match(FILE_EXT.sub("", seg)):
            add(WARN, "system-id", f"'{seg}' looks like a system ID; on public pages use words, or id-plus-slug. (Fine on private pages like order numbers, if random.)")
        if "--" in seg or seg.startswith("-") or seg.endswith("-"):
            add(WARN, "hyphens", f"'{seg}' has doubled or edge hyphens.")
        if low in LONG_FORMS:
            add(INFO, "long-form", f"'{seg}' → '{LONG_FORMS[low]}' is the standard short form.")
        if low in ROT_WORDS:
            add(INFO, "rot-word", f"'{seg}' will go stale; name the thing, not its status.")
        elif not FILE_EXT.search(seg):
            stale = [w for w in re.split(r"[-_.]", NEW_NAMES.sub("-", low)) if w in TIME_WORDS]
            if stale:
                add(INFO, "rot-word", f"'{seg}' has {', '.join(stale)}; it goes stale. Name the thing, not its status.")
            if YEAR_ROUNDUP.search(low):
                add(INFO, "year-in-slug", f"'{seg}' carries a year. Updated in place every year? Drop it. A new piece each year? Keep it, and never reuse the URL.")
        if EMAIL.search(seg):
            add(ERROR, "pii", f"Path segment looks like an email address; no personal data in URLs.")
        words = re.split(r"[-_.]", FILE_EXT.sub("", low))
        stops = [w for w in words if w in STOP_WORDS]
        if stops and len(words) > 2:
            add(INFO, "stop-words", f"'{seg}' has stop words ({', '.join(stops)}); drop them if the meaning survives.")
        if len(words) > 6:
            add(INFO, "slug-length", f"'{seg}' is {len(words)} words; a slug needn't be the whole title.")
        if re.match(r"^\d+-", low) and not re.match(r"^\d{4}", low) and len(words) > 1 and not SYSTEM_ID.match(words[0]):
            if int(words[0]) < 1000:
                add(INFO, "number-in-slug", f"'{seg}' starts with a count; it goes wrong when the content changes.")
    all_words = [w for seg in segments for w in re.split(r"[-_.]", FILE_EXT.sub("", seg.lower())) if len(w) > 2 and w not in STOP_WORDS]
    repeats = [w for w, c in Counter(all_words).items() if c > 1]
    if repeats:
        add(INFO, "repeated-word", f"Repeated across the path: {', '.join(repeats)}.")

    # --- query ---
    if query:
        pairs = parse_qsl(query, keep_blank_values=True)
        keys = [k for k, _ in pairs]
        for k, v in pairs:
            kl = k.lower()
            if kl in SESSION_KEYS:
                add(ERROR, "session", f"'{k}' looks like a session or auth token; keep it out of URLs.")
            elif TRACKING_KEYS.match(kl):
                add(INFO, "tracking", f"'{k}' is a tracking parameter; canonicalize to the clean URL.")
            if PII_KEYS.match(kl) or EMAIL.search(v):
                add(ERROR, "pii", f"'{k}' may carry personal data; never put it in a URL.")
            if kl in GENERIC_KEYS:
                add(WARN, "generic-key", f"Parameter key '{k}' says nothing; use one clear word (q, page, sort, color).")
            if v == "":
                add(WARN, "empty-param", f"'{k}' is empty; omit empty and default parameters.")
            if (re.search(r"[A-Z]", k) or "_" in k) and not TRACKING_KEYS.match(kl) and kl not in SESSION_KEYS:
                add(INFO, "param-key-style", f"Key '{k}': prefer one lowercase word (sort, not sortBy or sort_by).")
            if re.search(r"(^|[-_])?id$", kl) and kl not in ("sid", "paid", "valid", "grid") or SYSTEM_ID.match(v):
                add(INFO, "id-param", f"'{k}={v}' identifies a resource; make it a path segment with a slug (/products/4821-blue-kettle).")
            if (re.fullmatch(r"[a-z]+([A-Z][a-z0-9]*)+", v) or re.fullmatch(r"[a-z0-9]+(_[a-z0-9]+)+", v)) \
                    and kl not in SESSION_KEYS and kl not in SEARCH_KEYS and not TRACKING_KEYS.match(kl):
                add(INFO, "param-value-style", f"Value '{v}': lowercase and hyphenated (sort=price-low, not priceAsc).")
            if re.fullmatch(r"(page|p)", kl) and v == "1":
                add(INFO, "default-param", f"'{k}=1' is the default; drop it.")
        dups = [k for k, c in Counter(keys).items() if c > 1]
        if dups:
            add(INFO, "repeated-key", f"Repeated key(s) {', '.join(dups)}; use one key with commas (color=blue,red).")
        if re.search(r"[\[\]{}:]", unquote(query)):
            add(WARN, "param-encoding", "Brackets or colons in the query; use key=value&key=value.")
        if len(pairs) > 3:
            add(INFO, "many-params", f"{len(pairs)} parameters; keep only those that change the content.")

    # --- fragment ---
    if frag.startswith("/") or frag.startswith("!/"):
        add(WARN, "hash-routing", "Hash routing (#/…); search engines ignore fragments. Use History API paths.")
    elif frag and (re.search(r"[A-Z_ ]", unquote(frag))):
        add(INFO, "fragment-style", "Fragment ids read best as lowercase-hyphenated heading words.")
    if frag and EMAIL.search(unquote(frag)):
        add(ERROR, "pii", "Fragment looks like it carries personal data.")

    return {"url": url, "issues": issues}


def lint_set(results):
    """Checks that only make sense across a whole list."""
    issues = []
    by_lower = defaultdict(set)
    slash, no_slash = 0, 0
    for r in results:
        u = r["url"]
        p = urlsplit(u if "://" in u or u.startswith("/") else "https://" + u)
        key = ((p.hostname or "") + p.path).lower().rstrip("/") + ("?" + p.query if p.query else "")
        by_lower[key].add(r["url"].split("#", 1)[0])
        last = p.path.rsplit("/", 1)[-1]
        if p.path not in ("", "/") and not FILE_EXT.search(last):
            if p.path.endswith("/"):
                slash += 1
            else:
                no_slash += 1
    for k, variants in by_lower.items():
        if len(variants) > 1:
            issues.append({"severity": ERROR, "rule": "duplicate",
                           "message": f"Same page under {len(variants)} URLs (case/slash variants): {', '.join(sorted(variants))}"})
    known = defaultdict(set)
    for r in results:
        u = r["url"]
        p = urlsplit(u if "://" in u or u.startswith("/") else "https://" + u)
        segs = [s for s in p.path.lower().split("/") if s]
        known[p.hostname or ""].add("/" + "/".join(segs))
    missing = []
    for host, paths in known.items():
        for path in sorted(paths):
            segs = path.strip("/").split("/")
            for n in range(1, len(segs)):
                parent = "/" + "/".join(segs[:n])
                if parent not in paths and parent not in missing:
                    missing.append(parent)
    if missing:
        shown = ", ".join(missing[:10]) + (f" (+{len(missing) - 10} more)" if len(missing) > 10 else "")
        issues.append({"severity": INFO, "rule": "missing-parent",
                       "message": f"Parent paths not in this list: {shown}. People trim URLs to go up; each should be a page or redirect to one."})
    if slash and no_slash:
        issues.append({"severity": WARN, "rule": "trailing-slash",
                       "message": f"Mixed trailing slashes ({slash} with, {no_slash} without); pick one and 301 the other."})
    return issues


def main():
    argv = sys.argv[1:]
    as_json = "--json" in argv
    quiet = "--quiet" in argv
    max_len = 75
    if "--max-length" in argv:
        i = argv.index("--max-length")
        try:
            max_len = int(argv[i + 1])
        except (IndexError, ValueError):
            print("--max-length needs a number, e.g. --max-length 80", file=sys.stderr)
            return 2
        del argv[i:i + 2]
    args = [a for a in argv if a not in ("--json", "--quiet")]
    if not args or args[0] in ("-h", "--help"):
        print(__doc__.strip())
        return 0

    urls = read_inputs(args)
    results = [lint(u, max_len) for u in urls]
    set_issues = lint_set(results) if len(results) > 1 else []
    if quiet:
        for r in results:
            r["issues"] = [i for i in r["issues"] if i["severity"] != INFO]
        set_issues = [i for i in set_issues if i["severity"] != INFO]

    counts = Counter(i["severity"] for r in results for i in r["issues"])
    counts.update(i["severity"] for i in set_issues)

    if as_json:
        print(json.dumps({"urls": results, "site": set_issues, "counts": dict(counts)}, indent=2, ensure_ascii=False))
    else:
        mark = {ERROR: "✗", WARN: "!", INFO: "·"}
        clean = 0
        for r in results:
            if not r["issues"]:
                clean += 1
                continue
            print(r["url"])
            for i in sorted(r["issues"], key=lambda i: [ERROR, WARN, INFO].index(i["severity"])):
                print(f"  {mark[i['severity']]} {i['rule']}: {i['message']}")
            print()
        if set_issues:
            print("Across the list")
            for i in set_issues:
                print(f"  {mark[i['severity']]} {i['rule']}: {i['message']}")
            print()
        print(f"{len(results)} URLs · {clean} clean · {counts[ERROR]} errors · {counts[WARN]} warnings · {counts[INFO]} notes")
    return 1 if counts[ERROR] else 0


if __name__ == "__main__":
    sys.exit(main())

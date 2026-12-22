// Builds skills.mnsh.me into dist/. No dependencies: node site/build.mjs
// Layout: an editor-like reader. Left, a file tree (skills/, prompts/); right, the file.
// Every file and folder has its own URL: /, /prompts, /<skill>, /prompts/<prompt>.
import { mkdirSync, rmSync, readFileSync, writeFileSync, copyFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { site, skills, prompts } from "./data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const write = (path, data) => {
  mkdirSync(dirname(join(out, path)), { recursive: true });
  writeFileSync(join(out, path), data);
};
const longDate = (iso) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const shortDate = (iso) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const countLines = (t) => t.replace(/\n$/, "").split("\n").length;
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

// Lucide icons (ISC, site/icons/LICENSE.txt), inlined so they inherit currentColor.
const icon = (name, size = 16) =>
  readFileSync(join(root, "site/icons", `${name}.svg`), "utf8")
    .replace(/<!--.*?-->\s*/s, "")
    .replace(/class="[^"]*"/, 'class="i" aria-hidden="true"')
    .replace(/width="24"/, `width="${size}"`)
    .replace(/height="24"/, `height="${size}"`)
    .replace(/\s*\n\s*/g, " ")
    .trim();

// Tabebuia rosea, the pink trumpet tree that turns Bengaluru's streets pink every February and March.
const BLOSSOM = `<svg class="blossom" viewBox="-12 -12 24 24" width="14" height="14" role="img" aria-label="pink trumpet flower"><title>Tabebuia rosea, Bengaluru's pink trumpet tree</title><g fill="#f4a6c8" stroke="#e07aa8" stroke-width=".6">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0 0C-4.6-2.2-6.2-7.4-3.6-10.2-2.2-11.6-.8-10.6 0-11.4.8-10.6 2.2-11.6 3.6-10.2 6.2-7.4 4.6-2.2 0 0Z"/>`).join("")}</g><circle r="3.2" fill="#fbe7a1"/><circle r="1.4" fill="#e9b949"/></svg>`;

// ---------- normalise entries ----------
const S = await Promise.all(skills.map(async (s) => {
  const mine = Boolean(s.dir);
  const text = mine
    ? readFileSync(join(root, s.dir, "SKILL.md"), "utf8")
    : s.textUrl
      ? await fetch(s.textUrl).then((r) => { if (!r.ok) throw new Error(`${s.textUrl}: ${r.status}`); return r.text(); })
      : s.text;
  const isSkillFile = mine || s.textUrl;
  return {
    ...s,
    kind: "skill",
    mine,
    title: s.name || s.slug,
    glyph: isSkillFile ? "file-text" : "package",
    href: `/${s.slug}`,
    raw: `/${s.slug}/${isSkillFile ? "SKILL.md" : "README.md"}`,
    file: `skills/${s.slug}/${isSkillFile ? "SKILL.md" : "README.md"}`,
    install: mine ? `npx skills add ${site.repoSlug} --skill ${s.slug}` : `npx skills add ${s.repo}`,
    text,
  };
}));
const P = prompts.map((p) => ({
  ...p,
  kind: "prompt",
  title: p.name,
  glyph: "message-square-text",
  href: `/prompts/${p.slug}`,
  raw: `/prompts/${p.slug}.md`,
  file: `prompts/${p.slug}.md`,
  text: readFileSync(join(root, p.file), "utf8").trim() + "\n",
}));

// ---------- pieces ----------
const COPY_ICON = icon("copy", 15);
const cmd = (text) =>
  `<div class="cmd"><code><span class="sign">$</span> ${esc(text)}</code><button type="button" class="copy icon" data-copy="${esc(text)}" aria-label="Copy command">${COPY_ICON}</button></div>`;
const cur = (on) => (on ? ' aria-current="page"' : "");

function tree(active) {
  const file = (e) =>
    `<a class="file" href="${e.href}"${cur(active === e.href)}>${icon(e.glyph)}<span class="nm">${esc(e.title)}</span></a>`;
  const folder = (href, label, n) =>
    `<a class="folder" href="${href}"${cur(active === href)}>${icon("chevron-down", 14)}${icon("folder-open")}<span class="nm">${label}</span><span class="cnt">${n}</span></a>`;
  return `<nav class="side" aria-label="Files">
    ${folder("/", "Skills", S.length)}
    ${S.map(file).join("")}
    ${folder("/prompts", "Prompts", P.length)}
    ${P.map(file).join("")}
  </nav>`;
}

// Share image per page, made by scripts/og.mjs (npm run og).
const ogName = (path) =>
  path === "/" || path === "/404" ? "index" : path.startsWith("/prompts/") ? `prompt-${path.slice(9)}` : path.slice(1);

function page({ path, title, description, active, main, status }) {
  const canonical = site.url + path;
  const ogFile = `og/${ogName(path)}.png`;
  if (!existsSync(join(root, "site", ogFile))) throw new Error(`Missing site/${ogFile}: run npm run og`);
  const ogImage = `${site.url}/${ogFile}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${path === "/404" ? "" : `<link rel="canonical" href="${canonical}">`}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="skills.mnsh.me">
<meta property="og:locale" content="en_IN">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImage}">
<meta name="author" content="${site.author.name}">${path === "/404" ? '\n<meta name="robots" content="noindex">' : ""}
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121212" media="(prefers-color-scheme: dark)">
<link rel="apple-touch-icon" href="/og/apple-touch-icon.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/xanh-mono.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script src="/app.js" defer></script>
</head>
<body>
<div class="app">
<header class="bar">
  <p class="where"><span class="dim">~/</span><a href="${site.author.url}">manish</a><span class="dim">/</span><a href="/"><b>skills</b></a></p>
  <p class="tagline">Skills and prompts I hand my AI agents. Free to install, copy and change.</p>
  <div class="bar-r"><code>npx skills add ${site.repoSlug}</code><button type="button" class="copy icon" data-copy="npx skills add ${site.repoSlug}" aria-label="Copy command">${COPY_ICON}</button><a class="out" href="${site.repo}">GitHub${icon("external-link", 13)}</a></div>
</header>
<div class="panes">
  ${tree(active)}
  <main class="main">${main}</main>
</div>
<footer class="status"><span>Made in Bengaluru${BLOSSOM} by <a href="${site.author.url}">Manish</a> · utf-8 · works in any agent</span><span>${status}</span></footer>
</div>
</body>
</html>
`;
}

// A file, shown with line numbers.
function fileView(e) {
  const link = (href, label, ic, extra = "") => `<a class="tool" href="${href}"${extra}>${icon(ic, 15)}${label}</a>`;
  const tools = [
    cmd(e.install),
    `<button type="button" class="copy tool" data-copy-url="${e.raw}" data-label="${e.kind === "prompt" ? "Copy prompt" : "Copy text"}">${icon("copy", 15)}<span>${e.kind === "prompt" ? "Copy prompt" : "Copy text"}</span></button>`,
    link(e.raw, "Raw", "file-code"),
    e.mine ? link(`/${e.slug}.zip`, "Zip", "download", " download") : "",
    e.mine ? link(`${site.repo}/tree/main/${e.dir}`, "GitHub", "external-link") : "",
    e.url ? link(e.url, esc(e.urlLabel || new URL(e.url).host), "external-link") : "",
    e.repo ? link(`https://github.com/${e.repo}`, "GitHub", "external-link") : "",
].filter(Boolean);
  if (e.kind === "prompt") tools.shift(); // prompts have nothing to install
  return `<div class="head">
    <p class="path">${esc(e.file)}</p>
    <h1>${esc(e.title)}</h1>
    <p class="sum">${esc(e.summary)}</p>
    <div class="tools">${tools.join("")}</div>
  </div>
  <pre class="code"><code>${e.text.replace(/\n$/, "").split("\n").map((l) => `<span>${esc(l)}</span>`).join("")}</code></pre>`;
}

// A folder, shown as a listing.
function folderView({ path, title, lead, entries, install }) {
  return `<div class="head">
    <p class="path">${path}</p>
    <h1>${title}</h1>
    <p class="sum">${lead}</p>
    ${install ? `<div class="tools">${cmd(install)}</div>` : ""}
  </div>
  <div class="list">
    <div class="lhead" aria-hidden="true"><span>Name</span><span>What it does</span><span class="r">Added</span></div>
    ${entries
      .map(
        (e) => `<a class="entry" href="${e.href}"><span class="nm">${icon(e.glyph)}${esc(e.title)}</span><span class="what">${esc(e.summary)}</span><span class="r d">${longDate(e.added)}</span></a>`
      )
      .join("")}
  </div>`;
}

// ---------- pages ----------
const BRAND = "skills.mnsh.me";

write(
  "index.html",
  page({
    path: "/",
    title: `Skills · ${BRAND}`,
    description: "Skills and prompts Manish hands his AI agents. Install into Claude Code, Codex, Cursor or any agent; copy, change.",
    active: "/",
    main: folderView({
      path: "skills/",
      title: "Skills",
      lead: "Skills I hand my agents. They load into Claude Code, Codex, Cursor, Gemini CLI, OpenCode and most other agents. Take whatever's useful.",
      entries: S,
      install: `npx skills add ${site.repoSlug}`,
    }),
    status: plural(S.length, "skill"),
  })
);

write(
  "prompts.html",
  page({
    path: "/prompts",
    title: `Prompts · ${BRAND}`,
    description: "Longer prompts Manish reuses with his AI agents. Copy as they are or make them yours.",
    active: "/prompts",
    main: folderView({
      path: "prompts/",
      title: "Prompts",
      lead: "Longer prompts I reuse instead of retyping. Copy one as it is, or change the bits that are about me.",
      entries: P,
    }),
    status: plural(P.length, "prompt"),
  })
);

for (const e of S) {
  write(e.raw.slice(1), e.text);
  if (e.mine) {
    execFileSync("zip", ["-qr", join(out, `${e.slug}.zip`), e.slug, "-x", "*.DS_Store", "*__pycache__*"], {
      cwd: join(root, e.dir, ".."),
    });
  }
  write(
    `${e.slug}.html`,
    page({
      path: e.href,
      title: `${e.title} · ${BRAND}`,
      description: e.summary,
      active: e.href,
      main: fileView(e),
      status: `${countLines(e.text)} lines · added ${longDate(e.added)}`,
    })
  );
}

for (const e of P) {
  write(e.raw.slice(1), e.text);
  write(
    `prompts/${e.slug}.html`,
    page({
      path: e.href,
      title: `${e.title} · ${BRAND}`,
      description: e.summary,
      active: e.href,
      main: fileView(e),
      status: `${countLines(e.text)} lines · for ${esc(e.for)} · added ${longDate(e.added)}`,
    })
  );
}

write(
  "404.html",
  page({
    path: "/404",
    title: `Not found · ${BRAND}`,
    description: "Nothing here.",
    active: "",
    main: `<div class="head"><p class="path">404</p><h1>No file at this address</h1><p class="sum">Pick one from the list, or go to <a href="/">skills</a> or <a href="/prompts">prompts</a>.</p></div>`,
    status: "404",
  })
);

// ---------- sitemap, robots, static ----------
const paths = ["/", "/prompts", ...S.map((e) => e.href), ...P.map((e) => e.href)];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${site.url}${p}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
for (const f of readdirSync(join(root, "site/og")).map((n) => `og/${n}`)) {
  mkdirSync(join(out, "og"), { recursive: true });
  copyFileSync(join(root, "site", f), join(out, f));
}
for (const f of ["style.css", "app.js", "favicon.svg", "_headers", "fonts/xanh-mono.woff2", "fonts/xanh-mono-italic.woff2", "fonts/dm-mono-400.woff2", "fonts/dm-mono-500.woff2", "fonts/dm-sans.woff2", "fonts/dm-sans-italic.woff2", "fonts/OFL-xanh-mono.txt", "fonts/OFL-dm-mono.txt", "fonts/OFL-dm-sans.txt", "icons/LICENSE.txt"]) {
  mkdirSync(dirname(join(out, f)), { recursive: true });
  copyFileSync(join(root, "site", f), join(out, f));
}
console.log(`Built ${paths.length} pages into dist/`);

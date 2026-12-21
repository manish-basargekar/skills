// Builds skills.mnsh.me into dist/. No dependencies: node site/build.mjs
// Layout: an editor-like reader. Left, a file tree (skills/, prompts/); right, the file.
// Every file and folder has its own URL: /, /prompts, /<skill>, /prompts/<prompt>.
import { mkdirSync, rmSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { site, bonus, skills, prompts } from "./data.mjs";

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

// ---------- normalise entries ----------
const S = skills.map((s) => {
  const mine = Boolean(s.dir);
  const text = mine ? readFileSync(join(root, s.dir, "SKILL.md"), "utf8") : s.text;
  return {
    ...s,
    kind: "skill",
    mine,
    title: s.name || s.slug,
    href: `/${s.slug}`,
    raw: mine ? `/${s.slug}/SKILL.md` : `/${s.slug}/README.md`,
    file: mine ? `skills/${s.slug}/SKILL.md` : `skills/${s.slug}/README.md`,
    install: mine ? `npx skills add ${site.repoSlug} --skill ${s.slug}` : `npx skills add ${s.repo}`,
    text,
  };
});
const P = prompts.map((p) => ({
  ...p,
  kind: "prompt",
  title: p.name,
  href: `/prompts/${p.slug}`,
  raw: `/prompts/${p.slug}.md`,
  file: `prompts/${p.slug}.md`,
  text: readFileSync(join(root, p.file), "utf8").trim() + "\n",
}));

// ---------- pieces ----------
const COPY_ICON = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" fill="none" stroke="currentColor"/><path d="M3.5 10.5h-.5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h6.5a1 1 0 0 1 1 1v.5" fill="none" stroke="currentColor"/></svg>`;
const cmd = (text) =>
  `<div class="cmd"><code><span class="sign">$</span> ${esc(text)}</code><button type="button" class="copy icon" data-copy="${esc(text)}" aria-label="Copy command">${COPY_ICON}</button></div>`;
const cur = (on) => (on ? ' aria-current="page"' : "");

function tree(active) {
  const file = (e) =>
    `<a class="file" href="${e.href}"${cur(active === e.href)}><span class="nm">${esc(e.kind === "prompt" ? e.slug + ".md" : e.slug)}</span><span class="d">${shortDate(e.added)}</span></a>`;
  return `<nav class="side" aria-label="Files">
    <a class="folder" href="/"${cur(active === "/")}><span class="car" aria-hidden="true">▾</span>skills/<span class="cnt">${S.length}</span></a>
    ${S.map(file).join("")}
    <a class="folder" href="/prompts"${cur(active === "/prompts")}><span class="car" aria-hidden="true">▾</span>prompts/<span class="cnt">${P.length}</span></a>
    ${P.map(file).join("")}
  </nav>`;
}

function page({ path, title, description, active, main, status }) {
  const canonical = site.url + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#1b1b1b">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/plex-mono-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script src="/app.js" defer></script>
</head>
<body>
<div class="app">
<aside class="bonus" id="bonus" aria-label="Bonus">
  <span class="tag">Bonus</span>
  <p class="msg"><a href="${bonus.url}"><b>${bonus.name}</b></a>, my prototyping skill. ${esc(bonus.line)}</p>
  <button type="button" class="copy text" data-copy="${esc(bonus.install)}">copy install</button>
  <button type="button" class="hide" data-hide="bonus" aria-label="Hide bonus">×</button>
</aside>
<header class="bar">
  <p class="where"><span class="dim">~/</span><a href="${site.author.url}">manish</a><span class="dim">/</span><a href="/"><b>skills</b></a></p>
  <div class="bar-r"><code>npx skills add ${site.repoSlug}</code><button type="button" class="copy text" data-copy="npx skills add ${site.repoSlug}">copy</button><a href="${site.repo}">GitHub</a></div>
</header>
<div class="panes">
  ${tree(active)}
  <main class="main">${main}</main>
</div>
<footer class="status"><span>Made in Bengaluru by <a href="${site.author.url}">Manish</a> · utf-8 · works in any agent</span><span>${status}</span></footer>
</div>
</body>
</html>
`;
}

// A file, shown with line numbers.
function fileView(e) {
  const tools = [
    cmd(e.install),
    `<button type="button" class="copy text" data-copy-url="${e.raw}">${e.kind === "prompt" ? "copy prompt" : "copy text"}</button>`,
    `<a href="${e.raw}">raw</a>`,
    e.kind === "skill" && e.mine ? `<a href="/${e.slug}.zip" download>zip</a>` : "",
    e.kind === "skill" && e.mine ? `<a href="${site.repo}/tree/main/${e.dir}">GitHub</a>` : "",
    e.url ? `<a href="${e.url}">${esc(new URL(e.url).host)}</a>` : "",
    e.repo ? `<a href="https://github.com/${e.repo}">GitHub</a>` : "",
  ].filter(Boolean);
  if (e.kind === "prompt") tools.shift(); // prompts have nothing to install
  return `<div class="head">
    <p class="path">${esc(e.file)}</p>
    <h1>${esc(e.title)}</h1>
    <p class="sum">${esc(e.summary)}</p>
    <div class="tools">${tools.join("")}</div>
  </div>
  <div class="code">${e.text.replace(/\n$/, "").split("\n").map((l) => `<span>${esc(l)}</span>`).join("")}</div>`;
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
        (e) => `<a class="entry" href="${e.href}"><span class="nm">${esc(e.kind === "prompt" ? e.slug + ".md" : e.slug)}</span><span class="what">${esc(e.summary)}</span><span class="r d">${longDate(e.added)}</span></a>`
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
for (const f of ["style.css", "app.js", "favicon.svg", "_headers", "fonts/plex-mono-400.woff2", "fonts/plex-mono-500.woff2", "fonts/plex-mono-600.woff2", "fonts/OFL.txt"]) {
  mkdirSync(dirname(join(out, f)), { recursive: true });
  copyFileSync(join(root, "site", f), join(out, f));
}
console.log(`Built ${paths.length} pages into dist/`);

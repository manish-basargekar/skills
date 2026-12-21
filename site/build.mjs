// Builds skills.mnsh.me into dist/. No dependencies: node site/build.mjs
import { mkdirSync, rmSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { site, skills, prompts } from "./data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "prompts"), { recursive: true });

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const write = (path, html) => {
  mkdirSync(dirname(join(out, path)), { recursive: true });
  writeFileSync(join(out, path), html);
};
const date = (iso) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const num = (i) => String(i + 1).padStart(2, "0");
const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

const AGENTS = "Claude Code · Codex · Cursor · Gemini CLI · OpenCode · Copilot · Windsurf · and most others";

const ICON_COPY = `<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" fill="none" stroke="currentColor"/><path d="M3.5 10.5h-.5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h6.5a1 1 0 0 1 1 1v.5" fill="none" stroke="currentColor"/></svg>`;

// A terminal-ish command line with a copy icon.
const cmd = (text, prefix = "$") =>
  `<div class="cmd"><code>${prefix ? `<span class="dollar">${prefix}</span> ` : ""}${esc(text)}</code><button type="button" class="copy icon" data-copy="${esc(text)}" aria-label="Copy">${ICON_COPY}</button></div>`;

// A whole text file you can read and copy.
const file = (id, label, text, links = "") =>
  `<div class="file"><div class="file-bar"><span>${label}</span><span class="file-actions">${links}<button type="button" class="copy" data-copy-from="${id}">copy</button></span></div><pre id="${id}">${esc(text)}</pre></div>`;

const label = (text) => `<p class="label">${text}</p>`;

function page({ path, title, description, tab, body }) {
  const canonical = site.url + path;
  const fullTitle = title ? `${title} · skills.mnsh.me` : "Manish's skills and prompts · skills.mnsh.me";
  const cur = (t) => (tab === t ? ' aria-current="page"' : "");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title || "Manish's skills and prompts")}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#0a0a0a">
<meta name="color-scheme" content="dark">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/plex-mono-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script src="/app.js" defer></script>
</head>
<body>
<header class="bar">
  <p class="where"><a href="${site.author.url}">mnsh</a><span class="slash">/</span><a href="/">skills</a></p>
  <nav aria-label="Sections"><a href="/"${cur("skills")}>Skills</a><a href="/prompts"${cur("prompts")}>Prompts</a><a href="${site.repo}">GitHub</a></nav>
</header>
<main>
${body}
</main>
<footer class="foot">
  <p>Made in Bengaluru by <a href="${site.author.url}">Manish</a>. Take anything, change it, make it yours.</p>
  <p><a href="${site.repo}">source</a> · MIT</p>
</footer>
</body>
</html>
`;
}

const hero = (word, kicker, lead) => `
<section class="hero">
  <div>
    <p class="wordmark" aria-hidden="true">${word}<span class="cursor">_</span></p>
    <p class="kicker">${kicker}</p>
  </div>
  <p class="lead">${lead}</p>
</section>`;

// ---------- Skills index ----------
const raw = (s) => `/${s.slug}/SKILL.md`;
const skillMd = (s) => readFileSync(join(root, s.dir, "SKILL.md"), "utf8");

write(
  "index.html",
  page({
    path: "/",
    title: "",
    tab: "skills",
    description: "Skills and prompts Manish hands his AI agents. Install into any agent, copy, change.",
    body: `${hero(
      "skills",
      "Things I hand my agents",
      "Skills I wrote because I kept explaining the same thing to my agents. They work in Claude Code, Codex, Cursor and most other agents. Take whatever's useful."
    )}
<section class="try">
  <div>${label("Try it")}${cmd(`npx skills add ${site.repoSlug}`)}</div>
  <div>${label("Works with")}<p class="agents">${AGENTS}</p></div>
</section>

<section aria-labelledby="list">
  <h2 id="list" class="label">Skills (${skills.length})</h2>
  <div class="table">
    <div class="thead" aria-hidden="true"><span>#</span><span>Skill</span><span class="r">Added</span><span></span></div>
    ${skills
      .map(
        (s, i) => `<div class="row">
      <button type="button" class="row-head toggle" aria-expanded="false" aria-controls="x-${s.slug}">
        <span class="n">${num(i)}</span>
        <span class="name"><strong>${esc(s.slug)}</strong> <span class="desc">${esc(s.summary)}</span></span>
        <span class="r date"><time datetime="${s.added}">${date(s.added)}</time></span>
        <span class="plus" aria-hidden="true">+</span>
      </button>
      <div class="panel" id="x-${s.slug}" hidden>
        ${cmd(`npx skills add ${site.repoSlug} --skill ${s.slug}`)}
        <p class="links"><a href="/${s.slug}">page</a> · <a href="${raw(s)}">SKILL.md</a> · <a href="/${s.slug}.zip">zip</a> · <a href="${site.repo}/tree/main/${s.dir}">GitHub</a></p>
        ${file(`f-${s.slug}`, "SKILL.md", skillMd(s))}
      </div>
    </div>`
      )
      .join("\n")}
  </div>
</section>`,
  })
);

// ---------- Skill pages ----------
for (const s of skills) {
  const zipName = `${s.slug}.zip`;
  execFileSync("zip", ["-qr", join(out, zipName), s.slug, "-x", "*.DS_Store", "*__pycache__*"], {
    cwd: join(root, s.dir, ".."),
  });
  const md = skillMd(s);
  write(`${s.slug}/SKILL.md`, md);
  write(
    `${s.slug}.html`,
    page({
      path: `/${s.slug}`,
      title: s.name,
      tab: "skills",
      description: s.summary,
      body: `
<section class="title">
  <p class="label"><a href="/">Skills</a> / ${num(skills.indexOf(s))}</p>
  <h1>${esc(s.slug)}</h1>
  <p class="lead">${esc(s.summary)}</p>
  <p class="meta">Added <time datetime="${s.added}">${date(s.added)}</time></p>
</section>

<section class="try">
  <div>${label("Install")}${cmd(`npx skills add ${site.repoSlug} --skill ${s.slug}`)}
    <p class="note">Or unzip <a href="/${zipName}" download>${zipName}</a> into your agent's skills folder.</p></div>
  <div>${label("Works with")}<p class="agents">${AGENTS}</p></div>
</section>

${label("Then ask it")}
<div class="asks">${s.tryPrompts.map((p) => cmd(p, "›")).join("")}</div>

${file(`f-${s.slug}`, "SKILL.md", md, `<a href="${raw(s)}">raw</a><a href="${site.repo}/tree/main/${s.dir}">all files</a>`)}

${label("Sources")}
<ol class="sources">${s.sources.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ol>`,
    })
  );
}

// ---------- Prompts ----------
const promptText = (p) => readFileSync(join(root, p.file), "utf8").trim() + "\n";

write(
  "prompts.html",
  page({
    path: "/prompts",
    title: "Prompts",
    tab: "prompts",
    description: "Longer prompts Manish reuses with his AI agents. Copy as they are or make them yours.",
    body: `${hero(
      "prompts",
      "Things I keep pasting",
      "Longer prompts I reuse instead of retyping. Copy one as it is, or change the bits that are about me."
    )}
<section aria-labelledby="list">
  <h2 id="list" class="label">Prompts (${prompts.length})</h2>
  <div class="table">
    <div class="thead" aria-hidden="true"><span>#</span><span>Prompt</span><span class="r">Added</span><span></span></div>
    ${prompts
      .map(
        (p, i) => `<div class="row">
      <button type="button" class="row-head toggle" aria-expanded="false" aria-controls="x-${p.slug}">
        <span class="n">${num(i)}</span>
        <span class="name"><strong>${esc(p.name)}</strong> <span class="desc">${esc(p.summary)}</span></span>
        <span class="r date"><time datetime="${p.added}">${date(p.added)}</time></span>
        <span class="plus" aria-hidden="true">+</span>
      </button>
      <div class="panel" id="x-${p.slug}" hidden>
        <p class="links">For ${esc(p.for)} · <a href="/prompts/${p.slug}">page</a> · <a href="/prompts/${p.slug}.md">raw</a></p>
        ${file(`f-${p.slug}`, "prompt", promptText(p))}
      </div>
    </div>`
      )
      .join("\n")}
  </div>
</section>`,
  })
);

for (const p of prompts) {
  const text = promptText(p);
  write(`prompts/${p.slug}.md`, text);
  write(
    `prompts/${p.slug}.html`,
    page({
      path: `/prompts/${p.slug}`,
      title: p.name,
      tab: "prompts",
      description: p.summary,
      body: `
<section class="title">
  <p class="label"><a href="/prompts">Prompts</a> / ${num(prompts.indexOf(p))}</p>
  <h1>${esc(p.name)}</h1>
  <p class="lead">${esc(p.summary)}</p>
  <p class="meta">For ${esc(p.for)} · added <time datetime="${p.added}">${date(p.added)}</time></p>
</section>
<ul class="notes">${p.notes.map((n) => `<li>${inline(n)}</li>`).join("")}</ul>
${file(`f-${p.slug}`, "prompt", text, `<a href="/prompts/${p.slug}.md">raw</a>`)}`,
    })
  );
}

// ---------- 404, robots, sitemap, static ----------
write(
  "404.html",
  page({
    path: "/404",
    title: "Not found",
    tab: "",
    description: "Nothing here.",
    body: `${hero("404", "Nothing at this address", `Try the <a href="/">skills</a> or the <a href="/prompts">prompts</a>.`)}`,
  })
);
const paths = ["/", "/prompts", ...skills.map((s) => `/${s.slug}`), ...prompts.map((p) => `/prompts/${p.slug}`)];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${site.url}${p}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
for (const f of ["style.css", "app.js", "favicon.svg", "_headers", "fonts/plex-mono-400.woff2", "fonts/plex-mono-500.woff2", "fonts/plex-mono-600.woff2", "fonts/OFL.txt"]) {
  mkdirSync(dirname(join(out, f)), { recursive: true });
  copyFileSync(join(root, "site", f), join(out, f));
}

console.log(`Built ${paths.length} pages into dist/`);

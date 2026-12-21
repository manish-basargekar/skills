// Builds skills.mnsh.me into dist/. No dependencies: node site/build.mjs
import { mkdirSync, rmSync, readFileSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { site, skills, elsewhere, prompts } from "./data.mjs";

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

// Inline markdown for short strings: `code` and **bold** only.
const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

const copyBlock = (text) =>
  `<div class="cmd"><code>${esc(text)}</code><button type="button" class="copy" data-copy="${esc(text)}">copy</button></div>`;

function page({ path, title, description, tab, body }) {
  const canonical = site.url + path;
  const fullTitle = title ? `${title} · skills.mnsh.me` : "Skills and prompts · skills.mnsh.me";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title || "Skills and prompts")}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#111111" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/plex-mono-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script src="/app.js" defer></script>
</head>
<body>
<header>
  <a class="home" href="/">skills.mnsh.me</a>
  <nav aria-label="Sections"><a href="/"${tab === "skills" ? ' aria-current="page"' : ""}>skills</a> <a href="/prompts"${tab === "prompts" ? ' aria-current="page"' : ""}>prompts</a></nav>
</header>
<main>
${body}
</main>
<footer>by <a href="${site.author.url}">${esc(site.author.name)}</a> · <a href="${site.repo}">source</a></footer>
</body>
</html>
`;
}

// ---------- Skills index ----------
const raw = (s) => `/${s.slug}/SKILL.md`;
const copyInstall = (cmd) => `<button type="button" class="copy" data-copy="${esc(cmd)}" title="${esc(cmd)}">copy install</button>`;
const expandBtn = (id) => `<button type="button" class="toggle" aria-expanded="false" aria-controls="${id}">expand</button>`;
const expandBody = (id, label, text) =>
  `<div class="file" id="${id}" hidden><div class="file-bar"><span>${label}</span><button type="button" class="copy" data-copy-from="${id}-text">copy</button></div><pre id="${id}-text">${esc(text)}</pre></div>`;
write(
  "index.html",
  page({
    path: "/",
    title: "",
    tab: "skills",
    description: "Skills and prompts I use with Claude and other agents. Free to install and copy.",
    body: `
<p class="muted">Skills I give my agents. Install, copy, change.</p>

${skills
  .map(
    (s) => `<section class="item">
<h2><a href="/${s.slug}">${esc(s.name)}</a></h2>
<p>${esc(s.summary)}</p>
<p class="muted">${copyInstall(`npx skills add ${site.repoSlug} --skill ${s.slug}`)} · ${expandBtn(`x-${s.slug}`)} · <a href="${raw(s)}">SKILL.md</a> · <a href="/${s.slug}.zip">zip</a></p>
${expandBody(`x-${s.slug}`, "SKILL.md", readFileSync(join(root, s.dir, "SKILL.md"), "utf8"))}
</section>`
  )
  .join("\n")}

<h3>From others</h3>
${elsewhere
  .map(
    (e) => `<section class="item">
<h2><a href="${e.url}">${esc(e.name)}</a> <span class="muted">by ${esc(e.by)}</span></h2>
<p>${esc(e.summary)}</p>
<p class="muted">${copyInstall(e.install)} · <a href="${e.url}">site</a></p>
</section>`
  )
  .join("\n")}

<h3>Install all of mine</h3>
${copyBlock(`npx skills add ${site.repoSlug}`)}${copyBlock(`/plugin marketplace add ${site.repoSlug}`)}
<p class="muted">The second is for Claude Code; then <code>/plugin install &lt;name&gt;@${site.marketplace}</code>.</p>`,
  })
);

// ---------- Skill pages: the SKILL.md itself, plus raw file and zip ----------
for (const s of skills) {
  const zipName = `${s.slug}.zip`;
  execFileSync("zip", ["-qr", join(out, zipName), s.slug, "-x", "*.DS_Store", "*__pycache__*"], {
    cwd: join(root, s.dir, ".."),
  });
  const md = readFileSync(join(root, s.dir, "SKILL.md"), "utf8");
  write(`${s.slug}/SKILL.md`, md);
  write(
    `${s.slug}.html`,
    page({
      path: `/${s.slug}`,
      title: s.name,
      tab: "skills",
      description: s.summary,
      body: `
<h1>${esc(s.name)}</h1>
<p>${esc(s.summary)}</p>
<p class="muted">From <a href="${s.origin.url}">${esc(s.origin.label)}</a> and the ${s.sources.length - 1} guides it cites.</p>

<h3>Install</h3>
<p class="muted">Claude Code</p>
${copyBlock(`/plugin marketplace add ${site.repoSlug}`)}${copyBlock(`/plugin install ${s.plugin}@${site.marketplace}`)}
<p class="muted">Any agent</p>
${copyBlock(`npx skills add ${site.repoSlug} --skill ${s.slug}`)}
<p class="muted">Claude apps: upload <a href="/${zipName}" download>${zipName}</a> under Skills in settings.</p>

<h3>Try</h3>
${s.tryPrompts.map((p) => copyBlock(p)).join("")}

<div class="file">
<div class="file-bar"><span>SKILL.md</span><span><a href="${raw(s)}">raw</a> · <a href="${site.repo}/tree/main/${s.dir}">all files</a> · <button type="button" class="copy" data-copy-from="file-${s.slug}">copy</button></span></div>
<pre id="file-${s.slug}">${esc(md)}</pre>
</div>

<h3>Sources</h3>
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
    description: "Prompts I reuse with Claude. Copy them as they are or make them yours.",
    body: `
<p class="muted">Longer prompts I reuse. Copy as is, or make them yours.</p>

${prompts
  .map(
    (p) => `<section class="item">
<h2><a href="/prompts/${p.slug}">${esc(p.name)}</a> <span class="muted">for ${esc(p.for)}</span></h2>
<p>${esc(p.summary)}</p>
<p class="muted"><button type="button" class="copy" data-copy-url="/prompts/${p.slug}.md">copy prompt</button> · ${expandBtn(`x-${p.slug}`)} · <a href="/prompts/${p.slug}.md">raw</a></p>
${expandBody(`x-${p.slug}`, "prompt", promptText(p))}
</section>`
  )
  .join("\n")}`,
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
<h1>${esc(p.name)}</h1>
<p>${esc(p.summary)}</p>
<ul class="notes">${p.notes.map((n) => `<li>${inline(n)}</li>`).join("")}</ul>

<div class="file">
<div class="file-bar"><span>prompt</span><span><a href="/prompts/${p.slug}.md">raw</a> · <button type="button" class="copy" data-copy-from="prompt-${p.slug}">copy</button></span></div>
<pre id="prompt-${p.slug}">${esc(text)}</pre>
</div>`,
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
    body: `<h1>Nothing here</h1><p>Try <a href="/">skills</a> or <a href="/prompts">prompts</a>.</p>`,
  })
);
const paths = ["/", "/prompts", ...skills.map((s) => `/${s.slug}`), ...prompts.map((p) => `/prompts/${p.slug}`)];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${site.url}${p}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
mkdirSync(join(out, "fonts"), { recursive: true });
for (const f of ["style.css", "app.js", "favicon.svg", "fonts/plex-mono-400.woff2", "fonts/plex-mono-500.woff2", "fonts/OFL.txt", "_headers"])
  copyFileSync(join(root, "site", f), join(out, f));

console.log(`Built ${paths.length} pages into dist/`);

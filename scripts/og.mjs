// Renders the share images (1200x630 PNG, one per page) and the apple-touch-icon into site/og/
// with headless Chrome, using the site's own fonts. Run after adding an entry: `npm run og`.
// Every image must stay under 290 KB.
import { mkdirSync, writeFileSync, copyFileSync, statSync, readdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { site, skills, prompts } from "../site/data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "site/og");
const work = join(tmpdir(), "skills-og");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const MAX = 290 * 1024;

rmSync(work, { recursive: true, force: true });
mkdirSync(join(work, "fonts"), { recursive: true });
mkdirSync(out, { recursive: true });
for (const f of ["xanh-mono.woff2", "dm-mono-400.woff2", "dm-sans.woff2"]) copyFileSync(join(root, "site/fonts", f), join(work, "fonts", f));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const install = (s) => (s.dir ? `npx skills add ${site.repoSlug} --skill ${s.slug}` : `npx skills add ${s.repo}`);

const cards = [
  { name: "index", path: "skills/", title: "Skills", sum: "Skills and prompts I hand my AI agents. Free to install, copy and change.", cmd: `npx skills add ${site.repoSlug}` },
  { name: "prompts", path: "prompts/", title: "Prompts", sum: "Longer prompts I reuse with my AI agents. Copy them as they are or make them yours." },
  ...skills.map((s) => ({ name: s.slug, path: `skills/${s.slug}`, title: s.name || s.slug, sum: s.summary, cmd: install(s) })),
  ...prompts.map((p) => ({ name: `prompt-${p.slug}`, path: `prompts/${p.slug}.md`, title: p.name, sum: p.summary })),
];

const css = `
@font-face{font-family:X;src:url(fonts/xanh-mono.woff2)}
@font-face{font-family:M;src:url(fonts/dm-mono-400.woff2)}
@font-face{font-family:S;src:url(fonts/dm-sans.woff2);font-weight:100 1000}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden;background:#121212;color:#e8e8e6}
body{display:flex;flex-direction:column;padding:64px 72px 56px;-webkit-font-smoothing:antialiased}
.top{display:flex;justify-content:space-between;font:26px/1 M;color:#8e8e89}
.top b{color:#e8e8e6;font-weight:400}
.mid{flex:1;display:flex;flex-direction:column;justify-content:center;gap:24px}
h1{font:400 92px/1.02 X;letter-spacing:-.01em;text-wrap:balance}
p{font:400 31px/1.4 S;color:#8e8e89;max-width:24em;text-wrap:pretty;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.cmd{font:24px/1 M;color:#e8e8e6;background:#1c1c1c;border:1px solid #2a2a2a;border-radius:10px;padding:20px 24px;align-self:flex-start;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cmd i{font-style:normal;color:#ffb627;margin-right:14px}
.bar{height:6px;width:120px;background:#ffb627;border-radius:3px}`;

const shoot = (file, png, w, h) =>
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    `--window-size=${w},${h}`, "--virtual-time-budget=4000", "--allow-file-access-from-files", `--screenshot=${png}`, `file://${file}`], { stdio: "ignore" });

for (const f of readdirSync(out)) rmSync(join(out, f));
for (const c of cards) {
  const html = join(work, `${c.name}.html`);
  writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>${css}</style>
<div class="top"><span>~/manish/<b>skills</b></span><span>skills.mnsh.me</span></div>
<div class="mid"><h1>${esc(c.title)}</h1><p>${esc(c.sum.split(/(?<=[.!?])\s/)[0])}</p></div>
${c.cmd ? `<div class="cmd"><i>$</i>${esc(c.cmd)}</div>` : `<div class="bar"></div>`}`);
  const png = join(out, `${c.name}.png`);
  shoot(html, png, 1200, 630);
  const kb = statSync(png).size / 1024;
  if (kb * 1024 > MAX) throw new Error(`${c.name}.png is ${kb.toFixed(0)} KB, over 290 KB`);
  console.log(`og/${c.name}.png  ${kb.toFixed(0)} KB`);
}

// apple-touch-icon: the favicon drawn at 180px
copyFileSync(join(root, "site/favicon.svg"), join(work, "favicon.svg"));
const icon = join(work, "icon.html");
writeFileSync(icon, `<!doctype html><style>*{margin:0}html,body{width:180px;height:180px;overflow:hidden;background:#1b1b1b}img{display:block;width:180px;height:180px}</style><img src="favicon.svg">`);
shoot(icon, join(out, "apple-touch-icon.png"), 180, 180);
console.log(`og/apple-touch-icon.png  ${(statSync(join(out, "apple-touch-icon.png")).size / 1024).toFixed(0)} KB`);

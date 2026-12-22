# skills

Skills and prompts I use with Claude and other agents. Browse them at **[skills.mnsh.me](https://skills.mnsh.me)**.

## Skills

| Skill | What it does |
|---|---|
| [url-design](plugins/url-design/skills/url-design/SKILL.md) | Design, review and fix URLs so they're short, readable, hackable, shareable and permanent. Includes a URL and sitemap linter. |
| [ui-foundations](plugins/ui-foundations/skills/ui-foundations/SKILL.md) | A CSS reset, a token system for type, spacing and radii, and the interface rules from Vercel's and Rauno Freiberg's guidelines, merged. |

| [launch-check](plugins/launch-check/skills/launch-check/SKILL.md) | Check a site before or right after launch: share cards, titles, 404s, placeholder leftovers, mobile and exposed keys. Includes a crawler that needs nothing installed. |
| [tuning-panels](plugins/tuning-panels/skills/tuning-panels/SKILL.md) | Add a live tuning panel (sliders, colours, springs, presets) to a prototype, sketch or app, with Tweakpane, DialKit or Toolcraft. |
| [proto](https://github.com/manish-basargekar/proto) | HTML prototypes with Claude and Codex: asks until the brief is clear, follows your brand, keeps every version. Lives in its own repo; listed in this marketplace. |

Also listed on the site, from other people:
[Emil Kowalski's skills](https://aiforui.dev/skills) (`emilkowalski/skills`),
[Luis Bizarro's creative-development](https://github.com/bizarro/skills) (`bizarro/skills`),
[GSAP's](https://github.com/greensock/gsap-skills) (`greensock/gsap-skills`),
[Remotion's](https://github.com/remotion-dev/skills) (`remotion-dev/skills`) and
[Vercel's](https://github.com/vercel-labs/agent-skills) (`vercel-labs/agent-skills`).

### Install

Into any agent (Claude Code, Codex, Cursor, Gemini CLI, OpenCode and others), with the [skills CLI](https://skills.sh):

```
npx skills add manish-basargekar/skills
```

Or download a skill's zip from [skills.mnsh.me](https://skills.mnsh.me) and unzip it into your agent's skills folder.

Claude Code users can also add the repo as a plugin marketplace: `/plugin marketplace add manish-basargekar/skills`, then `/plugin install url-design@mnsh`, `ui-foundations@mnsh`, `launch-check@mnsh`, `tuning-panels@mnsh` or `proto@mnsh`.

## Prompts

| Prompt | For |
|---|---|
| [What should I automate?](prompts/find-automations.md) | Claude Code. Mines your own history for automations, skills and small tools worth building. |
| [Faster web fonts](prompts/optimize-web-fonts.md) | Any agent. Subsets and splits a site's web fonts without changing a pixel. From [Shu Ding](https://x.com/shuding/status/2115855028737200211). |

## Layout

```
.claude-plugin/marketplace.json     plugin marketplace "mnsh"
plugins/<name>/                     one plugin per skill
  .claude-plugin/plugin.json
  skills/<name>/SKILL.md            the skill (plus references/, scripts/)
prompts/<slug>.md                   prompts, as plain text
site/                               skills.mnsh.me: data.mjs lists everything, build.mjs renders it as a file-tree reader
```

Add a skill or prompt: write it, add an entry in `site/data.mjs` (and `marketplace.json` for a skill), then `npm run deploy`.

After adding an entry to `site/data.mjs`, run `npm run og` (share images, needs Chrome) and then `npm run deploy`.

MIT licensed. Xanh Mono, DM Mono and DM Sans are under the SIL Open Font License (`site/fonts/OFL-*.txt`); icons are [Lucide](https://lucide.dev) (ISC, `site/icons/LICENSE.txt`).

// Everything listed on skills.mnsh.me. Add an entry here, run `npm run deploy`.
// Slugs follow the url-design skill: lowercase, hyphens, one or two words.

export const site = {
  url: "https://skills.mnsh.me",
  repo: "https://github.com/manish-basargekar/skills",
  repoSlug: "manish-basargekar/skills",
  author: { name: "Manish", url: "https://mnsh.me" },
};

// Skills. `dir` = a skill in this repo. `repo` = one that lives in another repo (`textUrl` fetches
// its SKILL.md at build time, `text` is written here). `name` is what the tree and lists show.
export const skills = [
  {
    slug: "url-design",
    name: "URL design",
    dir: "plugins/url-design/skills/url-design",
    added: "2026-12-21",
    summary: "Makes your agent design URLs that are short, readable, hackable, shareable and permanent, and lint the ones you already have.",
  },
  {
    slug: "ui-foundations",
    name: "UI foundations",
    dir: "plugins/ui-foundations/skills/ui-foundations",
    added: "2026-12-21",
    summary: "My CSS reset, a token system for type, spacing and radii, and the interface rules from Vercel's and Rauno Freiberg's guidelines, merged.",
  },
  {
    slug: "proto",
    name: "proto",
    repo: "manish-basargekar/proto",
    url: "https://proto.mnsh.me",
    textUrl: "https://raw.githubusercontent.com/manish-basargekar/proto/main/skills/proto/SKILL.md",
    mineElsewhere: true,
    added: "2026-12-21",
    summary: "Describe a prototype to Claude or Codex. It asks what it needs, builds it on your brand, keeps every version and gives you a zip to share.",
  },
  {
    slug: "emil-kowalski",
    name: "Emil's UI skills",
    repo: "emilkowalski/skills",
    url: "https://aiforui.dev/skills",
    added: "2026-12-21",
    summary: "23 skills by Emil Kowalski that teach agents interface craft: animation, gestures, mobile polish and performance. Not mine; I use them every week.",
    text: `# Emil Kowalski's skills

Free skills that teach agents interface craft: animation, gestures,
mobile polish, performance, and reviewing what you built.
By Emil Kowalski, design engineer.

Catalogue:  https://aiforui.dev/skills
Source:     https://github.com/emilkowalski/skills

Install all of them:
  npx skills add emilkowalski/skills

Or one:
  npx skills add emilkowalski/skills --skill emil-design-eng

## Before you build
- animation-vocabulary
- pick-ui-library
- ui-research
- prototype
- ask-emil

## Building the interface
- emil-design-eng        the main one
- animate
- choreograph
- gestures
- mobile-native

## Refining and reviewing
- animation-performance
- break-ui
- fix-layout-shift
- interrupt-ui
- review-animations

## Looking at the whole app
- find-animation-opportunities
- improve-animations
- remove-animations

## Other
- animate-expo
- apple-design
- ask-sonner
- learn-taste
- write-swift

Why it's here: these are the skills I reach for most when building
UI. My own prototyping setup started as a fork of his prototype skill.
`,
  },
];

// Prompts. `file` is the prompt text, also served raw at /prompts/<slug>.md.
export const prompts = [
  {
    slug: "find-automations",
    name: "What should I automate?",
    file: "prompts/find-automations.md",
    added: "2026-12-21",
    for: "Claude Code",
    summary: "Reads your Claude Code history, transcripts and setup, and ranks what's worth turning into automations, skills, CLAUDE.md lines or small tools. Builds nothing until you pick.",
  },
];

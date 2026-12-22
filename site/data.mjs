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
    slug: "launch-check",
    name: "Launch check",
    dir: "plugins/launch-check/skills/launch-check",
    added: "2026-12-21",
    summary: "Checks a site before people see it: share cards, titles, 404s, placeholder leftovers, mobile, exposed keys. Ranks fixes by what people notice first.",
  },
  {
    slug: "tuning-panels",
    name: "Tuning panels",
    dir: "plugins/tuning-panels/skills/tuning-panels",
    added: "2026-12-21",
    summary: "Gives a prototype, sketch or app a live panel of sliders, colours and springs, so you tune values by feel. Tweakpane, DialKit or Toolcraft.",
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
  {
    slug: "luis-bizarro",
    name: "Luis's creative dev",
    repo: "bizarro/skills",
    url: "https://bizar.ro",
    textUrl: "https://raw.githubusercontent.com/bizarro/skills/main/skills/creative-development/SKILL.md",
    added: "2026-12-21",
    summary: "Luis Bizarro's opinions on building animated, award-style sites: WebGL, OGL vs Three.js, page transitions, smooth scroll and sound.",
  },
  {
    slug: "gsap",
    name: "GSAP skills",
    repo: "greensock/gsap-skills",
    url: "https://gsap.com",
    added: "2026-12-21",
    summary: "GreenSock's official 8 skills, so agents write GSAP the way its authors do: tweens, timelines, ScrollTrigger, plugins, React cleanup and performance.",
    text: `# GSAP skills

GreenSock's official skills. They teach an agent to use GSAP correctly:
the right API, the common patterns, cleanup, and plugin setup.

Source:  https://github.com/greensock/gsap-skills

Install all of them:
  npx skills add greensock/gsap-skills

Or one:
  npx skills add greensock/gsap-skills --skill gsap-scrolltrigger

## The skills
- gsap-core            to(), from(), easing, stagger, matchMedia, reduced motion
- gsap-timeline        sequencing, the position parameter, nesting, playback
- gsap-scrolltrigger   scroll-linked animation, pinning, scrub
- gsap-plugins         Flip, Draggable, SplitText, ScrollSmoother, SVG, CustomEase
- gsap-react           useGSAP, refs, gsap.context(), cleanup on unmount
- gsap-frameworks      Vue, Nuxt, Svelte, SvelteKit lifecycles and cleanup
- gsap-performance     transforms over layout, batching, will-change
- gsap-utils           clamp, mapRange, interpolate, snap, wrap, pipe

Why it's here: when a piece needs a timeline or scroll-driven motion,
GSAP is what I reach for, and these stop the agent guessing at the API.
`,
  },
  {
    slug: "remotion",
    name: "Remotion skills",
    repo: "remotion-dev/skills",
    url: "https://www.remotion.dev",
    added: "2026-12-21",
    summary: "Remotion's official 14 skills for making videos in React: create, animate, caption, preview in Studio and render.",
    text: `# Remotion skills

Remotion's official skills, for making videos with React code.
Start with remotion-best-practices: it routes to the rest.

Source:  https://github.com/remotion-dev/skills

Install all of them:
  npx skills add remotion-dev/skills

Or one:
  npx skills add remotion-dev/skills --skill remotion-best-practices

## Start here
- remotion-best-practices   router for all the others
- remotion-create           start a new video project
- remotion-docs             search the Remotion docs

## Making the video
- remotion-markup           content, animation and effects
- remotion-interactivity    markup that stays editable in Studio
- remotion-elements         ready-made titles, backgrounds, charts
- remotion-captions         transcribe, show and animate captions
- remotion-maps             animated maps
- remotion-multimedia       working with media files (Mediabunny)

## Previewing and shipping
- remotion-studio           preview in Remotion Studio
- remotion-render           export the video
- remotion-saas             build an app on top of Remotion
- remotion-upgrade          upgrade Remotion and its packages
- remotion-license          licensing questions and checkout

Why it's here: I make product films and brand pieces in Remotion,
and these keep the agent on current APIs.
`,
  },
  {
    slug: "vercel",
    name: "Vercel's skills",
    repo: "vercel-labs/agent-skills",
    url: "https://vercel.com",
    added: "2026-12-21",
    summary: "Vercel's official 9 skills: React and Next.js performance, composition patterns, view transitions, the web interface guidelines review, and deploying.",
    text: `# Vercel's skills

Vercel's official collection. The React and design ones are useful
on any host; the deploy ones are for Vercel.

Source:  https://github.com/vercel-labs/agent-skills

Install all of them:
  npx skills add vercel-labs/agent-skills

Or one:
  npx skills add vercel-labs/agent-skills --skill web-design-guidelines

## Writing React
- vercel-react-best-practices     React and Next.js performance rules
- vercel-composition-patterns     compound components, no boolean-prop sprawl
- vercel-react-view-transitions   page and element transitions with <ViewTransition>
- vercel-react-native-skills      React Native and Expo performance

## Reviewing
- web-design-guidelines           checks UI code against Vercel's interface guidelines
- writing-guidelines              Vercel's writing rules

## Shipping on Vercel
- deploy-to-vercel                deploy and get a link
- vercel-cli-with-tokens          the CLI with access tokens
- vercel-optimize                 cost and speed, from real metrics

Why it's here: web-design-guidelines is the reviewer I pair with
ui-foundations, and the React rules catch real performance bugs.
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
    summary: "Reads your Claude Code history and setup, and ranks what's worth turning into automations, skills or small tools. Builds nothing until you pick.",
  },
  {
    slug: "optimize-web-fonts",
    name: "Faster web fonts",
    file: "prompts/optimize-web-fonts.md",
    added: "2026-12-22",
    for: "any agent",
    summary: "Subsets and splits a site's web fonts to cut bytes without changing a pixel, and proves it with before/after pixel diffs.",
    url: "https://x.com/shuding/status/2115855028737200211",
    urlLabel: "Shu Ding on X",
  },
];

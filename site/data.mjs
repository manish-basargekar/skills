// Everything listed on skills.mnsh.me. Add an entry here, run `npm run build`.
// Slugs follow the url-design skill: lowercase, hyphens, one or two words.

export const site = {
  url: "https://skills.mnsh.me",
  repo: "https://github.com/manish-basargekar/skills",
  repoSlug: "manish-basargekar/skills",
  marketplace: "mnsh",
  author: { name: "Manish", url: "https://mnsh.me" },
};

// Skills I wrote. `dir` is the skill folder inside the repo.
export const skills = [
  {
    slug: "url-design",
    name: "URL design",
    dir: "plugins/url-design/skills/url-design",
    plugin: "url-design",
    added: "2026-12-21",
    summary:
      "Makes your agent design URLs that are short, readable, hackable, shareable and permanent, and lint the ones you already have.",
    origin: {
      label: "UX Guidelines for Better URL Design",
      url: "https://smart-interface-design-patterns.com/articles/ux-guidelines-for-better-url-design/",
    },
    covers: [
      "Slugs: which words, how many, stop words, verb stems, the standard short forms (/about, /faq, /press)",
      "Hierarchy: few levels, every parent path works, structure follows users, not the org chart",
      "Query parameters for filters, search, sort and pagination: naming, order, empties, canonicals, crawl traps",
      "Fragments and SPA routing, addressable app state, Post/Redirect/Get, multi-step form URLs",
      "Languages, dates, trailing slashes, www and https, one canonical URL per page",
      "Permanence: redirects, never reusing a URL, short aliases for print and talks",
      "Domains and file names, and a policy template to write into your project",
      "A linter for URL lists and sitemaps (Python, no dependencies) that exits non-zero in CI",
    ],
    tryPrompts: [
      "Review the URLs in our sitemap and propose fixes with redirects",
      "Design the route structure for a docs site with versions and languages",
      "What should the URL be for this blog post?",
      "Put the filter and sort state of this table into the URL",
    ],
    sources: [
      ["Smart Interface Design Patterns: UX Guidelines for Better URL Design", "https://smart-interface-design-patterns.com/articles/ux-guidelines-for-better-url-design/"],
      ["Google Search Central: URL structure best practices", "https://developers.google.com/search/docs/crawling-indexing/url-structure"],
      ["Queensland Government: URL design guidelines", "https://www.forgov.qld.gov.au/information-and-communication-technology/communication-and-publishing/website-and-digital-publishing/website-standards-guidelines-and-templates/url-design-guidelines"],
      ["Queensland Government: URL design checklist", "https://www.forgov.qld.gov.au/information-and-communication-technology/communication-and-publishing/website-and-digital-publishing/website-standards-guidelines-and-templates/url-design-guidelines/url-design-checklist"],
      ["VA.gov Design System: URL standards", "https://design.va.gov/ia/ia-standards/url-standards/"],
      ["EU Publications Office: Web guide, URLs", "https://op.europa.eu/en/web/webguide/urls"],
      ["USDA FPAC Design System: URLs and filenames", "https://usda-fsa.github.io/fsa-design-system/guides/content/urls-and-filenames.html"],
      ["Semrush: What is a URL?", "https://www.semrush.com/blog/what-is-a-url/"],
      ["Jason Morehead: Your Website's URLs Can and Should Be Beautiful", "https://opus.ing/posts/your-websites-urls-can-should-be-beautiful"],
      ["Michael Soriano: The Hidden UX of URLs", "https://michaelsoriano.com/the-hidden-ux-mastering-url-design-for-better-user-experience/"],
    ],
  },
];

// Other people's skills I use and recommend.
export const elsewhere = [
  {
    name: "AI Skills for UI",
    by: "Emil Kowalski",
    url: "https://aiforui.dev/skills",
    summary:
      "Free skills that teach agents interface craft: animation, gestures, mobile polish, performance, and reviewing what you built.",
    install: "npx skills@latest add emilkowalski/skills",
  },
];

// Prompts. `file` is the prompt text, served raw at /prompts/<slug>.md too.
export const prompts = [
  {
    slug: "find-automations",
    name: "What should I automate?",
    file: "prompts/find-automations.md",
    added: "2026-12-21",
    for: "Claude Code",
    summary:
      "Reads your own Claude Code history, transcripts and setup, and ranks what's worth turning into automations, skills, CLAUDE.md lines or small tools, with evidence from your history. Builds nothing until you pick.",
    notes: [
      "Run it in Claude Code from your home folder, so it can read ~/.claude.",
      "Everything stays local: the prompt tells it not to send your history anywhere.",
      "Works best after a few weeks of use, when there are patterns to find.",
    ],
  },
];

# skills

Skills and prompts I use with Claude and other agents. Browse them at **[skills.mnsh.me](https://skills.mnsh.me)**.

## Skills

| Skill | What it does |
|---|---|
| [url-design](plugins/url-design/skills/url-design/SKILL.md) | Design, review and fix URLs so they're short, readable, hackable, shareable and permanent. Rules merged from ten guides, plus a URL and sitemap linter. |

### Install

Claude Code, as plugins:

```
/plugin marketplace add manish-basargekar/skills
/plugin install url-design@mnsh
```

Any agent (Claude Code, Cursor, Codex and others), with the [skills CLI](https://skills.sh):

```
npx skills add manish-basargekar/skills
```

Claude apps: download `url-design.zip` from [skills.mnsh.me/url-design](https://skills.mnsh.me/url-design) and upload it under Skills in settings.

## Prompts

| Prompt | For |
|---|---|
| [What should I automate?](prompts/find-automations.md) | Claude Code. Mines your own history for automations, skills and small tools worth building. |

## Layout

```
.claude-plugin/marketplace.json     plugin marketplace "mnsh"
plugins/<name>/                     one plugin per skill
  .claude-plugin/plugin.json
  skills/<name>/SKILL.md            the skill (plus references/, scripts/)
prompts/<slug>.md                   prompts, as plain text
site/                               skills.mnsh.me: data.mjs lists everything, build.mjs renders it
```

Add a skill or prompt: write it, add an entry in `site/data.mjs` (and `marketplace.json` for a skill), then `npm run deploy`.

MIT licensed. IBM Plex Mono is under the SIL Open Font License (`site/fonts/OFL.txt`).

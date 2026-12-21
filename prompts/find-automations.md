Go through how I've used Claude Code and find what's worth building or automating for me personally.

**Where to look**
- `~/.claude/history.jsonl`: every prompt I've typed
- `~/.claude/projects/*/`: full session transcripts (.jsonl), plus any memory files
- `~/.claude/skills/`, `~/.claude/settings.json`, `~/.claude/CLAUDE.md`: what I already have set up
- Any project folders the sessions point to, if you need more context

Read locally only. Don't send any of this to outside services.

**What to look for**
- Tasks I've asked for more than once, especially the same prompt worded differently
- Multi-step workflows I walk Claude through by hand every time
- Things I check or monitor over and over (prices, statuses, builds, inboxes, files)
- Corrections I keep repeating ("no, do it like X"), which point to missing instructions or skills
- Places where I wait, copy-paste, or switch between apps

**What to suggest, in this order**
1. **Automations**: scheduled jobs, hooks or scripts that remove a repeated task entirely
2. **Skills**: reusable instructions for workflows I repeat, each with a name and trigger description
3. **CLAUDE.md / memory additions**: preferences I keep restating
4. **Personal Mac menu bar apps or small tools**: just for me, no product ambitions

**For each suggestion give**
- What it is, in one line
- Evidence: how often it came up, with 1–2 example prompts or dates from my history
- Time or annoyance saved (rough is fine)
- Build effort: S / M / L
- How it fits with what I already have, so you don't suggest duplicates

**Output**
Start with the top 5 ranked by payoff ÷ effort, then the full list grouped by type. Skip generic ideas that aren't backed by my actual history. If something is only a weak pattern (seen once or twice), label it that way.
Then ask which ones I want built, and don't build anything until I pick.

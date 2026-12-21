---
name: ui-foundations
description: Manish's foundations for any web UI — his CSS reset, a token system (type scale, 4px spacing scale, line heights, radii, font roles) and the interface rules from Vercel's Web Interface Guidelines and Rauno Freiberg's Web Interface Guidelines, merged and de-conflicted. Use when starting a site or page, writing or refactoring CSS, setting up or fixing a type/spacing/font-size scale, "make a proper scale", replacing magic numbers with tokens, refining UI polish (focus, hover, hit targets, typography, motion), or when asked what the system is for fonts or spacing. For a pure compliance review of existing files, the web-design-guidelines skill is the reviewer; this skill is the builder.
---

# UI foundations

Three sources, one system:

- **Reset**: github.com/manish-basargekar/css-reset (Manish's own, used in all his projects). Adapted copy: `references/reset.css`.
- **Vercel Web Interface Guidelines**: vercel.com/design/guidelines. Condensed: `references/vercel-guidelines.md`.
- **Rauno's Web Interface Guidelines**: interfaces.rauno.me. Condensed: `references/rauno-interfaces.md`.

Plain CSS with custom properties is the default. Do not introduce Tailwind or a CSS framework into a project that doesn't already use one; if the project uses Tailwind, put the same scales in its theme instead of `:root`.

## 1. The reset

Start every stylesheet with `references/reset.css`. It is Manish's reset with three changes, each for a reason in the guidelines:

- `outline:none` on form controls is dropped. Both guides require a visible focus state; the reset adds one `:focus-visible` ring instead.
- `height:100%` on `html, body` is dropped; it breaks sticky footers and `min-height` layouts. Use `min-height:100dvh` on the app shell where needed.
- Added `text-size-adjust:100%` (Rauno, iOS landscape), `scroll-margin-top` on `[id]` (Vercel, anchored headings) and `text-wrap:pretty` on paragraphs (Vercel, widows and orphans).

`*{margin:0;padding:0}` is kept on purpose: it means every gap on the page comes from the scale. The cost is that rendered Markdown loses its default spacing, so give prose elements (`p, ul, ol, blockquote, pre, figure, table, hr, h1-h3`) explicit bottom margins from the scale, and `ul, ol` an explicit `padding-left`.

## 2. Tokens

Put every value in `:root`, next to the colour tokens. Template (adjust the numbers to the design, keep the shape):

```css
:root{
 /* Font roles: pages use roles, not families, so the split can change in one line */
 --font-text:var(--serif);   /* what you read: body, headings, notes */
 --font-ui:var(--sans);      /* what you scan or press: nav, tabs, buttons, dates, captions */
 --mono:ui-monospace,Menlo,Consolas,monospace;

 /* Type scale: about 8-9 steps, named by size, commented with their job */
 --fs-2xs:11px; --fs-xs:12px; --fs-sm:13px; --fs-md:14px; --fs-lg:15px;
 --fs-base:17px; --fs-xl:20px; --fs-2xl:24px;
 --fs-3xl:clamp(34px,5vw,42px);   /* headings go fluid with clamp(), not breakpoints */
 --lh-none:1; --lh-tight:1.15; --lh-snug:1.3; --lh-ui:1.4; --lh-normal:1.5; --lh-body:1.6;
 --track-tight:-.02em; --track-snug:-.01em; --track-caps:.06em;

 /* Space: --space-N = N x 4px. Only define the steps the design uses. */
 --space-1:4px; --space-2:8px; --space-3:12px; --space-4:16px; --space-5:20px; --space-6:24px;
 --space-8:32px; --space-10:40px; --space-12:48px; --space-14:56px; --space-18:72px; --space-30:120px;

 --radius-sm:6px; --radius-md:8px; --radius-lg:12px; --radius-full:999px;
 --measure:600px;   /* text column */
 --ease:.15s ease;
}
```

Rules:

- **Use a token, never a raw value.** Negative space is `calc(-1 * var(--space-4))`.
- **Allowed literals**, and only these: hairlines and nudges under 4px (1px borders, 2-3px gaps); optical alignments, each with a `/* optical: why */` comment (Vercel: "adjust ±1px when perception beats geometry"); the geometry of drawn objects (illustrations, a CSS bookshelf, a device mockup); media-query breakpoints.
- **Write the system down** in a comment at the top of the stylesheet: the font-role rule, the scale rule, the allowed literals. A system that lives only in the values is not a system.
- **Font roles beat font families.** Rules say `var(--font-ui)`, never `var(--sans)`, never a named font like `Georgia`.
- **Swapping a font means re-checking the scale.** Fonts with the same px size differ in x-height (Inter is about 0.55 of the size, Source Sans 3 about 0.49), so a smaller-x-height face reads a step smaller. Move that role's sizes up a step rather than adding off-scale values, and compare screenshots. Wider faces also rewrap text, so check headings and the lead at phone width.
- **A display face with a small x-height** (EB Garamond is 0.405 of its size, Inter 0.546) looks a size smaller beside a sans. Set `font-size-adjust` (e.g. `.45`) on the display role instead of raising every heading token; it also normalises the fallback font. Serif-for-display over a sans body is far easier to get right than a serif body with sans UI.
- **Check the licence before using a font.** A font that is only installed on some systems (Iowan Old Style ships with macOS and iOS but is a commercial Bitstream face) can be named in a font stack but not self-hosted, and every other device falls back to something else. For a template other people deploy, use OFL fonts (e.g. Source Serif 4 + Source Sans 3, Literata, Inter) and self-host them.
  - "Free" is not "free to redistribute". Fontshare's ITF Free Font License allows self-hosting on your own site but forbids putting the files in a repository or template that others deploy; there, load it from Fontshare's API or pick an OFL font. Read the licence file in the download, not the marketing page.
  - System fonts (Georgia, Palatino) cost nothing to name in a stack but can't be self-hosted, and Android and Linux lack them. Pair one with a metric-compatible OFL fallback that is self-hosted after it (Georgia → Gelasio): browsers only download a webfont when they actually use it, so Mac and Windows never fetch it.
  - Georgia has only regular and bold, so 500–600 weights render as its bold.
  - For San Francisco on Apple devices, use `-apple-system, BlinkMacSystemFont` before the fallback, never `system-ui`: `system-ui` is also Segoe UI on Windows and Roboto on Android, so the fallback would never be reached. Canvas `measureText` doesn't resolve `-apple-system`; measure through `system-ui` on a Mac.
  - A system font can lead the stack with a self-hosted OFL fallback after it (Iowan Old Style → EB Garamond). Don't preload the fallback, or devices that have the system font download it anyway. Pair it with `font-size-adjust` so both faces render at the same x-height and wrap the same.
- **Self-host fonts** (e.g. `@fontsource-variable/inter`) so the site builds and serves without a third party. Preload the one Latin file used above the fold, importing it as a URL so the hash matches the stylesheet's (`import f from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url"` then `<link rel="preload" href={f} as="font" type="font/woff2" crossorigin>`). Use only the `wght` axis unless another is needed.

## 3. Moving an existing stylesheet onto a scale

1. **Audit first.** Tally the values in use so the scale is fitted to the design, not invented:
   ```sh
   grep -oE "font-size:[0-9.]+px|font:[^;}]*[0-9.]+px" site.css | grep -oE "[0-9.]+px" | sort -n | uniq -c
   grep -oE "(margin|padding|gap)[a-z-]*:[^;}]*" site.css | grep -oE "[0-9.]+px" | sort -n | uniq -c
   ```
2. **Fit the scale.** Keep the values used most; merge near-duplicates (11.5 into 11, 19/21 into 20, 13 into 12, 22 into 24, 44 into 48). Turn breakpoint-only size overrides into one `clamp()`.
3. **Screenshot before.** Full-page at desktop (1280) and phone (390), every page type, light scheme, after `document.fonts.ready`. If the Playwright MCP browser is locked, install `playwright` in the scratchpad and script it; headless Chrome's CLI can't go below 500px wide.
4. **Map every declaration** with exact-match replacements that assert each match is found once, so nothing is silently skipped.
5. **List what's left** with the audit grep. Each remaining literal must fall under the allowed list above, or get a token.
6. **Screenshot after and compare side by side** (put both PNGs in one HTML page and screenshot it). Expect 1-4px shifts; investigate anything bigger. Check computed styles for the key elements (body, h1 at both widths, a nav link's padding).
7. **Watch for specificity bugs** the comparison exposes, e.g. `.essay h2` overriding `.footnotes h2` because it comes later in the file.

## 4. Interface rules that matter while writing CSS and markup

The full lists are in the references. These come up on almost every page:

**Typography**
- `-webkit-font-smoothing:antialiased` and `text-rendering:optimizeLegibility` on body (both guides; in the reset).
- `font-variant-numeric:tabular-nums` on dates, counts, prices, timers, tables.
- No weights under 400. Medium headings look best at 500-600.
- Font weight never changes on hover or selected state (layout shift).
- Use the real characters: `…` not `...`, curly quotes, `&nbsp;` between number and unit (`10&nbsp;MB`).
- `text-wrap:balance` on headings, `text-wrap:pretty` on paragraphs.

**Interaction**
- Visible focus on everything: `:focus-visible`, not `:focus`. The reset's ring uses `outline` with an offset. Rauno suggests `box-shadow` because old browsers didn't round outlines; current browsers do, and `outline` survives Windows forced-colors mode, which strips `box-shadow`.
- Hover styles go inside `@media (hover:hover)` so they don't stick on touch.
- Hit targets at least 24px (44px on mobile). No dead zones between items in a list or menu: remove the `gap` and grow each item's padding instead.
- `touch-action:manipulation` on custom controls (no double-tap zoom delay). `user-select:none` on the inside of controls.
- Inputs are at least 16px on mobile (iOS zoom). Don't autofocus on touch.
- Links are `<a>`; actions are `<button>`. Deep-link state (tabs, filters) in the URL.
- Interactive states increase contrast over the rest state.

**Motion**
- Interaction transitions 200ms or less. Never `transition:all`; list properties.
- Animate `transform` and `opacity` only. Animation size matches the trigger: dialogs fade in and scale from about 0.8, never from 0; buttons press to about 0.96, not 0.8.
- Honor `prefers-reduced-motion`. Theme switches don't animate.

**Layout and page**
- Let the browser size things (flex, grid, intrinsic). Respect safe areas.
- `<meta name="theme-color">` per colour scheme; `color-scheme` on `:root`.
- Set explicit image dimensions (no layout shift). Lazy-load below the fold.
- Every state is designed: empty, sparse, dense, error, very long content.

## 5. Where the sources disagree

| Topic | Vercel | Rauno | Use |
|---|---|---|---|
| Focus ring | `:focus-visible` ring | `box-shadow`, not outline | `outline` + offset (rounds in current browsers, survives forced colors) |
| `autocomplete` | Set it, with meaningful `name` | Disable it most of the time | On for identity, address and login fields; off for codes, search and one-off fields |
| `spellcheck` | Off for emails, codes, usernames | Off most of the time | Off for those fields, on for prose |
| Submit button | Keep enabled until in flight; don't pre-disable | Disable after submission | Same thing: enabled until submitted, then disabled with a spinner |
| Copy style | Title Case, `&`, second person | (none) | Vercel's house style. Follow the project's own voice; only the universal rules above apply. |

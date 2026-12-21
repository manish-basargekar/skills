# Vercel Web Interface Guidelines (condensed)

Source: https://vercel.com/design/guidelines, read 7 Oct 2026. Re-fetch if a rule looks out of date.

## Interactions
- Keyboard works everywhere; flows follow WAI-ARIA Authoring Practices.
- Visible focus ring on every focusable element; `:focus-visible` over `:focus`. Sticky elements never cover the focused item.
- Manage focus: traps in modals, move focus per WAI-ARIA patterns.
- Visual and hit targets match; if the visual is under 24px, expand the hit target to at least 24px (44px on mobile).
- Inputs at least 16px on mobile, or iOS Safari zooms.
- Never disable browser zoom. Never block paste.
- Inputs keep focus and value through hydration.
- Loading buttons show an indicator and keep their label. Show-delay ~150–300ms, minimum visible ~300–500ms, to avoid flicker.
- State lives in the URL (share, refresh, Back/Forward): filters, tabs, pagination, expanded panels.
- Optimistic updates; roll back with an error on failure.
- Labels for further input or progress end in an ellipsis: "Rename…", "Saving…".
- Destructive actions need confirmation or an Undo window.
- `touch-action:manipulation` on controls; set `-webkit-tap-highlight-color` to match the design.
- Tooltips: delay the first in a group, no delay for its neighbours.
- `overscroll-behavior:contain` in modals and drawers. Desktop only: `overscroll-behavior:none` on `<html>` inside `@media (pointer:fine)`.
- Back/Forward restores scroll position.
- Autofocus a single primary input on desktop; rarely on mobile.
- No dead zones: if part of a control looks interactive, it is.
- While dragging: disable text selection and set `inert` on the rest.
- Every gesture has a tap/click and keyboard alternative.
- Links are `<a>`/`<Link>`, never `<button>` or `<div>`.
- Async updates announced with polite `aria-live`.
- Keyboard shortcuts are locale-aware and show platform symbols.

## Animations
- Honor `prefers-reduced-motion`.
- Prefer CSS, then the Web Animations API, then JS libraries.
- Animate `transform` and `opacity`; avoid properties that reflow or repaint.
- Animate only to explain cause and effect, or for deliberate delight.
- Easing fits what changes (size, distance, trigger).
- Animations can be interrupted by input.
- No autoplay except muted, non-essential loops; over 5s needs pause/stop.
- `transform-origin` where the motion physically starts.
- Never `transition:all`.
- SVG: transform a `<g>` wrapper with `transform-box:fill-box; transform-origin:center`.

## Layout
- Optical alignment: ±1px when perception beats geometry.
- Every element aligns deliberately: grid, baseline, edge or optical centre.
- Balance text and icon lockups (weight, size, spacing, colour).
- Check mobile, laptop and ultra-wide (zoom to 50%).
- Respect safe areas (`env(safe-area-inset-*)`).
- No unnecessary scrollbars (test with macOS "Show scroll bars: Always").
- Let the browser size things: flex, grid, intrinsic; don't measure in JS.

## Content
- Inline help before tooltips.
- Skeletons mirror the final content exactly.
- `<title>` reflects the current context.
- No dead ends: every screen has a next step or a way back.
- Design every state: empty, sparse, dense, error.
- Curly quotes; `…` not `...`.
- Tidy widows and orphans.
- `font-variant-numeric:tabular-nums` for numbers that are compared.
- Don't rely on colour alone; add text.
- Icons have text labels or `aria-label`; icon-only buttons are named.
- Visual layouts may hide labels, but accessible names still exist.
- `scroll-margin-top` on headings that are linked to.
- Layouts survive short, average and very long user content.
- Format dates, numbers and currency for the user's locale; detect language from `Accept-Language`/`navigator.languages`, never IP.
- `translate="no"` on brand names, code and identifiers.
- Native elements before ARIA. Hierarchical headings and a skip link.
- Captions and transcripts for media.
- `&nbsp;` for glued terms (`10&nbsp;MB`, `⌘&nbsp;K`); `&#x2060;` for no space.

## Forms
- Enter submits a single input; in a textarea, ⌘/Ctrl+Enter submits.
- Every control has a `<label>`; clicking the label focuses the control.
- Keep submit enabled until the request starts; then disable, show a spinner, use an idempotency key. Don't pre-disable it.
- Don't block typing; validate and explain instead.
- Checkbox/radio and its label share one hit target.
- Errors next to the field; on submit, focus the first error.
- `autocomplete` and meaningful `name` for autofill. Spellcheck off for emails, codes, usernames.
- Correct `type` and `inputmode`.
- Placeholders end in an ellipsis and show an example value or pattern.
- Warn before leaving with unsaved changes.
- Work with password managers and pasted 2FA codes; don't trigger them on non-auth fields.
- Trim input values.
- Set `background-color` and `color` on native `<select>` (Windows dark mode).

## Performance
- Test iOS Low Power Mode and macOS Safari; profile with extensions off and CPU/network throttled.
- Minimise re-renders and layout work; batch reads and writes.
- Mutations (POST/PATCH/DELETE) under 500ms.
- Prefer uncontrolled inputs.
- Virtualise large lists or use `content-visibility:auto`.
- Preload only above-the-fold images; lazy-load the rest; explicit dimensions.
- `<link rel="preconnect">` to asset origins.
- Preload critical fonts; subset with `unicode-range`; limit variable axes.
- Long tasks go to Web Workers.
- `<video autoplay muted loop playsinline>` over GIF.

## Design
- Layered shadows (ambient + direct, at least two).
- Borders plus shadows; semi-transparent borders for crisp edges.
- Nested radii: child ≤ parent, concentric.
- On tinted backgrounds, tint borders, shadows and text toward the same hue.
- Colour-blind-safe chart palettes. Prefer APCA for contrast.
- `:hover`, `:active`, `:focus` have more contrast than rest.
- `<meta name="theme-color">` matches the background; `color-scheme:dark` in dark themes.
- Animate a wrapper rather than scaling text; `translateZ(0)` if artefacts persist.
- Avoid gradient banding with CSS masks fading to dark; use background images.

## Copywriting (Vercel house style; apply only if the project shares it)
- Active voice, second person, action-oriented, few words, consistent nouns.
- Title Case for headings and buttons (sentence case on marketing pages); `&` over "and".
- Numerals for counts; a space between number and unit; currency with 0 or 2 decimals, never mixed.
- Positive framing; errors say how to fix it; specific labels ("Save API Key", not "Continue").

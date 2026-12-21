# Rauno Freiberg's Web Interface Guidelines (condensed)

Source: https://interfaces.rauno.me, read 7 Oct 2026. See SKILL.md section 5 for where it disagrees with Vercel's list.

## Interactivity
- Clicking a label focuses its input.
- Wrap inputs in a `<form>` so Enter submits.
- Correct input `type` (`password`, `email`…).
- Use HTML validation (`required`) where it fits.
- Input prefix/suffix icons sit absolutely over the input with padding, and clicking them focuses the input.
- Toggles take effect immediately, no confirmation.
- Disable buttons after submission to avoid duplicate requests.
- `user-select:none` on the inner content of interactive elements.
- Decorative layers (glows, gradients) get `pointer-events:none`.
- No dead areas between items in a list: grow their padding instead of using gaps.

## Typography
- `-webkit-font-smoothing:antialiased` and `text-rendering:optimizeLegibility`.
- Subset fonts to the content and languages used.
- Weight never changes on hover or selected state.
- No weights below 400. Medium headings: 500–600.
- Fluid sizes with `clamp()`, e.g. `clamp(48px, 5vw, 72px)` for a heading.
- `font-variant-numeric:tabular-nums` in tables, timers, anywhere numbers shouldn't shift.
- `-webkit-text-size-adjust:100%` to stop iOS landscape resizing.

## Motion
- Switching theme triggers no transitions.
- Interaction animations 200ms or less.
- Size matches the trigger: dialogs fade and scale from ~0.8 (not 0); button press ~0.96 (not 0.8).
- No animation for right-click menus, adding/removing list items, or hovering trivial buttons.
- Pause looping animations when off screen.
- `scroll-behavior:smooth` for in-page anchors, with an offset.

## Touch
- Hover styles inside `@media (hover:hover)`.
- Inputs at least 16px (iOS zoom).
- No autofocus on touch devices.
- `muted playsinline` on autoplaying `<video>`.
- `touch-action:none` on custom pan/zoom components.
- If you remove the iOS tap highlight (`-webkit-tap-highlight-color:rgba(0,0,0,0)`), replace it with something.

## Optimisations
- Large `blur()` in `filter`/`backdrop-filter` is slow.
- Scaling and blurring filled rectangles bands; use radial gradients.
- `transform:translateZ(0)` sparingly for struggling animations.
- Toggle `will-change` only for the duration of a heavy scroll animation.
- Too many autoplaying videos choke iOS; pause or unmount off-screen ones.
- For real-time values, write to the DOM through refs instead of re-rendering.
- Adapt to the device's hardware and network.

## Accessibility
- No tooltips on disabled buttons.
- Focus rings with `box-shadow` (not outline). Superseded: see SKILL.md section 5.
- ↑/↓ moves through a sequential list; ⌘+Backspace deletes an item.
- Dropdown menus open on `mousedown`, not `click`.
- SVG favicon with a `<style>` that follows `prefers-color-scheme`.
- Icon-only controls have `aria-label`.
- Hover tooltips contain nothing interactive.
- Images are `<img>` (screen readers, right-click copy).
- HTML illustrations get an `aria-label` instead of exposing their DOM.
- Gradient text unsets the gradient in `::selection`.
- Nested menus use a "prediction cone" so diagonal pointer moves don't close them.

## Design
- Optimistic local updates, rolled back with feedback on error.
- Auth redirects happen on the server, before the client loads.
- Style `::selection`.
- Feedback sits next to its trigger: an inline checkmark after copy, not a toast; highlight the inputs that failed.
- Empty states prompt creating the first item, optionally from templates.

---
name: tuning-panels
description: Add a live config/tuning panel (sliders, colours, toggles, springs, easing curves, presets) to a prototype, a small tool, a creative-coding sketch or a running app, using Tweakpane, DialKit or Toolcraft. Use when building a small tool or prototype whose values should be tweakable live, when the user says "add a config panel", "tweak panel", "dials", "knobs", "controls", "let me play with the values", or names Tweakpane, DialKit, Toolcraft, dat.gui, lil-gui or Leva.
---

# Tuning panels

The user's default kit for live controls in small tools and prototypes: **Tweakpane**, **DialKit** and **Toolcraft**. Pick one by where the code lives; don't reach for dat.gui, lil-gui or Leva unless the project already uses them.

Versions below were checked on npm on 2026-11-22. Pin exact versions in URLs and package.json; check `npm view <pkg> version` before a new project if a few months have passed.

## Which one

| Situation | Use | Why |
| --- | --- | --- |
| Self-contained `.html` prototype, vanilla JS, canvas/WebGL/three.js sketch, small single-file tool | **Tweakpane** | One ESM import from a CDN, no build, no deps; FPS graph and monitors for render loops |
| Inside a React / Next.js / Svelte / Vue / Solid app; tuning motion (springs, easing) or comparing saved versions of a UI | **DialKit** | Values come back from a hook as plain data; spring/easing editor; version thumbnails; "Copy" hands the values back to the code |
| Building a real design tool: canvas + layers + toolbar + timeline/keyframes + a controls panel | **Toolcraft** | A scaffold that generates owned component code into the project, not a library you import |

A plain HTML prototype that's specifically about motion feel can also use DialKit's vanilla build (spring and easing editors Tweakpane lacks).

## Tweakpane 4 (cocopon, MIT) — `tweakpane@4.0.5`

Docs: https://tweakpane.github.io/docs/ · v4 is **ESM only** (`<script type="module">`, so a file using it must be served over http, not opened via file://).

```html
<script type="module">
  import {Pane} from 'https://cdn.jsdelivr.net/npm/tweakpane@4.0.5/dist/tweakpane.min.js';
  import * as Essentials from 'https://cdn.jsdelivr.net/npm/@tweakpane/plugin-essentials@0.2.1/dist/tweakpane-plugin-essentials.min.js';

  const P = {radius: 24, speed: 1, tint: '#a78bfa', glow: true, mode: 'calm', offset: {x: 0, y: 0}};

  const pane = new Pane({title: 'Tune', expanded: true});      // {container: el} to place it
  pane.registerPlugin(Essentials);

  pane.addBinding(P, 'radius', {min: 0, max: 64, step: 1});    // slider (min/max)
  pane.addBinding(P, 'tint');                                   // colour from a hex string
  pane.addBinding(P, 'glow');                                   // checkbox
  pane.addBinding(P, 'mode', {options: {Calm: 'calm', Wild: 'wild'}}); // list
  pane.addBinding(P, 'offset', {x: {min: -100, max: 100}, y: {min: -100, max: 100}}); // 2D point pad

  const motion = pane.addFolder({title: 'Motion', expanded: false});
  motion.addBinding(P, 'speed', {min: 0, max: 4});

  const fps = pane.addBlade({view: 'fpsgraph', label: 'fps'});  // Essentials; fps.begin()/fps.end() around each frame
  pane.addBinding(P, 'speed', {readonly: true, view: 'graph', min: 0, max: 4}); // monitor

  pane.on('change', () => render());                            // or binding.on('change', ev => ev.value)
  pane.addButton({title: 'Copy values'}).on('click', () =>
    navigator.clipboard.writeText(JSON.stringify(P, null, 2)));
</script>
```

- State: `pane.exportState()` / `pane.importState(state)`; save to `localStorage` in try/catch for a "remember my last values" tool.
- Changed `P` from code? Call `pane.refresh()`; Tweakpane doesn't watch the object.
- Separator: `pane.addBlade({view: 'separator'})`. Tabs: `pane.addTab({pages: [{title: 'A'}, {title: 'B'}]})`.
- Essentials also gives `cubicbezier`, `interval` (range slider), `buttongrid`, `radiogrid`. Camerakit (`@tweakpane/plugin-camerakit`) gives camera-style rings/wheels.
- **v3 snippets break on v4**: `addInput`→`addBinding`, `addMonitor`→`addBinding({readonly: true})`, `addSeparator`→`addBlade({view: 'separator'})`, `exportPreset/importPreset`→`exportState/importState`, global `Tweakpane.Pane`→`import {Pane}`.

## DialKit (Josh Puckett, MIT) — `dialkit@2.2.1`

Repo/docs: https://github.com/joshpuckett/dialkit (full reference in `docs/reference.md`). Adapters: React (`dialkit`, needs `motion`), Solid (`dialkit/solid`, needs `motion`), Svelte (`dialkit/svelte`), Vue (`dialkit/vue`, needs `motion motion-v`), vanilla (`dialkit/vanilla`, no deps).

React / Next.js (App Router: in a `"use client"` component):

```tsx
import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";

const v = useDialKit("Card", {
  radius: [24, 0, 64],                 // [default, min, max, step?] → slider
  accent: "#a78bfa",                   // colour (hex, rgb, hsl, oklch, P3)
  visible: true,                       // toggle
  layout: { type: "select", options: ["stack", "grid"] },
  pos: { type: "pad" },                // XY pad → {x, y}
  enter: { type: "spring", visualDuration: 0.3, bounce: 0.2 }, // → Motion transition
  ease: { type: "easing", duration: 0.25, ease: [0.23, 1, 0.32, 1] },
  replay: { type: "action" },          // button → onAction("replay")
  shadow: { blur: [12, 0, 40], _collapsed: true },              // folder
}, { id: "card", persist: true, onAction: (p) => p === "replay" && replay() });

// once, in the layout:
<DialRoot position="top-right" theme="system" />   // mode="inline" to sit inside a container
```

Self-contained HTML (vanilla global build; classic script, works from file://):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/dialkit@2.2.1/dist/vanilla/styles.css">
<script src="https://cdn.jsdelivr.net/npm/dialkit@2.2.1/dist/vanilla/browser.global.js"></script>
<script>
  const root = DialKit.createDialRoot();
  const kit = DialKit.createDialKit("Card", { radius: [24, 0, 64] });
  kit.subscribe(v => { card.style.borderRadius = v.radius + "px"; }); // runs now + on change
</script>
```

- Code-side control: `useDialKitController` (React/Vue) / `createDialKitController` (Solid/Svelte); vanilla's `createDialKit` already is one: `setValue`, `setValues`, `resetValues`, `getValues`.
- **Save version** snapshots the page as a thumbnail; flip between versions to compare. **Copy** puts the values plus apply-instructions on the clipboard: ask the user to paste it back, then bake the numbers into the code as constants.
- Framework roots are **hidden in production builds** unless `productionEnabled`; vanilla roots show by default. `persist: true` uses `localStorage` (`dialkit:<id>`).

## Toolcraft (Pixel Point, MIT) — `@pixel-point/toolcraft@0.0.26`

Site: https://toolcraft.sh/ · components: https://toolcraft.sh/components. An agent-oriented starter kit for building custom design apps: canvas, toolbar, layers, timeline, keyframes, and a controls panel with rich inputs (slider, range, segmented, colour, palette, gradient, curves, channel mixer, font picker, vector, anchor grid, orientation gizmo, image/file/model upload, settings save/restore).

- Start one with `npx @pixel-point/toolcraft create`; the code is generated into the project and owned there (edit it directly). It ships its own agent skills: read what it generates before building on it.
- It's a whole app scaffold, early (0.0.x). Use it when the user wants a real tool (a poster maker, a pattern generator, an image effect app), not for a panel on a one-off prototype; there it's Tweakpane or DialKit.

## Rules for any panel

1. **Panel is chrome.** Don't restyle it to the project; keep it out of the way of the thing being judged (top-right by default; bottom-centre is the `prototype` skill's picker).
2. **Expose the few values that matter**, named in the user's terms ("bounce", "glow"), with sane ranges and a step; group the rest in a collapsed folder.
3. **Defaults are the current best guess**, so the page looks right before anyone touches a slider.
4. **Close the loop:** give a way to get values out (Tweakpane button that copies JSON; DialKit's Copy), and when the user settles, write them into the code as constants and say which.
5. **Never ship a panel to production**: gate it behind a dev flag, `?tune` query param, or DialKit's default production hiding.
6. Theme: Tweakpane is dark by default; DialKit follows `theme="system"`. Fine for a prototype; don't fight it.

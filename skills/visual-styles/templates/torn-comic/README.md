# Torn Comic — procedural panels, mascot, and vertical timeline

A self-contained 1080 × 1920 hand-torn comic style with seeded rough paper edges, layered panels, a code-drawn star mascot, a page-tear transition, animated panel reflow, and a timeline that turns from a straight row into steps for the vertical screen. The three-scene, 12-second example follows a fictional paper-boat club.

## Approved-script precondition

Use a production copy only after the film's script has been approved through `lingban-video-director`. Knowledge/opinion films require an approved article; other original films require an approved continuous script. Complete storyboard approval before production visuals or voiceover. This template supplies visuals only and does not approve copy, generate narration, or run TTS.

## Files and configuration

`index.html` contains all CSS, drawing code, and `canvas#stage`; `config.js` loads first and sets `window.STYLE_CONFIG`. No build, package, external font, network request, or required media asset is used.

- `duration`: total seconds; the example is 12. Keep scene timing contiguous.
- `seed`: fixes torn edges, paper fibers, panel-line variation, and mascot detail.
- `timeline[]`: `label`, `note`, and `color` for each milestone. The `timeline` scene reflows these from a row into steps.
- `scenes[]`: `start`, `end`, `kind` (`panels`, `reflow`, or `timeline`), `section`, `title`, `subtitle`, `panels`, and optional `mascot`.
- `mascot`: `[x, y, scale, pose]`; poses are `wave`, `point`, or `idle`. The timeline scene computes mascot position automatically and accepts `timelineAt` for reflow timing.
- `panels[]`: `heading`, `body`, `color`, procedural `icon`, scene-local `at`, `from`, and `to`.
- `from` and `to`: `[x, y, width, height]` rectangles in output pixels. The renderer interpolates between them; this is the main reflow control. Keep text panels inside x=60–1020 and y=350–1450.
- `icon`: `sketch`, `boat`, `test`, `tools`, or `share`. All icons are drawn with canvas paths, not image assets.
- `colors`: background, paper, ink, muted text, mascot rose, and paper accent palette.
- `brand.text`: exact default `AuraMate 灵伴`; `brand.mark` is the preview fallback letter.
- `brand.logo`: optional local image path relative to `index.html`; loaded during `STYLE.ready`. Absolute paths and URLs are rejected.
- `disclaimer`: persistent bottom safe-area text.

The default `A` badge is an example placeholder, not the official logo. Production must provide the approved official logo through `brand.logo` and retain the exact brand text and a production-appropriate disclaimer. The repository supplies `assets/brand/auramate-logo-official-1024.jpg`; copy that file into the production project and use a relative path.

## Renderer contract

```js
window.STYLE = {
  width: 1080,
  height: 1920,
  outputWidth: 1080,
  outputHeight: 1920,
  duration: 12,
  ready: Promise,
  render: async function (t) { /* draws t seconds to #stage */ }
};
```

Await `STYLE.ready`, then await `render(t)` for each frame. Readiness includes font samples, `document.fonts.ready`, optional logo loading, procedural paper generation, and the initial frame. Each render resets canvas state and redraws from config and `t`; no animation loop, wall-clock input, or unseeded randomness is used.

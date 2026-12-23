# Metro — procedural route and milestone map

A self-contained 1080 × 1920 transit-map style with configurable polylines, rounded route corners, interchanges, timed train travel, stop states, numeric milestone plaques, route labels, a live journey display, and interpolated camera moves. The three-scene, 12-second example maps a fictional paper-boat club; values are illustrative counts, not benchmarks.

## Approved-script precondition

Use a production copy only after the film's script has been approved through `lingban-video-director`. Knowledge/opinion films require an approved article; other original films require an approved continuous script. Complete storyboard approval before production visuals or voiceover. Verify any real values independently; the template does not approve copy, generate narration, or run TTS.

## Files and configuration

`index.html` contains all CSS, drawing code, and `canvas#stage`; `config.js` loads first and sets `window.STYLE_CONFIG`. No build, package, external font, network request, or required media asset is used.

- `duration`: total seconds; the example is 12. Keep scene timing contiguous.
- `seed`: fixes subtle map speckles and station-label variations.
- `text`: `network`, `next`, `complete`, and `upcoming` interface labels.
- `routes[]`: `id`, `name`, `color`, zero-based `scene`, `labelAt`, `labelOffset`, `points`, and `stops`.
- `labelAt`: route-name anchor as progress from 0 to 1; `labelOffset` is its `[x, y]` displacement. Choose different anchors at shared junctions. Route tags and visible station cards are clamped to the map safe area and shifted to avoid label collisions.
- `points`: ordered `[x, y]` world coordinates. Routes may share a point to form an interchange. Corners are rounded procedurally.
- `stops[]`: `progress` from 0 to 1 along the route, `label`, numeric `value`, `unit`, label `offset` `[x, y]`, and optional `milestone`. A stop lights when the train reaches its progress; milestone stops emit a brief ring.
- `scenes[]`: `start`, `end`, `kind` (`journey` or `overview`), `route` ID, `title`, `subtitle`, and `camera`.
- `camera.from` and `camera.to`: `[x, y, zoom]` world-space camera keyframes. Each scene interpolates between them and eases from the preceding scene's camera.
- `colors`: paper, ink, grid, river, panel, and supporting colors; route colors live on each route.
- `brand.text`: exact default `AuraMate 灵伴`; `brand.mark` is the preview fallback letter.
- `brand.logo`: optional local image path relative to `index.html`; loaded during `STYLE.ready`. Absolute paths and URLs are rejected.
- `disclaimer`: persistent bottom safe-area text.

The default `A` badge is an example placeholder, not the official logo. Production must provide the approved official logo through `brand.logo` and retain the exact brand text and a production-appropriate disclaimer. The repository supplies `assets/brand/auramate-logo-official-1024.jpg`; copy it into the production project and use a relative path.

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

Await `STYLE.ready`, then await `render(t)` for each frame. Readiness includes font samples, `document.fonts.ready`, optional logo loading, route-length calculation, and the initial frame. Each render resets canvas state and redraws from config and `t`; no animation loop, wall-clock input, or unseeded randomness is used.

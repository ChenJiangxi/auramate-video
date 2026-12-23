# Pixel visual template

A self-contained game-like contest rendered on a 270 × 480 low-resolution canvas. Hard-edged text and shapes, ordered dithering, pixel robots, score bars, panels, projectiles, and fixed scanlines are enlarged to 1080 × 1920 with nearest-neighbor sampling. The three-scene, 12-second example uses fictional Node A and Node B; all scores are illustrative, not measured claims.

## Before production use

Use this template only after the film's script has been approved through the applicable video workflow. Do not turn an unapproved brief into narration, scenes, or a production render. This template supplies visuals only; it does not approve a script, supply voiceover, or run TTS.

## Files and use

- `index.html` contains all CSS and JavaScript, the low-resolution renderer, and the output `<canvas id="stage" width="1080" height="1920">` element.
- `config.js` loads before the inline renderer and sets `window.STYLE_CONFIG`.
- Open `index.html` directly or embed both files in an existing frame renderer. There is no build step, package install, server, network request, external font, image, or media dependency.

Edit `config.js` to replace the example:

- `duration` is the film length in seconds. The example is 12 seconds.
- `scenes` contains three timed scenes. `start` and `end` are absolute seconds; keep them ordered and cover the duration. `kind` accepts `battle` or `final`; `arena` selects a palette from `colors.arenas`.
- `text`, scene titles, and scene dialog contain the interface and editorial copy.
- `data.teams`, `initialScores`, and `events` drive the scores, bars, attacks, floating point labels, and dialog updates. An event adds `points` to the zero-based `team` index at `at` seconds.
- `data.rounds` supplies the round indicators and final round recap. Keep its values consistent with the events in the matching scene. The example rounds sum to Node A 19 and Node B 16.
- `data.scoreMax` sets the top bar scale. `resultAt` controls the final result overlay. `seed` fixes stars, particles, and other decorative variation.
- `colors` controls the shared palette and the three arena palettes. Scanlines use a fixed row pattern and the configured `scanline` color.
- `brand.text` and `disclaimer` are drawn on every frame in the safe areas. `brand.logo` is optional: set it to a local relative image path such as `assets/official-logo.jpg`, and the image loads during `STYLE.ready` and is drawn beside the brand text. Absolute paths and network URLs are rejected.

The default A badge is an example-only placeholder, not the official logo. Production must supply the approved official logo through `brand.logo` and keep the brand text and disclaimer readable. The repository provides it at `assets/brand/auramate-logo-official-1024.jpg`; copy that file into your project and use a relative path.

## Renderer contract

`index.html` exposes:

```js
window.STYLE = {
  width: 270,
  height: 480,
  outputWidth: 1080,
  outputHeight: 1920,
  pixelated: true,
  duration: 12,
  ready: Promise,
  render: async function (t) { /* draws t seconds to #stage */ }
};
```

Wait for `await window.STYLE.ready` (which resolves after `document.fonts.ready`), then call `await window.STYLE.render(t)` for each desired time. Each scene frame is fully redrawn from the config and `t`, then copied to `#stage` at exactly 4× with smoothing disabled. Scene labels use hard pixels and are at least 8 low-resolution pixels high. The brand and disclaimer are then drawn as output-resolution overlays with readable system CJK fonts, so they are not degraded by the low-resolution scene upscale. There is no animation loop, wall-clock input, or unseeded randomness. Frame capture and encoding belong to the host renderer, not this template.

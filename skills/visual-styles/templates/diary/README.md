# Diary — procedural writing desk

A self-contained 1080 × 1920 canvas style with a seeded wooden desk, an open cloth-bound notebook, paper fibers and ruled lines, a moving fountain pen, progressive handwriting, a spreading water tear, and a slow camera pull-back. The three-scene, 12-second example is a fictional gardening diary, not narration or a factual record.

## Approved-script precondition

Use a production copy only after the film's script has been approved through `lingban-video-director`. Knowledge/opinion films require an approved article; other original films require an approved continuous script. Complete storyboard approval before production visuals or voiceover. This template supplies visuals only and does not approve copy, generate narration, or run TTS.

## Files and configuration

`index.html` contains all CSS, drawing code, and `canvas#stage`; `config.js` loads first and sets `window.STYLE_CONFIG`. Open the HTML directly or pass the pair to the canvas renderer. No build, package, external font, network request, or required media asset is used.

- `duration`: total seconds; the example is 12. Keep scene timing contiguous through the final second.
- `seed`: fixes desk grain, paper fibers, small handwriting variations, and tear edges.
- `scenes[]`: `start`, `end`, `kind`, `date`, `title`, `note`, `camera`, and `lines`.
- `kind`: `write`, `tear`, or `close`. All kinds support writing; `tear` enables the configured water drop and `close` favors a resting pen and wider camera.
- `camera`: `zoom0`, `zoom1`, and `rotation` in radians. Camera motion interpolates within the scene.
- `lines[]`: visible `text`, scene-local `at`, writing `duration`, `size`, and optional `emphasis`. Keep lines short enough for the right page; the renderer reduces oversized type to a minimum.
- `tear`: scene-local `at`, page-space `x`, `y`, and maximum `radius`. The drop darkens and blurs nearby ink, spreads a seeded irregular wet edge, and retains a brief highlight.
- `colors`: desk, cover, paper, ink, rules, accent, ribbon, and lamp palette.
- `brand.text`: exact default `AuraMate 灵伴`; `brand.mark` is the preview fallback letter.
- `brand.logo`: optional local image path relative to `index.html`, such as `assets/official-logo.png`. It loads during `STYLE.ready`; absolute paths and URLs are rejected.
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

Await `window.STYLE.ready`, then await `render(t)` for each frame. Readiness includes actual font-sample loading, `document.fonts.ready`, optional logo loading, procedural texture generation, and the initial frame. Every render resets canvas state and redraws solely from config and `t`; there is no animation loop, wall-clock input, or unseeded randomness.

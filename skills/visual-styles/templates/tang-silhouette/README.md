# Tang Silhouette — procedural palace document journey

A self-contained 1080 × 1920 Tang-inspired silhouette style with layered palace roofs, opening gates, robed court figures, a moving scroll, a receiving seal, and a final gate-to-archive path map. The three-scene, 12-second example is a fictional archive-request tale and a generic visual recipe, not a historical reconstruction or copied scene.

## Approved-script precondition

Use a production copy only after the film's script has been approved through `lingban-video-director`. Knowledge/opinion films require an approved article; other original films require an approved continuous script. Complete storyboard approval before production visuals or voiceover. This template supplies visuals only and does not approve copy, generate narration, or run TTS.

## Files and configuration

`index.html` contains all CSS, drawing code, and `canvas#stage`; `config.js` loads first and sets `window.STYLE_CONFIG`. No build, package, external font, network request, or required media asset is used.

- `duration`: total seconds; the example is 12. Keep scene timing contiguous.
- `seed`: fixes paper grain, cloud detail, and distant silhouette variation.
- `document.title`, `shortLabel`, and `sealText`: fictional scroll copy and receiving stamp.
- `documentPath.points`: ordered `[x, y]` points for the final document journey.
- `documentPath.stops[]`: `label` and gate center `x`; the three stops share the map's gate height.
- `scenes[]`: `start`, `end`, `kind` (`exterior`, `court`, or `map`), `title`, `subtitle`, `camera`, and scene-local `actionAt`.
- `camera`: `zoom0`, `zoom1`, and horizontal `drift` in pixels.
- `colors`: dusk sky, light, distant silhouettes, ink, robes, seal red, gold, paper, and clouds.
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

Await `STYLE.ready`, then await `render(t)` for each frame. Readiness includes font samples, `document.fonts.ready`, optional logo loading, paper-grain generation, and the initial frame. Each render resets canvas state and redraws from config and `t`; no animation loop, wall-clock input, or unseeded randomness is used.

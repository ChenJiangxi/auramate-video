# Ink Chibi — procedural scholar, scroll, and K-line

A self-contained 1080 × 1920 ink-wash style with seeded rice paper, layered procedural mountains, drifting cloud lines, a large-headed scholar, an opening scroll, progressive handwritten notes, and a config-driven candlestick chart. The three-scene, 12-second example uses a fictional scholar and imaginary practice-index values, not historical narration, financial data, or benchmark claims.

## Approved-script precondition

Use a production copy only after the film's script has been approved through `lingban-video-director`. Knowledge/opinion films require an approved article; other original films require an approved continuous script. Complete storyboard approval before production visuals or voiceover. This template supplies visuals only and does not approve copy, generate narration, or run TTS.

## Files and configuration

`index.html` contains all CSS, drawing code, and `canvas#stage`; `config.js` loads first and sets `window.STYLE_CONFIG`. No build, package, external font, network request, or required media asset is used.

- `duration`: total seconds; the example is 12. Keep scene timing contiguous.
- `seed`: fixes rice-paper fibers, mountain ridges, ink speckles, and scholar-line variation.
- `scholar.robe` and `trim`: procedural scholar costume colors.
- `scroll.title` and `lines[]`: heading and three progressive notes shown by the `scroll` scene.
- `chart.title` and `unit`: chart labels.
- `chart.min` and `max`: vertical scale; all candle values must lie inside this range.
- `chart.candles[]`: `label`, `open`, `high`, `low`, and `close`. Wicks span low to high; bodies span open to close; rising and falling colors come from `colors.up` and `down`.
- `scenes[]`: `start`, `end`, `kind` (`landscape`, `scroll`, or `chart`), `title`, `subtitle`, and scene-local `actionAt`.
- `colors`: rice paper, ink, wash, mist, seal red, gold, rising/falling candles, and cloud lines.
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

Await `STYLE.ready`, then await `render(t)` for each frame. Readiness includes font samples, `document.fonts.ready`, optional logo loading, procedural landscape generation, and the initial frame. Each render resets canvas state and redraws from config and `t`; no animation loop, wall-clock input, or unseeded randomness is used.

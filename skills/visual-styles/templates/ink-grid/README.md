# Ink Grid — procedural graph, rings, and matrix

A self-contained 1080 × 1920 dark information-graphics style with a seeded technical grid, weighted node graph, animated concentric value rings, orbiting points, a heat matrix, and row-sum bars calculated from the same data. The three-scene, 12-second example uses fictional workshop exercise data and makes no measured claims.

## Approved-script precondition

Use a production copy only after the film's script has been approved through `lingban-video-director`. Knowledge/opinion films require an approved article; other original films require an approved continuous script. Complete storyboard approval before production visuals or voiceover. Verify real data independently; this template does not approve copy, generate narration, or run TTS.

## Files and configuration

`index.html` contains all CSS, drawing code, and `canvas#stage`; `config.js` loads first and sets `window.STYLE_CONFIG`. No build, package, external font, network request, or required media asset is used.

- `duration`: total seconds; the example is 12. Keep scene timing contiguous.
- `seed`: fixes background dust and small graphic variations.
- `data.graph.nodes[]`: `id`, `label`, normalized `x`, `y` (0–1), and numeric `value` shown inside the node.
- `data.graph.edges[]`: node IDs `from`, `to`, and numeric `weight` controlling line width and opacity.
- `data.rings.title`: ring-panel label.
- `data.rings.items[]`: `label`, `value`, and positive `max`; each item becomes one animated concentric arc and one legend row.
- `data.matrix.title`: matrix-panel label.
- `rowLabels` and `columnLabels`: equal the matrix row and column counts.
- `values`: numeric rows. `max` sets the heat scale; row sums and bars are derived from these values.
- `scenes[]`: `start`, `end`, `kind` (`graph`, `rings`, or `matrix`), `kicker`, `title`, and `note`.
- `colors`: background, grid, ivory ink, muted labels, gold, cyan, coral, and violet.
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

Await `STYLE.ready`, then await `render(t)` for each frame. Readiness includes font samples, `document.fonts.ready`, optional logo loading, background generation, and the initial frame. Each render resets canvas state and redraws from config and `t`; no animation loop, wall-clock input, or unseeded randomness is used.

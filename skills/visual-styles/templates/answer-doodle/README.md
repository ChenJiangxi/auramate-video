# Answer Doodle — procedural practice sheet

A self-contained 1080 × 1920 answer-sheet style with printed registration marks, teal form rules, timed graphite oval fills, a moving pencil, red checks and corrections, progressive circles and handwritten notes, and procedural margin doodles. The three-scene, 12-second example follows a fictional paper-boat club and is not an assessment or benchmark.

## Approved-script precondition

Use a production copy only after the film's script has been approved through `lingban-video-director`. Knowledge/opinion films require an approved article; other original films require an approved continuous script. Complete storyboard approval before production visuals or voiceover. This template supplies visuals only and does not approve copy, generate narration, or run TTS.

## Files and configuration

`index.html` contains all CSS, drawing code, and `canvas#stage`; `config.js` loads first and sets `window.STYLE_CONFIG`. No build, package, external font, network request, or required media asset is used.

- `duration`: total seconds; the example is 12. Keep scene timing contiguous.
- `seed`: fixes paper flecks, pencil fill texture, and doodle variation.
- `text`: sheet-level `sheet`, `candidate`, `instruction`, `corrected`, `reviewed`, and `summary` labels.
- `scenes[]`: `start`, `end`, `kind`, `section`, `title`, and optional `doodles` and `note`.
- `kind`: `solve`, `review`, or `summary`. Solve and review show options; review can correct a different selected answer. Summary shows `summaryRows`.
- `prompt`: the question shown above the options.
- `options`: two to four short answer strings. `selected` and `correct` are zero-based option indexes.
- `fillAt`: scene-local second when the selected oval begins filling.
- `reviewAt`: scene-local second when red review begins. A wrong selected answer is crossed and the correct option is circled; a correct selection receives a check.
- `note`: red handwritten annotation on solve/review scenes, or the closing note on a summary scene.
- `summaryRows[]`: `label`, `answer`, and `note` for the review log.
- `doodles[]`: `type` (`star`, `bulb`, or `rocket`), canvas `x`, `y`, `scale`, and scene-local reveal `at`.
- `colors`: paper, background, graphite, teal, yellow, red, and supporting tones.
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

Await `STYLE.ready`, then await `render(t)` for each frame. Readiness includes font samples, `document.fonts.ready`, optional logo loading, and procedural paper generation. Each render resets canvas state and draws a complete deterministic frame from config and `t`, without an animation loop, wall-clock input, or unseeded randomness.

# Paper — procedural annotated working document

A self-contained 1080 × 1920 academic-paper style: a seeded printed page on a cool desk, document sections, an abstract and keywords, a config-driven bar chart, translucent highlighter strokes, red handwritten margin notes and arrows, moving pens, and camera moves between page regions. The three-scene, 12-second example is explicitly fictional and uses invented session counts, not research or benchmark claims.

## Approved-script precondition

Use a production copy only after the film's script has been approved through `lingban-video-director`. Knowledge/opinion films require an approved article; other original films require an approved continuous script. Complete storyboard approval before production visuals or voiceover. Verify any real data independently; the template does not approve copy, supply evidence, generate narration, or run TTS.

## Files and configuration

`index.html` contains all CSS, drawing code, and `canvas#stage`; `config.js` loads first and sets `window.STYLE_CONFIG`. No build, package, external font, network request, or required media asset is used.

- `duration`: total seconds; the example is 12. Keep scene timing contiguous.
- `seed`: fixes paper grain, fibers, page-edge variation, and pen-stroke irregularity.
- `document.journal`, `title`, `subtitle`, `authors`: page header and title block.
- `document.abstract` and `keywords`: abstract panel and keyword line.
- `document.sections[]`: two objects with `heading` and `body`, laid out as sections 1 and 2.
- `document.chart`: `title`, `caption`, positive `max`, global `revealAt`, and `values[]` (`label`, numeric `value`). Bars grow from zero at `revealAt`; the chart is illustrative unless replaced with verified data.
- `document.conclusion`: `heading` and `body` for the final section.
- `scenes[]`: `start`, `end`, `kind`, `title`, `camera`, `highlights`, and `annotations`. `kind` accepts `overview`, `chart`, or `notes` as an editorial label; camera and events determine the actual view.
- `camera`: page-space center `x`, `y`, `zoom`, and `rotation` in radians. Scene changes interpolate from the previous camera.
- `highlights[]`: `target`, scene-local `at`, and `duration`. Targets are `title`, `abstract`, `section0`, `section1`, `chart`, or `conclusion`.
- `annotations[]`: `target`, scene-local `at`, `text`, and note displacement `dx`, `dy` in page coordinates. A red arrow connects the target to the note.
- `colors`: desk, paper, ink, highlighter, red pen, chart, and sticky-note palette.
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

Await `STYLE.ready`, then await `render(t)` for each frame. Readiness includes font samples, `document.fonts.ready`, optional logo loading, page and texture generation, and the initial frame. Each render resets canvas state and redraws from config and `t`; no animation loop, wall-clock input, or unseeded randomness is used.

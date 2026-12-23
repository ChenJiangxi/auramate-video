# Dossier — procedural investigation board

A self-contained 1080 × 1920 investigation-file style with a seeded wooden desk, kraft envelope and opening flap, typed report fields, distressed stamps, landing evidence cards, procedural abstract photos, a cork board, pins, and animated red-yarn links. The three-scene, 12-second example is a fictional missing garden-key case with no real people, events, or claims.

## Approved-script precondition

Use a production copy only after the film's script has been approved through `lingban-video-director`. Knowledge/opinion films require an approved article; other original films require an approved continuous script. Complete storyboard approval before production visuals or voiceover. This template supplies visuals only and does not approve copy, generate narration, or run TTS.

## Files and configuration

`index.html` contains all CSS, drawing code, and `canvas#stage`; `config.js` loads first and sets `window.STYLE_CONFIG`. No build, package, external font, network request, or required media asset is used.

- `duration`: total seconds; the example is 12. Keep scene timing contiguous.
- `seed`: fixes wood grain, paper flecks, stamp distress, photo detail, and card variation.
- `caseFile`: `id`, `title`, `subject`, `status`, `stamp`, `conclusion`, and `reportFields[]` (`label`, `value`).
- `evidence[]`: `id`, `title`, `value`, `caption`, procedural `kind` (`key`, `thread`, or `map`), global reveal `at`, board center `board` `[x, y]`, and `rotation` in radians.
- `links[]`: evidence IDs `from`, `to`, and global reveal `at`. Links draw as curved red yarn between board pins.
- `scenes[]`: `start`, `end`, `kind` (`report`, `evidence`, or `board`), `title`, and `camera`.
- `camera`: `zoom0`, `zoom1`, and focus `x`, `y`. The report scene also accepts scene-local `stampAt`.
- `colors`: desk, report paper, kraft envelope, cork, ink, red string, pen, tape, and photo-mount tones.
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

Await `STYLE.ready`, then await `render(t)` for each frame. Readiness includes font samples, `document.fonts.ready`, optional logo loading, procedural textures and evidence photos, and the initial frame. Each render resets canvas state and redraws from config and `t`; no animation loop, wall-clock input, or unseeded randomness is used.

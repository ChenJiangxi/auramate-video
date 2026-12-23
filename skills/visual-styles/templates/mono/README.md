# Mono — procedural ivory engraving template

A self-contained 1080 × 1920 canvas style: a black ground, warm-ivory fine-line procedural plates, bottom-up reveals, engraved hatching, hairlines, moving dots and flow relationships, serif character reveals, restrained camera drift, deterministic grain, and persistent branding.

## Use a copy

Copy the whole directory, then edit the copied `config.js`. Do not use this illustrative configuration as production narration.

**Precondition:** original video text must first complete the approved-script workflow in `lingban-video-director`. Knowledge/opinion films need an approved article; other original films need an approved continuous script. Approve the script and storyboard before adapting this template or producing voiceover.

`index.html` loads `config.js` and contains all CSS and rendering JavaScript. Open it directly or supply the pair to an existing canvas renderer. There is no package install, build command, network dependency, external font, generated frame, or required media file.

## Configuration

The example has three 4-second scenes, for a total of 12 seconds. Its text is generic sample copy, not factual narration.

- `duration`: total seconds. Keep it equal to the sum of `scenes[].duration`.
- `seed`: deterministic grain and procedural detail.
- `colors`: black background, ivory, bright ivory, dim text, hairlines, and faint lines.
- `camera.zoom`: restrained push-in amount across each scene.
- `camera.drift`: small horizontal camera movement in canvas pixels.
- `scenes[]`: `duration`, `eyebrow`, two-line `title`, `lede`, `subtitle`, and `subject`.
- `subject`: one of `orbits`, `network`, or `flow`. Every plate is drawn procedurally; no engraving scans or generated images are included.
- `brand.text`: badge text; the example default is `AuraMate 灵伴`.
- `brand.mark`: fallback letter for the example-only `A` badge.
- `brand.logo`: optional **local relative image path**, for example `assets/official-logo.jpg`. `null` uses the procedural example badge.
- `disclaimer`: persistent safe-area disclaimer text.

The default `A` badge is an example placeholder, **not an official logo**. Real production must supply the official logo asset through `brand.logo` and keep the approved brand text. The repository provides it at `assets/brand/auramate-logo-official-1024.jpg`; copy that file into your project and use a relative path. A configured logo is loaded during `STYLE.ready`; a missing or invalid path rejects that promise instead of silently omitting the logo.

## Renderer contract

After `config.js` and inline initialization, the page exposes:

```js
await window.STYLE.ready;
await window.STYLE.render(0);
await window.STYLE.render(5.25);
```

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

`outputWidth` and `outputHeight` are the final renderer output dimensions. `render(t)` awaits readiness, clamps `t` to the configured duration, resets canvas state, and draws a complete deterministic frame. Calling the same time again produces the same composition. Animation and grain use only `t` and seeded hash helpers—no `requestAnimationFrame`, `Math.random`, CSS animation, timers, or wall-clock reads.

`STYLE.ready` resolves after system font loading, `document.fonts.ready`, optional logo loading, grain generation, and the initial frame. Brand and disclaimer are drawn above transitions and grain on every frame. The font stack uses local system serif/sans/monospace fonts, so exact glyph metrics can vary by platform.

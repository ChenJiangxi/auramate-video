# Broadcast visual template

A self-contained vertical broadcast package: a live scoreboard, glass panels, chrome text, a scrolling ticker, event-driven score changes, a round-by-round data replay, and a judge note. The included three-scene, 12-second example uses fictional Team A and Team B; its numbers are illustrative and are not benchmark results.

## Before production use

Use this template only after the film's script has been approved through the applicable video workflow. Do not turn an unapproved brief into narration, scenes, or a production render. This template supplies visuals only; it does not approve a script, supply voiceover, or run TTS.

## Files and use

- `index.html` contains all layout, CSS, drawing code, and the `<canvas id="stage">` element.
- `config.js` loads before the inline renderer and sets `window.STYLE_CONFIG`.
- Open `index.html` directly or embed both files in an existing frame renderer. There is no build step, package install, server, network request, external font, image, or media dependency.

Edit `config.js` to replace the example:

- `duration` is the film length in seconds. The example is 12 seconds.
- `scenes` contains three timed scenes. `start` and `end` are absolute seconds; keep them ordered and cover the duration. `kind` accepts `live`, `replay`, or `final`.
- `text` contains interface labels and result copy. `{winner}` and `{margin}` in `text.resultLine` are replaced from the configured scores.
- `data.teams`, `initialScores`, and `events` drive the scoreboard. An event adds `points` to the zero-based `team` index at `at` seconds. Scores interpolate briefly; they never use random values.
- `data.rounds` drives the replay bars and round cards. Keep each round's values consistent with the events in the matching scene. The example rounds sum to Team A 13 / Team B 10; the initial scores bring the final board to 23 / 20.
- `data.scoreMax` and `replayMax` set bar scales. `resultAt` controls when the final decision appears. `seed` fixes decorative variation.
- `data.ticker`, scene copy, and judge notes supply all visible editorial text.
- `colors` contains the palette. Team accents, glass, chrome, arena, and ticker colors can be changed without editing the renderer.
- `brand.text` and `disclaimer` are drawn on every frame in the safe areas. `brand.logo` is optional: set it to a local relative image path such as `assets/official-logo.jpg`, and the image loads during `STYLE.ready` and is drawn beside the brand text. Absolute paths and network URLs are rejected.

The default A badge is an example-only placeholder, not the official logo. Production must supply the approved official logo through `brand.logo` and keep the brand text and disclaimer readable. The repository provides it at `assets/brand/auramate-logo-official-1024.jpg`; copy that file into your project and use a relative path.

## Renderer contract

`index.html` exposes:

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

Wait for `await window.STYLE.ready` (which resolves after `document.fonts.ready`), then call `await window.STYLE.render(t)` for each desired time. `render(t)` resets drawing state and produces the same frame for the same config and `t`; it does not start an animation loop, read the wall clock, or use unseeded randomness. Frame capture and encoding belong to the host renderer, not this template.

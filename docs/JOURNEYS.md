# Journeys

Scroll-driven 3D explainers. The dashboard lists them (`journeys-hub.tsx`); each opens at
`/journeys/<id>`. The pattern comes from studying
[SEMInsight](https://nivasponnada.github.io/SEMInsight/); the code, words and scenes are our own.

## How it works

- `scroll-story.tsx`, `stage3d.ts`, `story.ts`: the shared engine. The subjects in `learn/` use it
  too (see [LEARN.md](LEARN.md)).
- `option-stages.ts`: one row per stage (words, camera, scene settings, readouts, formula, chart).
- `blend.ts`: turns scroll position into one frame. Stages hold in the middle and blend at the edges.
- `scene.ts`: the Three.js scene. It draws `SceneParams` and knows nothing about stages. It is
  loaded only when a journey opens (about 145 kB gzipped).
- `maths.ts`, `hedge.ts`: pure functions. Every number on the page comes from them, and
  `journeys.test.tsx` checks them against textbook values.
- `hedge-desk.tsx`: the desk simulator and the "Beat the robot" game. The game scores hedging
  decisions, so a lucky price path does not help.
- `catalog.ts`: live and planned journeys, and the "Start from the question" links.

## Adding a stage

Add a row to `STAGES`. Every `scene(u)` starts from `REST`, so list only what the stage shows. Keep
titles to four words and the text to three sentences.

## Limits

Zero interest rates, no dividends, constant volatility. The smile is illustrative, not market data.
Without WebGL the words, numbers and charts still work, but the 3D view is empty.

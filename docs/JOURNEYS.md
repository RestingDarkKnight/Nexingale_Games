# Journeys

Scroll-driven 3D explainers. Home lists them (`journeys-hub.tsx`); each opens at
`/journeys/<id>`. The pattern comes from studying
[SEMInsight](https://nivasponnada.github.io/SEMInsight/); the code, words and scenes are our own.

## Shared engine (`apps/web/src/journeys/`)

- `scroll-story.tsx`, `stage3d.ts`, `story.ts`, `blend.ts`: scroll position becomes one frame. Stages
  hold in the middle and blend at the edges. The subjects in `learn/` use it too (see
  [LEARN.md](LEARN.md)).
- `journey-frame.tsx`: the page around a story: desk, derivations (`learn/course/derive.tsx`),
  checks, links onward and the stage list. New journeys use it; the first one predates it.
- `catalog.ts`: live and planned journeys, and the "Start from the question" links.
- `outlines.ts`: stage names for Home and search, so those pages do not load the stages.
- `story-checks.ts`: tests every journey must pass.

## The journeys

- **Coin flip to option price** (`option-stages.ts`, `scene.ts`, `maths.ts`, `hedge*.ts*`).
- **Life of an order** (`order/`): eleven stages from the click to the receipt, two derivations, and
  the "Take or wait" game. Queue rates are Cont, Stoikov and Talreja's estimates; step-up chances
  match their table 3. Their table 4 (fill chances) does not match their own equation 26, so
  `fillChance` follows the equation and is checked by simulation. NSE tax and fee rates sit in
  `RATES` with the month they were checked; look at them again each April.
- **Inside a market maker** (`maker/`): eleven stages from two prices to a day's accounts, two
  derivations, and the "Set the quotes" game. The simulated days use Avellaneda and Stoikov's
  settings and the tests compare them with the paper's tables. The game solves a one-step version of
  the same trade-off exactly, so its best quotes are not guesses.
- **Building a portfolio** (`portfolio/`): eleven stages from one holding to a crisis, two
  derivations, the "Size the bet" game and a portfolio builder. The six holdings are made up. The
  stage on guessing takes the risks as known and estimates only the averages, which flatters the
  optimiser.

## Real firms and logos

`src/brands/` holds the logos and the names of real firms. Each logo comes from the firm's own site
and only identifies it. Read a firm's terms before you add its logo. If they rule it out, give the
brand a `plain` reason and its name is shown instead. Never give a real firm invented numbers. The
bank weights in `portfolio/inside.tsx` come from the Nifty 50 factsheet of 30 November 2026.

## Adding a journey

Make a folder with `maths.ts` (pure functions), `space.ts` (scene settings and where things sit),
`scene.ts` (Three.js, loaded on demand), `stages.ts` (one row per stage, with `mathWords`, `wrong` and
`sources`), `working.ts`, `desk.tsx`, `page.tsx` and a test file that calls `story-checks.ts`. Then
add the outline, the catalog entry, the route in `App.tsx`, the source list in
`learn/sources-page.tsx` and any new words in `words/glossary.ts`.

Every `scene(u)` starts from the resting settings, so list only what the stage shows. Keep titles to
five words and the text to a few short sentences. Print numbers from `maths.ts`, never by hand. Games
score decisions, never luck.

## Limits

The option journey uses zero interest rates, no dividends and constant volatility; its smile is
illustrative. Order books, prices and volumes are made up unless a stage names its source. Without
WebGL the words, numbers and charts still work, but the 3D view is empty.

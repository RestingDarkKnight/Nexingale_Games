# Subjects from the books

`/learn` lists seven subjects built from books and papers. Hedging and Volatility are open; the rest
are marked Soon. Each open subject has a scroll story, an instrument, a paper replay and a quiz.

## Rules

- Words, drawings, code and problems are our own. Every stage, instrument, replay and question names
  the book or paper and the chapter (`sources.ts`). `/learn/sources` lists all of them.
- Link only to arXiv, journals and publishers. Never commit or host the PDFs.
- Plain words first. The maths and "What goes wrong" open on tap.

## Files (`apps/web/src/learn/`)

- `subjects.ts`, `learn-page.tsx`, `subject-frame.tsx`: the list, the hub and the shared page.
- `hedging/`, `volatility/`: `maths.ts` (pure functions), `space.ts` and `scene.ts` (3D),
  `stages.ts` (one row per stage), the instrument, the replay and `page.tsx`.
- `quiz/ladders.ts`: five rungs of five questions. `ladders.test.ts` works out every numeric answer
  again; a new numeric question fails the tests until its working is added there.
- `quiz/store.ts`: progress on this device (`nexingale.quiz.v1`). Four of five opens the next rung,
  a hint halves the points, a question pays once, and misses return after 1, 3 and 7 days.

## Word meanings (`apps/web/src/words/`)

Selecting a word or short phrase shows a Meaning button. `glossary.ts` is written by hand: a general
meaning, plus meanings for a place, chosen by nearby words and by the page. Other words are looked up
at dictionaryapi.dev (Wiktionary text, CC BY-SA), only after the reader taps. The word is sent; the
sentence is not.

## Limits

- Prices in the instruments and replays are simulated, not market data.
- The hedging network is a small version of the paper's: one network, constant volatility, one share.
- Volatility surfaces use a rough Bergomi model with 1,500 simulated futures.

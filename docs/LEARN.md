# Subjects from the books

`/learn` lists seven subjects built from books and papers. Hedging and Volatility have a scroll story,
an instrument, a paper replay and a quiz. Every subject lists its syllabus parts. The seventh,
`mixed/`, is one trade in eight chapters: each chapter sets a part of the reader's plan (`plan.ts`,
`nexingale.trade.v1` on this device) and the last one runs it.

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

## Courses (`apps/web/src/learn/course/`)

A course is a run of numbered sections with textbook depth, for topics where the working is the
point. The first is `/learn/black-scholes` (14 sections: derive it, check it, break it), the
centrepiece of the Pricing subject.

- `types.ts` is the format. A section opens in plain words, then uses blocks: text, definition,
  result, derivation, example, care (what is taken on trust), table, widget and code. It ends with
  solved problems. Text holds TeX between dollar signs; KaTeX draws it (loaded only on these pages).
- A derivation stops at each line with an `ask` until the reader picks it. The right option comes
  first in the data, and every wrong one says why it is wrong. `store.ts` keeps filled lines on this
  device (`nexingale.course.v1`).
- Print numbers from `maths.ts`, never by hand, so the text cannot drift from the charts.
- Coding steps are Desk problems (`desk/black-scholes-code.ts`), so solving one counts in both places.
- To add a section: write it, add it to `course.ts` and `outline.ts` (search reads the outline). The
  tests typeset every formula, check every option and open every section.

Free lectures: `syllabus/lectures.ts` maps a topic number to at most three lectures elsewhere. They
show at the end of every section of that topic, and the courses are listed on `/learn/sources`.
Open each link before adding it, use the lecture's own title, and never copy videos or notes. A
topic with no good match gets no entry.

## The syllabus (`apps/web/src/learn/syllabus/`)

142 topics in 19 parts, from probability to market execution. `/learn/syllabus` lists them all, and
the bar on `/learn` counts the ones that are open.

- `topics.ts` holds the parts and topics. A topic is open once `LIVE` gives its address.
- A part is a course in its own folder (`learn/chance/` is part 1). Each finished topic is one `Part`
  of that course, named exactly as in the syllabus (`1.1 Sets and outcomes`).
- `part-page.tsx` draws the part's cover and its sections. `syllabus.test.tsx` checks every section
  of every part and that `LIVE` matches what is built, so add a new part to its list.
- `course/try.tsx` is the frame for a widget. `course/check-section.ts` is the shared test.
- Every section needs at least five solved problems and a source.

## Word meanings (`apps/web/src/words/`)

Selecting a word or short phrase shows a Meaning button. `glossary.ts` is written by hand: a general
meaning, plus meanings for a place, chosen by nearby words and by the page. Other words are looked up
at dictionaryapi.dev (Wiktionary text, CC BY-SA), only after the reader taps. The word is sent; the
sentence is not.

## Limits

- Prices in the instruments and replays are simulated, not market data.
- The hedging network is a small version of the paper's: one network, constant volatility, one share.
- Volatility surfaces use a rough Bergomi model with 1,500 simulated futures.

# Desk: the quant prep hub

Routes (hash): `/desk`, `/desk/puzzles[/:id]`, `/desk/learn[/:id]`, `/desk/wire`, `/desk/code[/:id]`.
Entry: the four-door strip on the Prep tab. Everything runs in the browser; progress is saved in
`localStorage` (`ta.desk.v1`) and solves feed XP and the daily-3 streak through `lib/progress`.

| Part    | MVP (this PR)                                                                                                                                                                | Next                                                                              | Later                                              |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------- |
| Puzzles | 47 puzzles on a 3-rung ladder, 10/20/30 pts, a hint halves the points, worked solution after. Every answer is checked by exact maths or simulation in `desk.test.ts`.        | Firm-style tags, multiple-choice answers, daily puzzle                            | Server-rated boards                                |
| Learn   | 17 card lessons in four groups, one idea per card, a check, then a linked game, page or code problem                                                                         | More lessons tied to each game                                                    | Video                                              |
| Wire    | 3 hand-picked items, each checked against its source, with a "practise" link                                                                                                 | Weekly editor routine (30 min/week)                                               | Newsletter, API feed                               |
| Code    | 6 problems in Python (Pyodide 314.0.8 from jsDelivr, about 12 MB on first run, Pravir's pick 10 Dec 2026) or JavaScript, judged in a Web Worker with a 2 s limit (no server) | More problems; a real editor (CodeMirror); self-host Pyodide if the CDN is a risk | Server judge (Judge0-style sandbox) in Scale phase |

Content rules: every puzzle prompt, hint and solution is written in our own words. `seenIn` credits a
book or site where the same classic idea appears (Zhou, Crack, Joshi et al., Mosteller, Winkler,
Brainstellar). Never paste source text.

Lessons: write them in our own words, and give each new one a "The trap" card saying how the idea
misleads. `desk.test.ts` works out every check answer again; a new lesson fails until its working is
added there. Topics may come from anywhere, but never copy another site's or channel's text, slides
or images.

Wire routine: add newest-first items to `src/desk/wire.ts` only after reading the source; one-line
headline, one-line "why it matters", the source link, and a practise link where one fits.

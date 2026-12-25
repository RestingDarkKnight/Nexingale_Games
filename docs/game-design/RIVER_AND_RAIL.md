# River & Rail

An industry and network board game for 2 to 4 seats, set in Bengal before and during the railway. It is
the "traditional" half of a pair; the other half will be modern India with live markets.

Pravir's choices, 25 Dec 2026: same kind of mechanics as Brass: Birmingham, with our own name, map,
art, wording and numbers; computer rivals first; the river era first. "River & Rail" is a working title.

## What is built

- Rules for any seat: `packages/engine/src/games/river-rail/rules.ts` (`tryMove`, `endTurn`).
- Map, tiles, cards, prices: `data.ts`. Rivals: `ai.ts`. Session wrapper: `game.ts`.
- Web screen: `apps/web/src/games/river-rail/`. An unfinished game is kept on the device.

## Rules in short

- 10, 9 or 8 rounds at 2, 3 or 4 players. Two actions a turn (one in round 1); every action uses a card.
- Build, Link (£3), Sell, Develop (1 iron a tile), Loan (£30 for 3 income levels), Scout, Pass.
- One building per player per town. Coal travels by link; iron does not. Goods need a linked buyer and,
  usually, tea: your own from anywhere, a rival's if linked, or the buyer's own chest for a bonus.
- Collieries, ironworks and tea gardens score when empty. Goods score when sold.
- The lowest spender goes first next round.
- Final points: links, buildings (level II and up twice), tea bonuses, £10 = 1 point up to 10, income level.

### Choices the game makes for you

- Where the rules leave a free choice of coal at equal distance, or of iron, it takes your own first and
  then the rival's with the lowest income.
- If you cannot pay negative income, it gives up your least valuable building.

## Simulation

Self-play, 60 games a line, 25 Dec 2026, engine 1.0.0. Rivals see only their own hand and the board.

| Seats              | Wins              | Average points    |
| ------------------ | ----------------- | ----------------- |
| Normal, Normal     | 31 / 29           | 66 / 67           |
| Normal × 3         | 16 / 17 / 27      | 60 / 61 / 63      |
| Normal × 4         | 20 / 14 / 15 / 11 | 55 / 55 / 52 / 53 |
| Easy, Normal, Hard | 5 / 15 / 40       | 48 / 65 / 70      |
| Easy, Normal       | 14 / 46           | 47 / 63           |
| Normal, Hard       | 29 / 31           | 70 / 73           |

- First player won 29 of 60 at 2 seats, 18 of 60 at 3 and 12 of 60 at 4: no sign of a head start.
- Hard is clearly stronger than Normal at three seats, but only slightly so one against one.

- Rival weights were set by hand. Seven runs of random search by self-play found no clear improvement.
- Known gaps: rivals rarely use Develop, and few collieries above level I are built. Both should be
  looked at again when the rail era makes coal scarcer.

## Next

1. Rail era: railway lines, coal for every link, double links, level I buildings removed between eras.
2. The modern game on the same engine, with live markets.
3. Online play, once the API is deployed: all moves already go through one function for any seat.

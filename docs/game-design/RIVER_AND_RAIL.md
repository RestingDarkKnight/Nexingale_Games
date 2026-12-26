# River & Rail

An industry and network board game for 2 to 4 seats, set in India before and during the railway. It is
the "traditional" half of a pair; the other half will be modern India with live markets.

Pravir's choices, 25 Dec 2026: same kind of mechanics as Brass: Birmingham, with our own name, map,
art, wording and numbers; computer rivals first; the river era first, then the railway era. "River & Rail" is a working title.

## What is built

- Rules for any seat: `packages/engine/src/games/river-rail/rules.ts` (`tryMove`, `endTurn`).
- Tiles, cards, prices: `data.ts`. The three maps: `maps.ts`. Rivals: `ai.ts`. Session wrapper: `game.ts`.
- Web screen: `apps/web/src/games/river-rail/`. An unfinished game is kept on the device.

## The three maps

Pravir replaced the first Bengal map with three circuits on 25 Dec 2026. You choose one before a game.

| Map   | Circuit                         | Buyers                                               |
| ----- | ------------------------------- | ---------------------------------------------------- |
| West  | Maharashtra, Gujarat, Karnataka | Mumbai, Nagpur, Bengaluru, Mangaluru, Mandvi         |
| South | Tamil Nadu, Andhra              | Chennai, Hyderabad, Nagapattinam, Thoothukudi, Vizag |
| North | Delhi NCR, Uttar Pradesh        | Delhi, Mirzapur, Gorakhpur, Jhansi, Saharanpur       |

Each has 18 towns, 2 tea gardens, 5 market towns and 37 or 38 routes, so one deck and one set of buyers
fits all three. Places are real; positions are schematic, and what a town makes is chosen for play.

## The 3D board

Pravir picked a comic-book look on 25 Dec 2026: ink outlines, flat colours in three steps of light, and
printed dots. Code is in `apps/web/src/games/river-rail/`.

- `pieces.ts` builds every model from boxes, tubes and cones; `land.ts` makes the ground from the map
  (hills keep clear of towns, routes and rivers) and prints its picture. There are no asset files.
- `scene.ts` draws a table and answers taps. It knows no rules. `board-3d.tsx` lays the town names over
  it as ordinary buttons, so keyboards and screen readers work as on the flat map.
- One finger turns the map, or moves it once zoomed in; two fingers or the wheel zoom.
- The flat map stays: it is one tap away and is used where WebGL 2 is missing.
- With "reduce motion" on, or on a device that falls below about 11 frames a second, the scenery stops
  moving and the board draws only when something changes. Speed on real phones is not yet measured.

## Rules in short

- 10, 9 or 8 rounds at 2, 3 or 4 players. Two actions a turn (one in round 1); every action uses a card.
- Build, Link (₹3), Sell, Develop (1 iron a tile), Loan (₹30 for 3 income levels), Scout, Pass.
- One building per player per town in the river era. Coal travels by link; iron does not. Goods need a linked buyer and,
  usually, tea: your own from anywhere, a rival's if linked, or the buyer's own chest for a bonus.
- Collieries, ironworks and tea gardens score when empty. Goods score when sold.
- The lowest spender goes first next round.
- Final points: links, buildings (level II and up twice), tea bonuses, ₹10 = 1 point up to 10, income level.

## The two eras

A full game is a river era and then a railway era of the same length. A short game is the river era only,
and scores buildings of level II and up twice to make up for it.

- When the river era ends, links and scored buildings give points. Then all links and all level I
  buildings leave the map, buyers get new tea, and everyone gets a fresh deck and hand.
- Level I tiles still on a mat cannot be built any more and must be developed away. The level I silk house
  is the exception, because it can never be developed.
- A track costs ₹5 and 1 coal, which must reach it. Two tracks in one action cost ₹13, 2 coal and 1 tea
  from a garden: yours, or a rival's that the new track reaches.
- A player may have several buildings in one town. Each has 14 tracks.
- Both eras use the same routes. Railway-only routes would be a good later addition.

### Choices the game makes for you

- Where the rules leave a free choice of coal at equal distance, or of iron, it takes your own first and
  then the rival's with the lowest income.
- If you cannot pay negative income, it gives up your least valuable building.

## Simulation

Self-play, 60 games a line, 25 Dec 2026, engine 1.2.0. Rivals see only their own hand and the board.

### Full game

| Seats              | Map   | Wins              | Average points        |
| ------------------ | ----- | ----------------- | --------------------- |
| Normal, Normal     | West  | 34 / 26           | 117 / 113             |
|                    | South | 29 / 31           | 106 / 117             |
|                    | North | 30 / 30           | 117 / 112             |
| Normal × 3         | West  | 24 / 20 / 16      | 122 / 122 / 120       |
|                    | South | 14 / 23 / 23      | 108 / 109 / 111       |
|                    | North | 16 / 19 / 25      | 92 / 87 / 96          |
| Normal × 4         | West  | 20 / 14 / 18 / 8  | 108 / 107 / 108 / 102 |
|                    | South | 16 / 12 / 15 / 17 | 99 / 94 / 97 / 98     |
|                    | North | 23 / 8 / 8 / 21   | 83 / 77 / 72 / 82     |
| Easy, Normal, Hard | West  | 0 / 14 / 46       | 100 / 128 / 146       |
|                    | South | 1 / 16 / 43       | 93 / 126 / 142        |
|                    | North | 3 / 9 / 48        | 90 / 116 / 140        |
| Normal, Hard       | West  | 13 / 47           | 129 / 157             |

- The first player won 23 to 33 of 60 at two seats, 19 to 26 at three and 13 to 16 at four: close to even.
- A longer run of 240 games on North with four seats gave each seat a fair share (60 / 71 / 57 / 52), but
  the first player won 88, where 60 would be even. Going first helps there and may need a small handicap.
- Twelve changes to the rival weights were tried over 90 games each. None was clearly better.

### Short game

Run on engine 1.1.0; its rules have not changed since.

| Seats              | Map   | Wins              | Average points    |
| ------------------ | ----- | ----------------- | ----------------- |
| Normal, Normal     | West  | 34 / 26           | 65 / 63           |
|                    | South | 34 / 26           | 62 / 56           |
|                    | North | 34 / 26           | 57 / 53           |
| Normal × 3         | West  | 19 / 21 / 20      | 64 / 67 / 64      |
|                    | South | 24 / 17 / 19      | 58 / 56 / 58      |
|                    | North | 23 / 19 / 18      | 55 / 55 / 55      |
| Normal × 4         | West  | 15 / 12 / 15 / 18 | 53 / 52 / 55 / 52 |
|                    | South | 16 / 11 / 20 / 13 | 52 / 50 / 54 / 52 |
|                    | North | 12 / 16 / 15 / 17 | 50 / 48 / 48 / 48 |
| Easy, Normal, Hard | West  | 4 / 16 / 40       | 52 / 64 / 71      |
|                    | South | 4 / 23 / 33       | 50 / 65 / 69      |
|                    | North | 0 / 21 / 39       | 47 / 58 / 67      |

- The first player won 26 to 32 of 60 at two seats, 22 to 29 at three and 20 to 22 at four. An even
  share is 30, 20 and 15, so with three or four seats going first may help a little. Watch this.

- Rival weights were set by hand. Seven runs of random search by self-play found no clear improvement.
- Known gaps: rivals still use Develop less than a strong player would, and with two seats they pass about
  twice a game.

## Next

1. The modern game on the same engine, with live markets.
2. Online play, once the API is deployed: all moves already go through one function for any seat.

# Design pass 2: app-like shell and live game cards

Status: approved direction (Pravir picked all three, 10 Dec 2026). Stacked on PR 8.

## Asks (Pravir, 10 Dec)

"We need to work on the overall design aspect of it too, using 21st.dev."

## Choices (Pravir, 10 Dec 2026)

| Question                | Chosen                                                    |
| ----------------------- | --------------------------------------------------------- |
| What should change most | App-like: phone tab bar, compact home led by today's goal |
| Game card look          | Animated mini previews per game                           |
| App name                | Nexingale (one constant, `lib/brand.ts`)                  |

## Findings that drove it

- The hero takes the whole first screen; games start below the fold on desktop and two
  screens down on a phone.
- Phones have no navigation (the header nav is `sm:` only), so Progress is reachable only
  through the small XP chip.
- The daily goal (3 rounds) and streak, the habit loop of the Play track, are a tiny
  `0/3` in the header chip.
- Cards are icon + text, so a new visitor cannot tell what a game looks like.

## Design

- **Shell.** Header: brand, desktop nav (Play, Prep, Daily, Me), and a goal chip with a
  ring that fills per round. Phones: a fixed bottom tab bar (Play, Prep, Daily, Me) with a
  sliding indicator, hidden while a game is open so games get the whole screen.
- **Home.** A "Today" card first: greeting, goal ring (n of 3 rounds), streak and freeze,
  and the one next action (today's puzzle in Play; the flagship in Prep). Then the track
  switch and the game grid. The marketing hero and concept tape go; XP and level move into
  the Today card and Me.
- **Game cards.** Each card opens with a small animated scene of the game: tiles shuffling
  into the target, a balloon inflating with a risk meter, a card flipping higher/lower, a
  price tag ticking, an order book updating, dice rolling, a sum being typed. Previews run
  only on screen and not at all with reduced motion. Coming-soon games show a still scene.
- Same tokens and components as pass 1 (Magic UI ports from 21st.dev's catalogue); 21st.dev
  itself is still blocked for these sessions.

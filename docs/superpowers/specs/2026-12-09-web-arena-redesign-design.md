# Web arena redesign: design

Status: approved direction. Pravir picked all three options below on 9 Dec 2026.

## What Pravir asked for

Redesign the Trading Arena platform with 21st.dev components and make it feel interactive.
Today the playable games are an Expo web export with deliberately plain styling
(`apps/mobile/src/components/ui/kit.tsx`), so the live site looks like a test harness.

## Choices (Pravir, 9 Dec 2026)

| Question                 | Chosen                                                 | Why                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Where the redesign lives | New `apps/web` (Vite + React + Tailwind 4) beside Expo | 21st.dev components are web-only React/Tailwind/shadcn code. A web app uses them as-is and shares `@trading-arena/engine`. Expo stays for native later. |
| Look and feel            | Dark trading terminal                                  | Fits quant-interview prep; avoids casino visuals ruled out by GDD 00 rule 3.                                                                            |
| Scope                    | Shell + the 3 MVP games                                | Matches the brief's MVP (Make Me a Market, Probability Arena, Mental Math). Other games follow on the same design system.                               |

## Constraint found

21st.dev (and ui.shadcn.com) are blocked by this environment's network policy. The
components 21st.dev hosts are open-source (Magic UI, Origin UI, Aceternity-style patterns).
They are written into `apps/web/src/components/fx/` and `ui/` as local shadcn-style files
(the same files `npx shadcn add https://21st.dev/r/...` would drop in), with the upstream
source and licence noted at the top of each file. No runtime dependency on 21st.dev.

## Design

- **Tokens.** Near-black background, panels at 4-6% white, 8% white borders. Bid/up = emerald,
  ask/down = rose, warning = amber, info = sky. Geist for text, Geist Mono with tabular
  numerals for every number.
- **Shell.** Hash-routed SPA (works on GitHub Pages without rewrites).
  - Home: hero ("Play the market. Master the mind.") over an animated grid, a scrolling
    concept tape (marquee), a "your desk" stats strip (animated number tickers), and a bento
    game hub. The flagship Make Me a Market card carries a border beam; every card has a
    pointer-following spotlight.
  - Game page: setup panel (mode and level as animated segmented controls, rules, config
    summary), then the game, then results.
  - Progress page: per-game best and last scores, sessions, XP level and a day streak,
    stored in `localStorage` and labelled "saved on this device".
- **Games.** Same engine, same rules, new UI:
  - Make Me a Market: playing cards with flip-in reveal, a bid/ask ladder with steppers and
    keyboard (arrows, W/S widen/tighten, Enter lock), timer ring, position/cash tickers,
    animated tape, coaching panel; results with P&L attribution bars and a skill gauge.
  - Probability Arena: question card, option buttons or exact-answer input, timer ring,
    animated feedback with worked solution; results by topic.
  - Mental Math: big question, display, keypad with press feedback plus physical keyboard,
    timer ring that turns amber then rose; results by question type.
- **Motion.** `motion` (Framer Motion) for layout and presence; respects
  `prefers-reduced-motion`.
- **Not in scope.** Accounts, server scoring, the other four games' redesign, native app
  changes, Pages workflow switch (a follow-up once Pravir approves).

## Testing

Vitest + Testing Library + jsdom. Game components take injected `now` and `seed` (as the
mobile ones do) so tests replay a whole game and compare against the engine directly.
Progress store and formatting are unit tested. A Playwright smoke pass screenshots each
screen at phone and desktop sizes.

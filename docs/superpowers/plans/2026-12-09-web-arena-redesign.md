# Web arena redesign implementation plan

**Goal:** A polished, interactive web build of Trading Arena (shell + 3 MVP games) on the shared engine.
**Architecture:** New `apps/web` Vite SPA; `@trading-arena/engine` for all game logic; local-only progress.
**Tech stack:** Vite 8, React 19.3, Tailwind 4.3, motion 15, react-router 8 (hash router), lucide-react, Vitest 5.
**Spec:** `docs/superpowers/specs/2026-12-09-web-arena-redesign-design.md`

## Global constraints

- Engine is the only source of game rules; the web app never re-implements scoring.
- No casino visuals, no money language beyond session-local P&L (GDD 00 rule 3).
- Strict TS config from `@trading-arena/tsconfig`; repo ESLint must pass with zero warnings.
- Every animation honours `prefers-reduced-motion`.

## Tasks

- [x] 1. Scaffold `apps/web` (Vite, Tailwind, Vitest, tsconfig, lint config); smoke test renders the app.
- [x] 2. Design system: tokens, `cn`, Button, SegmentedControl, Panel; ported fx (NumberTicker, BorderBeam, Spotlight card, Marquee, AnimatedGrid, TimerRing). Tests for SegmentedControl and TimerRing.
- [x] 3. Progress store (`localStorage`, XP, streak) with unit tests first.
- [x] 4. Engine session hook (port of mobile `useEngineSession`, adds synchronous `send` result) with test.
- [x] 5. Shell: layout, nav, home (hero, tape, desk stats, bento hub), progress page. Test: hub lists all 7 games, MVP ones link in.
- [x] 6. Make Me a Market: test replays a level-1 game against the engine, then UI.
- [x] 7. Probability Arena: test answers a round and matches engine score, then UI.
- [x] 8. Mental Math: test types answers with auto-advance, then UI.
- [x] 9. Screenshots (Playwright, phone + desktop), full `pnpm check`, PR.

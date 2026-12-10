# @trading-arena/web

The redesigned Trading Arena web app: dark trading-terminal look, home + game hub + progress,
and the three MVP games (Make Me a Market, Probability Arena, Mental Math Blitz) running on
`@trading-arena/engine`. Local practice only; progress is saved in `localStorage`.

```sh
pnpm dev:web                               # http://localhost:5173
pnpm --filter @trading-arena/web test      # Vitest + Testing Library
pnpm --filter @trading-arena/web build     # static build in dist/, works under any sub-path
```

- Stack: Vite 8, React 19.3, Tailwind 4, motion, react-router (hash routes for GitHub Pages).
- `src/components/fx/`: 21st.dev-listed components ported from Magic UI (MIT): NumberTicker,
  BorderBeam, Marquee, spotlight card (MagicCard), grid background (AnimatedGridPattern).
  Each file names its upstream.
- `src/components/ui/`: shadcn-style Button, Segmented control, Panel.
- `src/games/<game>/`: one folder per game: `*-game.tsx` (play + results), `*-screen.tsx`
  (setup), tests that replay a game against the engine with an injected clock and seed.

Design and plan: `docs/superpowers/specs/2026-12-09-web-arena-redesign-design.md`,
`docs/superpowers/plans/2026-12-09-web-arena-redesign.md`.

## Balloon Risk against the API

By default every game runs locally in the browser (practice, not verified). To play Balloon Risk
against the referee API:

```sh
pnpm --filter @trading-arena/api dev                        # http://localhost:8787
VITE_API_URL=http://localhost:8787 pnpm --filter @trading-arena/web dev
```

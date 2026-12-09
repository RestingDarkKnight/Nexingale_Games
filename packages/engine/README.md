# @trading-arena/engine

Pure, deterministic game engine: `(config, seed, start time, action log) → state, score`.
No I/O, no clock, no `Math.random`, no Node or React imports (enforced by ESLint). Design: [`docs/architecture/03_GAME_ENGINE.md`](../../docs/architecture/03_GAME_ENGINE.md).

## What is here

| Path                           | What                                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `src/core/sha256.ts`           | Synchronous SHA-256 and HMAC-SHA256 (no WebCrypto needed, runs on Hermes)                              |
| `src/core/rng.ts`              | Named HMAC streams with persisted counters, unbiased integers, Fisher–Yates (GDD 00 §4)                |
| `src/core/rational.ts`         | Exact BigInt rationals, half-up rounding; serialised as `"n/d"`                                        |
| `src/core/parse.ts`            | Answer parser and acceptance rules shared by Mental Math (GDD 01 §5) and Probability Arena (GDD 02 §6) |
| `src/core/hash.ts`             | Canonical JSON and SHA-256 hashes for replay equality                                                  |
| `src/core/elo.ts`              | Elo expected score, update, K schedule, item starting ratings (GDD 00 §7.3)                            |
| `src/core/session.ts`          | Generic runner: `startSession`, `advance` (lazy clock), `submitAction`, `replay`, `sessionHash`        |
| `src/games/probability-arena/` | Probability Arena: templates T1–T12, distractors, quick and exact rounds, timers, scoring              |
| `src/games/mental-math/`       | Mental Math Blitz (GDD 01)                                                                             |
| `src/games/balloon-pop/`       | Balloon Pop (GDD 06): pop-point models, optimal-stopping benchmark, regret scoring                     |
| `src/games/beat-the-odds/`     | Beat the Odds (GDD 07): Kelly sizing, log-growth regret                                                |
| `src/games/fermi/`             | Fermi Estimation (GDD 05): sourced question bank, point and interval scoring                           |
| `src/registry.ts`              | `gameId → GameDefinition`                                                                              |
| `fixtures/oracle/`             | JSON written by `oracle/verify_gdd.py --emit`. **Generated, do not edit.**                             |

## Using it

```ts
import { advance, probability, startSession, submitAction, ms } from '@trading-arena/engine';

const def = probability.probabilityArena;
const cfg = probability.defaultProbabilityConfig('quick', 2);
let session = startSession(def, cfg, seedHex, ms(serverNow)); // seedHex: 32 random bytes as hex
const out = submitAction(
  def,
  cfg,
  seedHex,
  session,
  { seq: 1, action: { type: 'answer', q: 0, choice: 2 } },
  ms(serverNow),
);
if (out.ok) session = out.session;
else console.log(out.error.code); // E_SEQ, E_LATE, E_STALE_Q, ...
const view = def.view(cfg, session.state); // redacted: send this to the client
```

`advance` fires every deadline that is due (used on reads and by the sweeper). `replay(def, cfg, seed, startedAt, log)` must reproduce `sessionHash` of the live session; it throws `ReplayError` on a log that could not have happened live.

## Tests

`pnpm --filter @trading-arena/engine test`. Layers: unit tests for each GDD state-machine and validation row, oracle differential tests (every template parameter against the Python brute force, parser cases, Elo, RNG vectors), and fast-check properties (live == replay, late deadline processing changes nothing, redaction, score bounds).

After changing the oracle, regenerate fixtures from the repo root:

```bash
python3 -I oracle/verify_gdd.py --emit-only packages/engine/fixtures/oracle   # fast, fixtures only
python3 -I oracle/verify_gdd.py --emit packages/engine/fixtures/oracle        # fixtures + all 76 GDD checks (~40 s)
```

CI fails if the committed fixtures differ from what the oracle emits.

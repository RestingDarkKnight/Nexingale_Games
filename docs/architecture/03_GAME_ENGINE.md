# 03 · Game engine design

Status: Proposed, v1, 9 Dec 2026. Implements the rules in `design/00_SHARED_SYSTEMS.md` and the per-game documents. Interface sketches below are design notation, not code to copy.

## 1. Principles

1. **Pure and deterministic.** Every game is a function of `(config, seed, timed action log)`. No I/O, no `Date.now()`, no `Math.random()`, no global state inside the engine. Time and randomness are inputs.
2. **The live server and the replay run the same code.** Live play calls `apply` action by action; verification replays the stored log from scratch and must arrive at the same final state hash (GDD 00 §6 rule 1).
3. **Redaction is part of the game definition.** Each game declares what the player may see now (`view`). Hidden values (card order, V, pop points, answers in Probability Arena) never leave the server before they are revealed.
4. **Exact arithmetic where money-like.** Prices and cash are integers in ticks (Make Me a Market: half-points stored ×2); probabilities and answers are exact rationals (BigInt numerator/denominator). Floats appear only in scoring where the GDD uses log/exp or EV over many states, and only on the server.
5. **Runtime-agnostic.** The engine imports nothing from Node or Deno. The HMAC primitive is injected, so the same package runs in the API, in tests, and (for the parts the app needs) on the phone.

## 2. Package structure

```
packages/engine/
  core/
    rng.ts          named streams: u = HMAC-SHA256(σ, game‖stream‖index) / 2^256; rejection-sampled ints; Fisher–Yates
    rational.ts     exact BigInt rationals, half-up rounding to d places
    ticks.ts        integer tick money
    session.ts      generic lifecycle + action pipeline (seq, phase, schema, rules)
    hash.ts         canonical JSON + SHA-256 state hash (for replay equality)
    types.ts        GameDefinition, EngineError, TimedAction
  games/
    mental-math/    generators, parser (shared with the app), rules, scoring
    probability/    templates T1–T12, distractor generator, grading, scoring
    make-me-a-market/
      deck.ts       remaining-deck distribution of V (exact)
      flow.ts       customer arrivals, fills, inventory limit
      posterior.ts  P(V | cards, observed flow)
      ev.ts         exact round EV (Markov chain over inventory), benchmark search
      rules.ts, view.ts, scoring.ts
  registry.ts       gameId → GameDefinition (one line per game)
```

## 3. The game contract

```ts
interface GameDefinition<Cfg, State, Action, View, Result> {
  id: GameId;                       // 'mental_math' | 'probability_arena' | 'make_me_a_market' | …
  engineVersion: string;            // semver; bumped whenever replay output could change
  configSchema: ZodType<Cfg>;       // validated when an admin publishes a config version
  actionSchema: ZodType<Action>;    // discriminated union on `type`

  init(cfg: Cfg, rng: Rng): State;
  nextDeadline(state: State): ServerMs | null;          // when the current phase times out
  onDeadline(state: State, at: ServerMs, rng: Rng): Step<State>;
  validate(state: State, a: Action, now: ServerMs): EngineError | null;   // game-specific E_* codes
  apply(state: State, a: Action, now: ServerMs, rng: Rng): Step<State>;
  isTerminal(state: State): boolean;
  view(state: State): View;                             // redacted, what the client may see now
  score(cfg: Cfg, state: State, log: TimedAction[]): Result;   // deterministic, server only
}
type Step<S> = { state: S; events: GameEvent[] };       // events drive client animations (fill, reveal…)
type TimedAction = { seq: number; at: ServerMs; action: Action | { type: 'deadline' } };
```

_Implemented (engine 0.1.0):_ the code differs from this sketch in three small ways. `init` also takes `startedAt` (timers start at `start`); every method except `isTerminal` takes `cfg` (timers and modes live in config); the log entry is `{kind:'action', seq, at, action} | {kind:'deadline', at}`, so deadlines need no client `seq`. The generic runner is `core/session.ts` (`startSession`, `advance`, `submitAction`, `replay`, `sessionHash`).

The generic `session` core wraps any `GameDefinition` and implements the shared checks from GDD 00 §3 in order: session ownership and lock (done by the API), state ACTIVE, `seq`, late-window, phase, schema, then the game's own `validate`.

**Adding a game** = a new folder implementing this interface, a registry line, config rows, and a UI screen. No change to `play`, `scoring`, ratings or the database schema (session state is a JSON document per game).

## 4. Time: the lazy clock

The server never runs timers. Each state carries its next deadline. On every request (and from a sweeper job every 30 s) the `play` module does:

```
while (d = nextDeadline(state)) && d <= now:
    state = onDeadline(state, d, rng); append {type:'deadline', at:d}
then validate/apply the incoming action at `now`
```

Deadline events are logged with the deadline's own timestamp, not the time we noticed, so a replay produces identical results no matter when the server processes them. Latency grace (1.5 s default) is a config value applied in `validate`. The client shows countdowns from the `deadlines` in each response and treats them as advisory.

Consequences:
- No cron per session, no in-memory timers, any API instance can serve any request.
- An abandoned session is finalised by the sweeper using the same rule (idle > `T_idle` → ABANDONED).
- Background/foreground on the phone needs no special handling: on resume, `GET /v1/sessions/:id` returns the caught-up view (GDD 00 §9).

## 5. Randomness and fairness

- Stream byte encoding (pinned in `packages/engine/src/core/rng.ts` and the oracle's `RefRng`): `raw = HMAC-SHA256(key = σ, msg = utf8(gameId) ‖ 0x00 ‖ utf8(stream) ‖ 0x00 ‖ utf8(decimal index))`, read big-endian; each stream has its own counter starting at 0, persisted with the session. Integer draws in `[0, m)` reject `raw ≥ ⌊2^256/m⌋·m` and take `raw mod m`; Fisher–Yates swaps `i` with `below(i + 1)` for `i = n−1 … 1`.
- Seed σ: 32 bytes from the server CSPRNG at `create` (or the daily challenge's seed). Stored in `play.sessions.seed` (private schema, never selected into a response until reveal). `H(σ)` = SHA-256 returned at create.
- Named streams per GDD 00 §4. Stream names are part of the game's versioned contract: renaming a stream is an `engineVersion` bump.
- Reveal: after SCORED (practice, solo ranked) or after the daily window closes. `GET /v1/sessions/:id/replay` then returns σ, config and the log, so anyone (including the oracle script) can re-derive the session.

## 6. Session storage model

`play.sessions.state` holds the latest engine state as JSON (fast path for the next action). `play.session_actions` is the append-only log (source of truth for replay). On each accepted action, in one transaction: lock the session row, catch up deadlines, validate, apply, insert the action with its stored response, update state and `last_seq`. A retried `seq` with the same payload hash returns the stored response (idempotent); a different payload is `E_SEQ`.

A single active device per session: `start` issues a `lockToken`; actions must send it. A second device gets `E_SESSION_LOCKED` until it calls `takeover` (which invalidates the first token, logged).

## 7. Verification and scoring pipeline

```
COMPLETED ─▶ job score_session(sessionId)
   1. load cfg (by config_version), σ, log
   2. replay with the engine version recorded on the session → final state, hash
   3. hash ≠ live hash  → REJECTED (rule 1), flag, stop
   4. integrity rules (GDD 00 §6): replay mismatch and human-speed floor auto-reject; likelihood-ratio and rating-velocity queue a human review (proposal beyond the GDD: the leaderboard entry stays hidden until the review clears it)
   5. score = def.score(cfg, finalState, log); benchmark where defined
   6. one transaction: scoring.results, ratings.apply(…), progression.award(…), leaderboards.submit(…), state → SCORED
```

Jobs are idempotent (keyed on session id + attempt), so a crash mid-way reruns safely.

**Provisional results.** The results screen needs to feel instant. For Make Me a Market the per-round EV and benchmark depend only on information up to that round, so the live `apply` computes them at each lock and the settle view shows a provisional skill %. The verified result replaces it (normally within a couple of seconds). Ratings and leaderboards only ever use verified results.

## 8. Per-game engine notes

### Mental Math Blitz
- Questions generated from the `questions` stream in batches of 10; the app receives the current batch with answers (GDD 01 §6), because auto-advance must react per keystroke.
- The answer parser (`parse.ts`, exact rational, GDD 01 §5) is shared: the app uses it to auto-advance, the server re-checks every accepted answer. The server is still the referee; the shared code only keeps the two in agreement.
- Integrity relies on server-measured latency (from batch delivery and each answer's arrival) and the 250 ms floor.

### Probability Arena
- One question served at a time; answer never on the device before grading.
- Templates are data + a closed-form function + a brute-force checker used only in tests. Distractors come from named error functions so the wrong option chosen is recorded as a misconception tag.
- Item key = `templateId:paramsHash`; Elo items live in `ratings.item_ratings`. Voiding an item triggers a rating replay job (GDD 02 §9).

### Make Me a Market (flagship)
- State: round t, revealed cards, hidden card order (never in `view`), quotes, fills, cash/inventory in ticks, per-round flow history, provisional EV per round.
- `ev.ts` computes the exact EV of a quote given the posterior over V and the inventory at round start, and the benchmark over the tick grid within `W_t = 2·U_t`. Optimisations available if needed: when the limit cannot bind, the ask and bid sides separate and can be maximised independently (closed form in GDD 03 §7); cache the posterior per round. Cost model in 01 ADR-02: ~35–60 ms per round in Node.
- Fills are processed server-side in FILLING; the client gets one response containing the arrivals as events to animate.
- Quote size: action carries optional `size`, validated against `cfg.maxQuoteSize`. The EV code takes size as a parameter from day one so enabling it later doesn't change the scoring code path.

### Later games (fit check)
| Game | Interaction | Fits current engine? | Extra needed |
|---|---|---|---|
| Balloon Pop | turn-based pump/bank, hidden pop point | Yes | – |
| Beat the Odds | turn-based stake choice | Yes | Compliance copy review (GDD flags) |
| Fermi | one answer per question, sourced content | Yes | Content pipeline and reviewer workflow in admin |
| ETF Arbitrage | 30 ticks every 6 s, player trades between ticks | Yes (lazy clock computes the price path to `now`) | Server push (SSE) so prices arrive on time; polling every tick is the fallback |

## 9. Versioning

- `engineVersion` per game (semver) and `config_version` are stored on every session. Replays use the recorded versions.
- The API keeps the previous engine major for each game registered for 7 days after a release, so in-flight and recently completed sessions replay with the code that played them. Rating history replays (after item voids) do not replay games; they replay `rating_events`.
- Config versions are immutable rows; "editing" a config publishes a new version. Ranked comparisons and leaderboards are scoped by `(game, mode, level, season)`, and a season boundary is the place for any change that would make scores incomparable.

## 10. Correctness strategy

The GDD's Python script (`design/verify/verify_gdd.py`, 76 checks) becomes an **independent oracle**: it moves to `oracle/`, emits JSON fixtures (worked examples, identities over seeded random games, EV tables), and the TypeScript engine must reproduce them. Two independent implementations agreeing is much stronger evidence than either alone. Details in 07.

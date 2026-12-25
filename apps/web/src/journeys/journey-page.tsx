/**
 * /journeys/option-price: a scroll-driven journey. One 3D scene stays on screen while the stages
 * scroll past; scroll position drives the camera, the scene and every number (blend.ts). The words
 * are ordinary page text, so the journey still reads without WebGL.
 */
import { ArrowDown, ArrowLeft } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { cn } from '@/lib/utils';
import { CheckCard } from '@/pages/prep/research-page';

import { frameAt } from './blend';
import { OPTION_CHECKS_ID } from './catalog';
import { HedgeDesk } from './hedge-desk';
import { clamp } from './maths';
import { OPTION_CHECKS, STAGES, type JourneyStage } from './option-stages';
import { StagePlot } from './plot';
import type { OptionScene, Palette, ScenePoint } from './scene';

const COUNT = STAGES.length;
const MAX_LABELS = Math.max(...STAGES.map((s) => s.labels.length));
const two = (n: number) => String(n).padStart(2, '0');
const NO_ROOM = { left: 0, bottom: 0 };
/** Room for the words on the left and the panel below; the panel takes more of a short screen. */
const wideRoom = () => ({
  left: 0.36,
  bottom: clamp(0.14 + (900 - window.innerHeight) / 1500, 0.14, 0.28),
});
const isPhone = () => window.innerWidth < 768;

function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
  return {
    ink: v('ink'),
    fg: v('fg'),
    muted: v('muted'),
    stock: v('info'),
    option: v('accent'),
    strike: v('warn'),
  };
}

export function OptionJourneyPage() {
  const track = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const [hud, setHud] = useState({ index: 0, u: 0 });
  const [flat, setFlat] = useState(false);
  const [params] = useSearchParams();
  const wanted = params.get('stage');

  const goTo = useCallback((id: string) => {
    const el = document.getElementById(`stage-${id}`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const top =
      id === 'desk' || id === 'checks'
        ? r.top - 72
        : r.top + r.height / 2 - viewCentre(view.current);
    window.scrollTo({ top: window.scrollY + top });
  }, []);

  // The layout scrolls new pages to the top; deep links go to their stage just after that.
  useEffect(() => {
    if (!wanted) return;
    const id = requestAnimationFrame(() => {
      goTo(wanted);
    });
    return () => {
      cancelAnimationFrame(id);
    };
  }, [wanted, goTo]);

  useEffect(() => {
    let scene: OptionScene | null = null;
    let raf = 0;
    let stopped = false;
    let shown = NaN;
    let last = 0;
    let key = '';
    let dirty = true;
    const point: ScenePoint = { x: 0, y: 0, visible: false };
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const box = track.current?.getBoundingClientRect();
      if (!box?.height || box.bottom < 0 || box.top > window.innerHeight) return;
      const target = clamp(((viewCentre(view.current) - box.top) / box.height) * COUNT, 0, COUNT);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const ease = still || Number.isNaN(shown) || Math.abs(target - shown) > 2;
      const f = ease ? target : shown + (target - shown) * (1 - Math.exp(-dt * 9));
      if (!dirty && Math.abs(f - shown) < 1e-5) return;
      shown = f;
      dirty = false;
      const frame = frameAt(STAGES, f);
      const k = `${frame.index}:${Math.round(frame.u * 60)}`;
      if (k !== key) {
        key = k;
        setHud({ index: frame.index, u: Math.round(frame.u * 60) / 60 });
      }
      if (!scene) return;
      scene.render(frame.params, frame.camera, isPhone() ? NO_ROOM : wideRoom());
      const x = f - frame.index;
      const seen = clamp((0.5 - Math.abs(x - 0.5) - 0.1) / 0.08, 0, 1);
      const width = view.current?.clientWidth ?? 0;
      labels.current.forEach((el, i) => {
        if (!el) return;
        const label = STAGES[frame.index]?.labels[i];
        if (!label) {
          el.style.opacity = '0';
          return;
        }
        scene?.project(label.at(frame.params), point);
        el.style.opacity = point.visible ? String(seen) : '0';
        const half = el.offsetWidth / 2 + 6;
        const left = clamp(point.x, half, Math.max(half, width - half));
        el.style.transform = `translate(${left.toFixed(1)}px, ${point.y.toFixed(1)}px) translate(-50%, -150%)`;
      });
    };

    const resize = () => {
      const v = view.current;
      if (v) scene?.resize(v.clientWidth, v.clientHeight);
      dirty = true;
    };
    const watch = new ResizeObserver(resize);
    if (view.current) watch.observe(view.current);

    import('./scene')
      .then(({ OptionScene: Scene }) => {
        if (stopped || !canvas.current) return;
        scene = new Scene(canvas.current, readPalette());
        resize();
      })
      .catch(() => {
        if (!stopped) setFlat(true);
      });
    raf = requestAnimationFrame(tick);
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      watch.disconnect();
      scene?.dispose();
    };
  }, []);

  const stage = STAGES[hud.index] ?? STAGES[0];
  if (!stage) return null;
  return (
    <article aria-label="Coin flip to option price">
      <header className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6 sm:pt-10 lg:px-10">
        <Link
          to="/journeys"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Journeys
        </Link>
        <h1 className="display mt-5 max-w-3xl text-5xl sm:text-7xl">
          From coin flip to <span className="text-accent">option price</span>
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
          One option, {COUNT} stages, one 3D space. Scroll to move through it, then run the desk
          yourself.
        </p>
        <p className="mt-5 flex items-center gap-2 text-sm text-muted">
          <ArrowDown className="h-4 w-4 text-accent" aria-hidden /> Scroll
        </p>
      </header>

      <div className="relative border-t border-line [--view:40svh] [@media(max-height:700px)]:[--view:30svh]">
        <div
          ref={view}
          className="sticky top-14 z-10 h-(--view) overflow-hidden border-b border-line bg-ink md:top-0 md:z-0 md:h-svh md:border-b-0"
        >
          <canvas ref={canvas} className="block h-full w-full" aria-hidden />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-[460px] bg-linear-to-r from-ink from-70% to-transparent md:block"
          />
          {flat && (
            <p className="absolute inset-x-0 top-1/3 text-center text-sm text-muted">
              The 3D view needs WebGL. The numbers still work.
            </p>
          )}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {Array.from({ length: MAX_LABELS }, (_, i) => (
              <span
                key={i}
                ref={(el) => {
                  labels.current[i] = el;
                }}
                className="absolute top-0 left-0 rounded-md border border-line bg-card/90 px-2 py-0.5 text-xs whitespace-nowrap opacity-0"
              >
                {stage.labels[i]?.text}
              </span>
            ))}
          </div>
          <div className="absolute right-6 bottom-6 hidden w-[288px] md:block">
            <Panel stage={stage} u={hud.u} />
            <Ticks index={hud.index} onPick={goTo} />
          </div>
        </div>

        <div ref={track} className="pointer-events-none relative md:-mt-[100svh]">
          {STAGES.map((s, i) => (
            <section
              key={s.id}
              id={`stage-${s.id}`}
              aria-label={`Stage ${i + 1}: ${s.name}`}
              className="h-[150svh] md:h-[190svh]"
            >
              <div className="sticky top-[calc(var(--view)+3.5rem)] h-[calc(100svh-var(--view)-7.5rem)] overflow-hidden px-4 pt-4 md:top-0 md:flex md:h-svh md:max-w-[350px] md:flex-col md:justify-center md:pt-0 md:pl-10 lg:max-w-[400px]">
                <div className="pointer-events-auto">
                  <p className="num text-xs text-accent">
                    {two(i + 1)} <span className="text-muted">/ {s.name}</span>
                  </p>
                  <h2 className="display mt-1 text-3xl md:mt-2 md:text-5xl">{s.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed md:mt-4 md:text-[15px]">{s.text}</p>
                  <ul className="mt-5 hidden space-y-2 border-t border-line pt-4 text-sm text-muted md:block">
                    {s.points.map((x) => (
                      <li key={x} className="flex gap-2.5">
                        <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent" />
                        {x}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 md:hidden">
                    <Numbers stage={s} u={i === hud.index ? hud.u : 0.5} />
                    <Formula math={s.math} />
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>

      <div className="relative border-t border-line">
        <div className="mx-auto max-w-6xl px-4 pt-14 pb-28 sm:px-6 md:pb-16 lg:px-10">
          <section id="stage-desk" aria-label="Hedging desk">
            <h2 className="display text-4xl sm:text-5xl">Run the desk</h2>
            <p className="mt-3 mb-6 max-w-xl text-[15px] leading-relaxed text-muted">
              You sold 100 three-month calls. Hold the right number of shares and the risk nearly
              disappears.
            </p>
            <HedgeDesk />
          </section>

          <section id="stage-checks" aria-label="Check yourself" className="mt-20">
            <h2 className="display text-4xl">Check yourself</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {OPTION_CHECKS.map((c, n) => (
                <CheckCard key={c.prompt} paperId={OPTION_CHECKS_ID} index={n} c={c} />
              ))}
            </div>
          </section>

          <nav aria-label="Stages" className="mt-20">
            <h2 className="display text-3xl">Revisit a stage</h2>
            <ol className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-5">
              {STAGES.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      goTo(s.id);
                    }}
                    className="block h-full w-full bg-card px-4 py-3 text-left text-sm hover:bg-surface"
                  >
                    <span className="num block text-xs text-accent">{two(i + 1)}</span>
                    {s.name}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted">
            Every number is computed on this page from the formulas shown. These are teaching
            models: zero interest rates, no dividends, constant volatility unless you change it. Not
            trading advice.
          </p>
        </div>
      </div>
    </article>
  );
}

/** The screen height that counts as "where the reader is": the middle of the text area. */
function viewCentre(view: HTMLElement | null): number {
  if (!isPhone()) return window.innerHeight / 2;
  const top = 56 + (view?.clientHeight ?? 0);
  return (top + window.innerHeight - 64) / 2;
}

function Numbers({ stage, u }: { stage: JourneyStage; u: number }) {
  const p = frameAt([stage], 0.2 + 0.6 * clamp(u, 0, 1)).params;
  return (
    <dl className="grid grid-cols-2 gap-x-4 md:block md:divide-y md:divide-line">
      {stage.readouts(p, u).map((r) => (
        <div
          key={r.label}
          className="border-b border-line py-1.5 md:flex md:items-baseline md:justify-between md:gap-3 md:border-0"
        >
          <dt className="text-xs text-muted">{r.label}</dt>
          <dd className="num text-sm whitespace-nowrap">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Formula({ math }: { math: string }) {
  return <p className="num mt-3 rounded-lg bg-well px-3 py-2 text-[13px]">{math}</p>;
}

function Panel({ stage, u }: { stage: JourneyStage; u: number }) {
  const p = frameAt([stage], 0.2 + 0.6 * clamp(u, 0, 1)).params;
  return (
    <div data-slot="card" className="rounded-2xl border border-line bg-card p-4">
      <Numbers stage={stage} u={u} />
      <Formula math={stage.math} />
      <div className="mt-3 border-t border-line pt-3">
        <StagePlot plot={stage.plot(p, u)} />
      </div>
    </div>
  );
}

function Ticks({ index, onPick }: { index: number; onPick: (id: string) => void }) {
  return (
    <div className="mt-2 flex gap-1">
      {STAGES.map((s, i) => (
        <button
          key={s.id}
          type="button"
          title={s.name}
          aria-label={`Go to stage ${i + 1}: ${s.name}`}
          aria-current={i === index ? 'step' : undefined}
          onClick={() => {
            onPick(s.id);
          }}
          className="group flex h-6 flex-1 items-center"
        >
          <span
            className={cn(
              'h-1.5 w-full rounded-full transition-colors',
              i === index ? 'bg-accent' : 'bg-line-strong group-hover:bg-muted',
            )}
          />
        </button>
      ))}
    </div>
  );
}

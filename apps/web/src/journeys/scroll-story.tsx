/**
 * A scroll-driven story. One 3D scene stays on screen while the stages scroll past; scroll position
 * drives the camera, the scene and every number (blend.ts). The words are ordinary page text, so a
 * story still reads without WebGL. Stages with `mathWords` keep their maths behind a tap.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';

import { SourceTags } from '@/learn/source-tags';
import { useMode } from '@/lib/mode';
import { cn } from '@/lib/utils';

import { frameAt } from './blend';
import { clamp } from './maths';
import { StagePlot } from './plot';
import type { Palette, ScenePoint, StoryScene, StoryStage } from './story';

export const two = (n: number) => String(n).padStart(2, '0');
const NO_ROOM = { left: 0, bottom: 0 };
/** Room for the words on the left and the panel below; the panel takes more of a short screen. */
const wideRoom = (width: number) => ({
  left: clamp(410 / Math.max(width, 1), 0.3, 0.46),
  bottom: clamp(0.14 + (900 - window.innerHeight) / 1500, 0.14, 0.28),
});
const isPhone = () => window.innerWidth < 768;

export function readPalette(): Palette {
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

export type SceneLoader<P extends object> = () => Promise<
  (canvas: HTMLCanvasElement, palette: Palette) => StoryScene<P>
>;

interface StageName {
  readonly id: string;
  readonly name: string;
}

interface Props<P extends object> {
  readonly stages: readonly StoryStage<P>[];
  /** Every scene setting at its resting value. Keep it, `stages` and `load` outside the component. */
  readonly rest: P;
  readonly load: SceneLoader<P>;
  /** What follows the story; it can jump back to any stage or section by id. */
  readonly children?: (goTo: (id: string) => void) => ReactNode;
}

type Open = 'numbers' | 'maths' | 'wrong';

/** Brings a stage, or a section after the story, into view. */
function goTo(id: string): void {
  const el = document.getElementById(`stage-${id}`);
  if (!el) return;
  const r = el.getBoundingClientRect();
  const view = document.querySelector<HTMLElement>('[data-slot="story-view"]');
  const isStage = el.closest('[data-slot="story"]') !== null;
  const top = isStage ? r.top + r.height / 2 - viewCentre(view) : r.top - 72;
  window.scrollTo({ top: window.scrollY + top });
}

export function ScrollStory<P extends object>({ stages, rest, load, children }: Props<P>) {
  const count = stages.length;
  const maxLabels = Math.max(...stages.map((s) => s.labels.length));
  const [open, setOpen] = useState<Open>('numbers');
  const track = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const [hud, setHud] = useState({ index: 0, u: 0 });
  const [flat, setFlat] = useState(false);
  const [params] = useSearchParams();
  const wanted = params.get('stage');
  // A scene takes its colours when it is built, so a change of mode builds it again.
  const mode = useMode();

  // The layout scrolls new pages to the top; deep links go to their stage just after that.
  useEffect(() => {
    if (!wanted) return;
    const id = requestAnimationFrame(() => {
      goTo(wanted);
    });
    return () => {
      cancelAnimationFrame(id);
    };
  }, [wanted]);

  useEffect(() => {
    let scene: StoryScene<P> | null = null;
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
      const target = clamp(((viewCentre(view.current) - box.top) / box.height) * count, 0, count);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const ease = still || Number.isNaN(shown) || Math.abs(target - shown) > 2;
      const f = ease ? target : shown + (target - shown) * (1 - Math.exp(-dt * 9));
      if (!dirty && Math.abs(f - shown) < 1e-5) return;
      shown = f;
      dirty = false;
      const frame = frameAt(stages, f, rest);
      const k = `${frame.index}:${Math.round(frame.u * 60)}`;
      if (k !== key) {
        key = k;
        setHud({ index: frame.index, u: Math.round(frame.u * 60) / 60 });
        // A new stage has new label text: draw once more to measure it.
        dirty = true;
      }
      if (!scene) return;
      scene.render(
        frame.params,
        frame.camera,
        isPhone() ? NO_ROOM : wideRoom(view.current?.clientWidth ?? 1200),
      );
      const x = f - frame.index;
      const seen = clamp((0.5 - Math.abs(x - 0.5) - 0.1) / 0.08, 0, 1);
      const width = view.current?.clientWidth ?? 0;
      labels.current.forEach((el, i) => {
        if (!el) return;
        const label = stages[frame.index]?.labels[i];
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

    load()
      .then((make) => {
        if (stopped || !canvas.current) return;
        scene = make(canvas.current, readPalette());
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
  }, [stages, rest, load, count, mode]);

  const stage = stages[hud.index] ?? stages[0];
  if (!stage) return null;
  const shared = { rest };
  return (
    <>
      <div className="relative border-t border-line [--view:40svh] [@media(max-height:700px)]:[--view:30svh]">
        <div
          ref={view}
          data-slot="story-view"
          className="sticky top-14 z-10 h-(--view) overflow-hidden border-b border-line bg-ink md:top-0 md:z-0 md:h-svh md:border-b-0"
        >
          <canvas key={mode} ref={canvas} className="block h-full w-full" aria-hidden />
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
            {Array.from({ length: maxLabels }, (_, i) => (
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
            <Panel {...shared} stage={stage} u={hud.u} />
            <Ticks stages={stages} index={hud.index} onPick={goTo} />
          </div>
        </div>

        <div ref={track} data-slot="story" className="pointer-events-none relative md:-mt-[100svh]">
          {stages.map((s, i) => (
            <section
              key={s.id}
              id={`stage-${s.id}`}
              aria-label={`Stage ${i + 1}: ${s.name}`}
              className="h-[150svh] md:h-[190svh]"
            >
              <div className="sticky top-[calc(var(--view)+3.5rem)] h-[calc(100svh-var(--view)-7.5rem)] overflow-y-auto overflow-x-hidden px-4 pt-4 md:overflow-hidden md:top-0 md:flex md:h-svh md:max-w-[350px] md:flex-col md:justify-center md:pt-0 md:pl-10 lg:max-w-[400px]">
                <div className="pointer-events-auto">
                  <p className="num text-xs text-accent">
                    {two(i + 1)} <span className="text-muted">/ {s.name}</span>
                  </p>
                  <h2 className="display mt-1 text-3xl md:mt-2 md:text-5xl">{s.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed md:mt-4 md:text-[15px]">{s.text}</p>
                  {s.points.length > 0 && (
                    <ul className="mt-5 hidden space-y-2 border-t border-line pt-4 text-sm text-muted md:block">
                      {s.points.map((x) => (
                        <li key={x} className="flex gap-2.5">
                          <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent" />
                          {x}
                        </li>
                      ))}
                    </ul>
                  )}
                  {s.sources && <SourceTags refs={s.sources} className="mt-3 md:mt-5" />}
                  {s.wrong && s.mathWords && (
                    <Tabs open={open} onOpen={setOpen} className="mt-3 md:mt-5" />
                  )}
                  <Detail stage={s} open={open} />
                  <div className="mt-3 md:hidden">
                    {open === 'numbers' && (
                      <Numbers {...shared} stage={s} u={i === hud.index ? hud.u : 0.5} />
                    )}
                    {!s.mathWords && <Formula math={s.math} />}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>

      {children?.(goTo)}
    </>
  );
}

function Tabs({
  open,
  onOpen,
  className,
}: {
  open: Open;
  onOpen: (o: Open) => void;
  className?: string;
}) {
  const tabs = [
    { id: 'maths', label: 'The maths' },
    { id: 'wrong', label: 'What goes wrong' },
  ] as const;
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-expanded={open === t.id}
          onClick={() => {
            onOpen(open === t.id ? 'numbers' : t.id);
          }}
          className={cn(
            'rounded-full border px-3 py-1.5 text-xs transition-colors',
            open === t.id
              ? 'border-accent bg-accent text-on-accent'
              : 'border-line-strong hover:border-accent',
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/** What a tap opens: the equation with its meaning, or the failure and its catch. */
function Detail({
  stage,
  open,
}: {
  stage: Pick<StoryStage, 'math' | 'mathWords' | 'wrong'>;
  open: Open;
}) {
  if (open === 'maths' && stage.mathWords)
    return (
      <div className="mt-3">
        <Formula math={stage.math} />
        <p className="mt-2 text-sm leading-relaxed text-muted">{stage.mathWords}</p>
      </div>
    );
  if (open === 'wrong' && stage.wrong)
    return (
      <dl className="mt-3 space-y-2 border-l-2 border-ask/60 pl-3 text-sm leading-relaxed">
        <div>
          <dt className="sr-only">What goes wrong</dt>
          <dd>{stage.wrong.breaks}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Caught by</dt>
          <dd>{stage.wrong.caught}</dd>
        </div>
      </dl>
    );
  return null;
}

/** The list of stages at the end of a story. */
export function StageIndex({
  stages,
  goTo,
}: {
  stages: readonly StageName[];
  goTo: (id: string) => void;
}) {
  return (
    <nav aria-label="Stages">
      <h2 className="display text-3xl">Revisit a stage</h2>
      <ol className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-4">
        {stages.map((s, i) => (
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
  );
}

/** The screen height that counts as "where the reader is": the middle of the text area. */
function viewCentre(view: HTMLElement | null): number {
  if (!isPhone()) return window.innerHeight / 2;
  const top = 56 + (view?.clientHeight ?? 0);
  return (top + window.innerHeight - 64) / 2;
}

interface StageView<P extends object> {
  readonly stage: StoryStage<P>;
  readonly rest: P;
  readonly u: number;
}

const paramsOf = <P extends object>({ stage, rest, u }: StageView<P>) =>
  frameAt([stage], 0.2 + 0.6 * clamp(u, 0, 1), rest).params;

function Numbers<P extends object>(view: StageView<P>) {
  const { stage, u } = view;
  const p = paramsOf(view);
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

function Panel<P extends object>(view: StageView<P>) {
  const { stage, u } = view;
  return (
    <div data-slot="card" className="rounded-2xl border border-line bg-card p-4">
      <Numbers {...view} />
      {!stage.mathWords && <Formula math={stage.math} />}
      <div className="mt-3 border-t border-line pt-3">
        <StagePlot plot={stage.plot(paramsOf(view), u)} />
      </div>
    </div>
  );
}

function Ticks({
  stages,
  index,
  onPick,
}: {
  stages: readonly StageName[];
  index: number;
  onPick: (id: string) => void;
}) {
  return (
    <div className="mt-2 flex gap-1">
      {stages.map((s, i) => (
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

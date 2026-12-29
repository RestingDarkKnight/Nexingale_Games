/**
 * The volatility instrument: four controls of one model (rough Bergomi) and the surface it makes.
 * Every change reprices the options on 1,500 simulated futures; nothing is drawn by hand.
 */
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Row, Slider } from '@/journeys/controls';
import { clamp } from '@/journeys/maths';
import { StagePlot } from '@/journeys/plot';
import { readPalette } from '@/journeys/scroll-story';

import { curve, pc } from '../format';
import { fbm, readSurface, skewAt, surface, type SurfaceSettings } from './maths';
import type { VolScene } from './scene';
import { VOL_REST } from './space';

const PRESETS: readonly { readonly name: string; readonly set: SurfaceSettings }[] = [
  { name: 'Textbook', set: { level: 0.2, lean: 0, wild: 0, h: 0.5 } },
  { name: 'Smooth', set: { level: 0.2, lean: -0.7, wild: 1.5, h: 0.45 } },
  { name: 'Rough', set: { level: 0.2, lean: -0.7, wild: 1.5, h: 0.1 } },
  { name: 'Panic', set: { level: 0.38, lean: -0.85, wild: 2.2, h: 0.07 } },
];
const START = PRESETS[2]?.set ?? { level: 0.2, lean: -0.7, wild: 1.5, h: 0.1 };
const PARAMS = { ...VOL_REST, surf: 1, slice: 0 };
const NO_ROOM = { left: 0, bottom: 0 };
const TURN = { yaw: -0.6, pitch: 0.42 };

function verdict(set: SurfaceSettings): string {
  if (set.wild < 0.1)
    return 'Volatility never moves, so every option agrees. This is the Black–Scholes world.';
  if (Math.abs(set.lean) < 0.12)
    return 'A smile without a side: big moves either way are likelier than the textbook says.';
  if (set.lean > 0)
    return 'Leaning the other way: volatility rises with the price, as it can for some commodities.';
  if (set.h < 0.2)
    return 'Rough volatility: steep at the front, easing off with time, as share index markets tend to look.';
  return 'The lean is there, but the front edge is too gentle for a real index market.';
}

export function SurfaceDesk() {
  const [set, setSet] = useState(START);
  const slow = useDeferredValue(set);
  const grid = useMemo(() => surface(slow), [slow]);
  const path = useMemo(() => fbm(512, slow.h, 3), [slow.h]);
  const change = (part: Partial<SurfaceSettings>) => {
    setSet((s) => ({ ...s, ...part }));
  };
  const top = Math.max(...path.map((x) => Math.abs(x)), 1e-6);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <section
          data-slot="card"
          className="overflow-hidden rounded-2xl border border-line bg-card"
        >
          <SurfaceView grid={grid} />
          <p className="border-t border-line px-5 py-4 text-sm" aria-live="polite">
            {verdict(slow)}
          </p>
        </section>
        <div className="grid gap-4 sm:grid-cols-2">
          <section data-slot="card" className="rounded-2xl border border-line bg-card p-4">
            <StagePlot
              plot={{
                title: 'By strike: two weeks (violet), one year (teal)',
                x: [84, 116],
                y: [0, Math.max(0.5, readSurface(grid, 84, 0.04))],
                xLabel: 'strike, ₹84 to ₹116',
                lines: [
                  { points: curve(84, 116, (k) => readSurface(grid, k, 1)), tone: 'stock' },
                  { points: curve(84, 116, (k) => readSurface(grid, k, 0.04)), tone: 'option' },
                ],
              }}
            />
          </section>
          <section data-slot="card" className="rounded-2xl border border-line bg-card p-4">
            <StagePlot
              plot={{
                title: 'What this roughness looks like over time',
                x: [0, 512],
                y: [-top, top],
                xLabel: 'time',
                lines: [
                  {
                    points: Array.from(path, (v, i) => [i, v] as const),
                    tone: 'option',
                  },
                ],
              }}
            />
          </section>
        </div>
      </div>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.name}
              size="sm"
              onClick={() => {
                setSet(p.set);
              }}
            >
              {p.name}
            </Button>
          ))}
        </div>
        <Slider
          label="Expected volatility"
          shown={pc(set.level)}
          min={8}
          max={60}
          value={Math.round(set.level * 100)}
          onChange={(v) => {
            change({ level: v / 100 });
          }}
        />
        <Slider
          label="Lean: do falls bring storms?"
          shown={set.lean.toFixed(2).replace('-', '−')}
          min={-95}
          max={95}
          value={Math.round(set.lean * 100)}
          onChange={(v) => {
            change({ lean: v / 100 });
          }}
        />
        <Slider
          label="How much volatility moves"
          shown={set.wild.toFixed(1)}
          min={0}
          max={30}
          value={Math.round(set.wild * 10)}
          onChange={(v) => {
            change({ wild: v / 10 });
          }}
        />
        <Slider
          label="Roughness H (lower is rougher)"
          shown={set.h.toFixed(2)}
          min={5}
          max={50}
          value={Math.round(set.h * 100)}
          onChange={(v) => {
            change({ h: v / 100 });
          }}
        />
        <dl className="divide-y divide-line border-y border-line text-sm">
          <Row label="At the money, one month" value={pc(readSurface(grid, 100, 21 / 252), 1)} />
          <Row
            label="Lean at two weeks"
            value={skewAt(grid, 10 / 252)
              .toFixed(2)
              .replace('-', '−')}
          />
          <Row label="Lean at one year" value={skewAt(grid, 1).toFixed(2).replace('-', '−')} />
        </dl>
        <p className="text-xs leading-relaxed text-muted">
          The model is rough Bergomi, the one the signature paper tests itself against. Prices come
          from 1,500 simulated futures, so far corners carry a little noise.
        </p>
      </div>
    </div>
  );
}

/** The surface in 3D. Drag, or use the arrow keys, to turn it. */
function SurfaceView({ grid }: { grid: readonly (readonly number[])[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<VolScene | null>(null);
  const [ready, setReady] = useState(false);
  const [flat, setFlat] = useState(false);
  const [turn, setTurn] = useState(TURN);
  const [size, setSize] = useState(0);
  const from = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  useEffect(() => {
    let stopped = false;
    const el = canvas.current;
    const watch = new ResizeObserver(() => {
      if (el) {
        scene.current?.resize(el.clientWidth, el.clientHeight);
        setSize(el.clientWidth);
      }
    });
    import('./scene')
      .then(({ VolScene: Scene }) => {
        if (stopped || !el) return;
        scene.current = new Scene(el, readPalette());
        scene.current.resize(el.clientWidth, el.clientHeight);
        watch.observe(el);
        setReady(true);
      })
      .catch(() => {
        if (!stopped) setFlat(true);
      });
    return () => {
      stopped = true;
      watch.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready) scene.current?.setSurface(grid);
  }, [ready, grid]);
  useEffect(() => {
    if (!ready) return;
    const far = 8.6;
    const flatPart = far * Math.cos(turn.pitch);
    scene.current?.render(
      PARAMS,
      {
        pos: [
          flatPart * Math.sin(turn.yaw),
          0.7 + far * Math.sin(turn.pitch),
          0.3 + flatPart * Math.cos(turn.yaw),
        ],
        look: [0, 0.7, 0.3],
      },
      NO_ROOM,
    );
  }, [ready, grid, turn, size]);

  const rotate = (yaw: number, pitch: number) => {
    setTurn({ yaw, pitch: clamp(pitch, 0.08, 1.3) });
  };
  if (flat)
    return (
      <p className="p-6 text-sm text-muted">
        The 3D view needs WebGL. The charts below still work.
      </p>
    );
  return (
    <div className="relative">
      <canvas
        ref={canvas}
        tabIndex={0}
        role="img"
        aria-label="Implied volatility surface. Arrow keys turn it."
        className="block h-[300px] w-full cursor-grab touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-accent active:cursor-grabbing sm:h-[400px]"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          from.current = { x: e.clientX, y: e.clientY, ...turn };
        }}
        onPointerMove={(e) => {
          const f = from.current;
          if (f) rotate(f.yaw - (e.clientX - f.x) * 0.008, f.pitch + (e.clientY - f.y) * 0.006);
        }}
        onPointerUp={() => {
          from.current = null;
        }}
        onPointerCancel={() => {
          from.current = null;
        }}
        onKeyDown={(e) => {
          const step = {
            ArrowLeft: [0.12, 0],
            ArrowRight: [-0.12, 0],
            ArrowUp: [0, 0.08],
            ArrowDown: [0, -0.08],
          }[e.key];
          if (!step) return;
          e.preventDefault();
          rotate(turn.yaw + (step[0] ?? 0), turn.pitch + (step[1] ?? 0));
        }}
      />
      <p className="pointer-events-none absolute inset-x-5 top-4 flex justify-between text-xs text-muted">
        <span>Left to right: strike. Near edge: ends soonest.</span>
        <span className="hidden sm:inline">Drag to turn</span>
      </p>
    </div>
  );
}

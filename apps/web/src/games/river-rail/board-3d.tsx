import { riverRail as rr } from '@trading-arena/engine';
import { Check, Map as MapIcon, Minus, Plus, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';

import { cn } from '@/lib/utils';

import type { BoardMapProps } from './board-map';
import { bonusText, KIND_ICON, marketLabel, SEATS, townLabel } from './look';
import type { BoardScene } from './scene';

const css = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888888';

/** Turns the hidden industry icons into pictures the 3D board can print on its signs. */
async function loadIcons(from: HTMLElement): Promise<Record<rr.Kind, HTMLImageElement>> {
  const out = await Promise.all(
    rr.KINDS.map(async (kind, i) => {
      const img = new Image(96, 96);
      const svg = from.children[i];
      img.src = `data:image/svg+xml,${encodeURIComponent(svg ? new XMLSerializer().serializeToString(svg) : '')}`;
      await img.decode();
      return [kind, img] as const;
    }),
  );
  return Object.fromEntries(out) as Record<rr.Kind, HTMLImageElement>;
}

interface Finger {
  x: number;
  y: number;
}

/** The comic-book 3D board. Names are ordinary buttons laid over it, so they work without a mouse. */
export function Board3D(props: BoardMapProps & { onFlat: () => void; onFail: () => void }) {
  const { table, hotTowns, hotLines, chosenLines, focus, onTown, onLine, onFlat, onFail } = props;
  const map = rr.MAPS[table.map];
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const icons = useRef<HTMLDivElement>(null);
  const names = useRef(new Map<string, HTMLElement>());
  const scene = useRef<BoardScene | null>(null);
  const [ready, setReady] = useState(false);
  const [touched, setTouched] = useState(false);
  const [near, setNear] = useState(false);

  const place = useCallback(() => {
    const s = scene.current;
    if (!s) return;
    setNear(s.zoom > 1.02);
    for (const [id, el] of names.current) {
      const l = rr.LINE.get(id);
      const at = (p: string) => rr.TOWN.get(p) ?? rr.MARKET.get(p) ?? { x: 0, y: 0 };
      const p = l
        ? s.project((at(l.a).x + at(l.b).x) / 2, (at(l.a).y + at(l.b).y) / 2, 0.1)
        : s.project(at(id).x, at(id).y + (rr.MARKET.has(id) ? 25 : 17), 0);
      el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, ${l ? '-50%' : '0'})`;
    }
  }, []);

  useEffect(() => {
    let stopped = false;
    const el = box.current;
    const resize = () => {
      if (el) scene.current?.resize(el.clientWidth, el.clientHeight);
    };
    const watch = new ResizeObserver(resize);
    Promise.all([import('./scene'), icons.current ? loadIcons(icons.current) : null])
      .then(([{ BoardScene: Scene }, pictures]) => {
        if (stopped || !canvas.current || !el || !pictures) return;
        scene.current = new Scene(
          canvas.current,
          map.id,
          {
            seats: SEATS.map((s) => s.color),
            accent: css('--color-accent'),
            icons: pictures,
          },
          {
            small: el.clientWidth < 520,
            still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            onView: place,
          },
        );
        watch.observe(el);
        resize();
        setReady(true);
      })
      .catch(() => {
        if (!stopped) onFail();
      });
    return () => {
      stopped = true;
      watch.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
    // The board is built once for a map; `onFail` only matters while it loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map.id, place]);

  useEffect(() => {
    if (!ready) return;
    scene.current?.update({ table, hotTowns, hotLines, focus });
    place();
  }, [ready, table, hotTowns, hotLines, focus, place]);

  /* One finger turns the whole map, or moves it once you have zoomed in. Two fingers zoom and turn. */
  const fingers = useRef(new Map<number, Finger>());
  const moved = useRef(false);
  const local = (e: { clientX: number; clientY: number }): Finger => {
    const r = box.current?.getBoundingClientRect();
    return { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0) };
  };
  const down = (e: PointerEvent) => {
    if (fingers.current.size === 0) moved.current = false;
    fingers.current.set(e.pointerId, local(e));
  };
  const move = (e: PointerEvent) => {
    const s = scene.current;
    const from = fingers.current.get(e.pointerId);
    if (!s || !from) return;
    const to = local(e);
    if (!moved.current) {
      if (Math.hypot(to.x - from.x, to.y - from.y) < 6) return;
      moved.current = true;
      setTouched(true);
    }
    box.current?.setPointerCapture(e.pointerId);
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const was = Math.hypot(from.x - other.x, from.y - other.y);
      const is = Math.hypot(to.x - other.x, to.y - other.y);
      s.zoomBy(is / Math.max(1, was), (to.x + other.x) / 2, (to.y + other.y) / 2);
      const spin =
        Math.atan2(to.y - other.y, to.x - other.x) - Math.atan2(from.y - other.y, from.x - other.x);
      if (Math.abs(spin) < 1) s.turnBy(spin);
    } else if (s.zoom > 1.02 && e.buttons !== 2) s.drag(from.x, from.y, to.x, to.y);
    else s.turnBy((from.x - to.x) * 0.005);
    fingers.current.set(e.pointerId, to);
  };
  const up = (e: PointerEvent) => {
    fingers.current.delete(e.pointerId);
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    // React's wheel listener cannot stop the page from scrolling, so this one is added by hand.
    const wheel = (e: WheelEvent) => {
      const s = scene.current;
      if (!s || (e.deltaY > 0 && s.zoom === 1)) return;
      e.preventDefault();
      setTouched(true);
      const r = el.getBoundingClientRect();
      s.zoomBy(Math.exp(-e.deltaY * 0.0016), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', wheel);
    };
  }, []);

  const named = (id: string) => (el: HTMLElement | null) => {
    if (el) names.current.set(id, el);
    else names.current.delete(id);
  };
  const tool =
    'grid h-9 w-9 place-items-center rounded-lg border-[1.5px] border-[#2a2035] bg-white text-[#2a2035] hover:bg-[#ffd93b]';

  return (
    <div
      ref={box}
      role="group"
      aria-label={`3D map of ${map.name}`}
      className={cn(
        'relative h-[clamp(300px,calc(100svh-17.5rem),126vw)] w-full cursor-grab overflow-hidden rounded-xl bg-[#ffd45e] bg-[radial-gradient(circle,#ffb53d_28%,transparent_30%)] bg-size-[14px_14px] select-none active:cursor-grabbing lg:h-[min(84svh,860px)]',
        near ? 'touch-none' : 'touch-pan-y',
      )}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onContextMenu={(e) => {
        e.preventDefault();
      }}
    >
      <div ref={icons} hidden>
        {rr.KINDS.map((k) => {
          const Icon = KIND_ICON[k];
          return <Icon key={k} width={96} height={96} color="#2a2035" strokeWidth={2} />;
        })}
      </div>
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute inset-0 h-full w-full"
        onClick={(e) => {
          const p = local(e);
          const hit = moved.current ? null : scene.current?.pick(p.x, p.y, hotLines);
          if (!hit) return;
          if ('line' in hit) onLine(hit.line);
          else onTown(hit.town);
        }}
      />
      {!ready && (
        <p className="absolute inset-0 grid place-items-center text-sm text-[#2a2035]">
          Setting up the board…
        </p>
      )}
      <div className={cn(!ready && 'invisible')}>
        {map.towns.map((t) => (
          <button
            key={t.id}
            ref={named(t.id)}
            type="button"
            aria-label={townLabel(t, table, hotTowns.has(t.id))}
            data-hot={hotTowns.has(t.id)}
            onClick={() => {
              onTown(t.id);
            }}
            className={cn(
              'absolute top-0 left-0 cursor-pointer border border-[#2a2035] px-1 text-[9.5px] leading-[1.35] font-semibold whitespace-nowrap sm:text-xs',
              hotTowns.has(t.id) || focus === t.id
                ? 'z-1 bg-accent text-on-accent'
                : 'bg-white text-[#2a2035]',
            )}
          >
            {t.name}
          </button>
        ))}
        {map.markets.map((m) => (
          <button
            key={m.id}
            ref={named(m.id)}
            type="button"
            aria-label={marketLabel(m, table)}
            onClick={() => {
              onTown(m.id);
            }}
            className={cn(
              'absolute top-0 left-0 cursor-pointer border-[1.5px] border-[#2a2035] px-1.5 shadow-[2px_2px_0_#2a2035] text-center text-[10px] leading-[1.3] font-bold whitespace-nowrap sm:text-[13px]',
              focus === m.id ? 'bg-accent text-on-accent' : 'bg-[#ffd93b] text-[#2a2035]',
            )}
          >
            {m.name}
            <span className="block text-[8.5px] font-normal opacity-85 sm:text-[11px]">
              {table.buyers.some((b) => b.market === m.id) ? bonusText(m) : 'No buyers'}
            </span>
          </button>
        ))}
        {[...hotLines].map((id) => {
          const l = rr.LINE.get(id);
          if (!l) return null;
          return (
            <button
              key={id}
              ref={named(id)}
              type="button"
              aria-label={`Link ${rr.placeName(l.a)} and ${rr.placeName(l.b)}`}
              aria-pressed={chosenLines.has(id)}
              onClick={() => {
                onLine(id);
              }}
              className={cn(
                'absolute top-0 left-0 z-2 grid h-6 w-6 cursor-pointer place-items-center rounded-full border-2 border-[#2a2035] shadow-md',
                chosenLines.has(id) ? 'bg-[#ffd93b] text-[#2a2035]' : 'bg-accent text-on-accent',
              )}
            >
              {chosenLines.has(id) ? (
                <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden />
              )}
            </button>
          );
        })}
      </div>
      <div
        className="absolute top-2 right-2 z-3 flex flex-col gap-1"
        onPointerDown={(e) => {
          e.stopPropagation();
        }}
      >
        <button
          type="button"
          aria-label="Zoom in"
          className={tool}
          onClick={() => {
            setTouched(true);
            scene.current?.zoomBy(1.5);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden />
        </button>
        {near && (
          <button
            type="button"
            aria-label="Zoom out"
            className={tool}
            onClick={() => scene.current?.zoomBy(1 / 1.5)}
          >
            <Minus className="h-4 w-4" aria-hidden />
          </button>
        )}
        {touched && (
          <button
            type="button"
            aria-label="Reset the view"
            className={tool}
            onClick={() => scene.current?.reset()}
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
          </button>
        )}
        <button type="button" aria-label="Flat map" className={tool} onClick={onFlat}>
          <MapIcon className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {ready && !touched && (
        <p className="pointer-events-none absolute top-2 left-2 rounded-md bg-[#2a2035] px-2 py-0.5 text-[11px] text-white">
          Drag to turn, pinch or scroll to zoom
        </p>
      )}
    </div>
  );
}

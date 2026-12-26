/** The 3D space of the market-maker journey. It draws whatever MakerParams say (see space.ts). */
import * as THREE from 'three';
import type { Line2 } from 'three/examples/jsm/lines/Line2.js';

import { clamp } from '../maths';
import { Stage3D, type Bars, type Sheet } from '../stage3d';
import type { Palette } from '../story';
import { CALLERS, HIGH, LOW, STEPS, honestAsk, honestBid, worth, type Day } from './maths';
import * as at from './space';
import type { MakerParams } from './space';

const N = 40;
type Dots = THREE.InstancedMesh<THREE.SphereGeometry, THREE.MeshLambertMaterial>;
type Threads = THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;

/** One recorded day: the mid, our two quotes, our trades, and the shares we hold. */
interface Tape {
  readonly id: at.TapeId;
  readonly mid: Line2;
  readonly bid: Line2;
  readonly ask: Line2;
  readonly fills: Dots;
  readonly stock: Bars;
}

export class MakerScene extends Stage3D<MakerParams> {
  readonly #tapes: readonly Tape[];
  readonly #guarded: Bars;
  readonly #hill: Sheet;
  readonly #risk: Sheet;
  readonly #fair: Sheet;
  readonly #honest: Sheet;
  readonly #flat: Line2;
  readonly #dot: THREE.Mesh;
  readonly #crowd: Threads;
  readonly #usual: readonly [Line2, Line2];
  readonly #results: Bars;
  readonly #beliefs: Threads;
  readonly #told: readonly [Line2, Line2, Line2];
  readonly #truth: Line2;
  readonly #books: Bars;
  readonly #m = new THREE.Matrix4();
  readonly #c = new THREE.Color();

  constructor(canvas: HTMLCanvasElement, palette: Palette) {
    super(canvas, palette);
    const c = this.colors;
    this.floorGrid();
    this.#tapes = (['plain', 'leaning', 'crash'] as const).map((id) => ({
      id,
      mid: this.line(c.fg, 2.5),
      bid: this.line(c.stock, 2),
      ask: this.line(c.option, 2),
      fills: this.instanced(
        new THREE.SphereGeometry(0.05, 12, 8),
        new THREE.MeshLambertMaterial({ color: 0xffffff }),
        STEPS * 2,
      ),
      stock: this.bars(STEPS),
    }));
    this.#guarded = this.bars(STEPS);
    this.#hill = this.sheet(N, N, c.fg, 5, 5);
    this.#risk = this.sheet(N, N, c.fg, 5, 5);
    this.#fair = this.sheet(N, N, c.fg, 5, 5);
    this.#honest = this.sheet(N, N, c.fg, 5, 5);
    this.#flat = this.line(c.strike, 3);
    this.#dot = this.marker(c.fg);
    this.#crowd = this.#threads(at.CROWD * at.CROWD_STEPS);
    this.#usual = [this.line(c.strike, 4), this.line(c.strike, 4)];
    this.#results = this.bars(at.BINS.count * 2);
    this.#beliefs = this.#threads(at.BELIEFS().length * CALLERS);
    this.#told = [this.line(c.fg, 3.5), this.line(c.stock, 2.5), this.line(c.option, 2.5)];
    this.#truth = this.line(c.strike, 3);
    this.#books = this.bars(at.BOOKS().length + 1);
  }

  protected place(p: readonly [number, number, number]) {
    return p;
  }

  /** Many thin lines in one object, `count` pieces in all. */
  #threads(count: number): Threads {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', this.attr(count * 6));
    geo.setAttribute('color', this.attr(count * 6));
    const l = new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({ vertexColors: true, depthWrite: false }),
    );
    l.frustumCulled = false;
    this.track(l);
    return l;
  }

  /** Lays the threads out step by step, so a draw range shows the first steps of them all. */
  #weave(
    l: Threads,
    rows: readonly (readonly number[])[],
    place: (step: number, v: number, row: number) => readonly [number, number, number],
    tint: (row: readonly number[], c: THREE.Color) => void,
  ): void {
    const pos = l.geometry.getAttribute('position') as THREE.BufferAttribute;
    const col = l.geometry.getAttribute('color') as THREE.BufferAttribute;
    rows.forEach((row, k) => {
      tint(row, this.#c);
      for (let i = 0; i + 1 < row.length; i++)
        for (const e of [0, 1]) {
          const v = (i * rows.length + k) * 2 + e;
          pos.setXYZ(v, ...place(i + e, row[i + e] ?? 0, k));
          col.setXYZ(v, this.#c.r, this.#c.g, this.#c.b);
        }
    });
    pos.needsUpdate = true;
    col.needsUpdate = true;
  }

  protected apply(p: MakerParams): void {
    this.#tapes.forEach((t) => {
      this.#drawTape(t, p[t.id], p.now);
    });
    if (this.fade(this.#guarded, p.crash))
      this.when('guarded', [p.now], () => {
        this.#drawStock(this.#guarded, 'crash', at.GUARDED(), p.now, 1.5, this.colors.strike);
      });
    this.#drawSheets(p);
    this.#drawCrowd(p);
    this.#drawResults(p);
    this.#drawLearning(p);
    this.#drawBooks(p);
  }

  #drawTape(t: Tape, weight: number, now: number): void {
    const on = this.fade(t.mid, weight);
    this.fade(t.bid, weight * 0.8);
    this.fade(t.ask, weight * 0.8);
    this.fade(t.fills, weight);
    this.fade(t.stock, weight);
    if (!on) return;
    this.when(t.id, [Math.round(now * STEPS)], () => {
      const d = at.TAPES[t.id]();
      const upto = d.path.slice(0, Math.max(2, Math.round(now * STEPS)));
      const trace = (l: Line2, of: 'price' | 'bid' | 'ask') => {
        this.setLine(
          l,
          upto.flatMap((m) => [...at.onTape(t.id, m.t, m[of])]),
        );
      };
      trace(t.mid, 'price');
      trace(t.bid, 'bid');
      trace(t.ask, 'ask');
      let n = 0;
      for (const m of upto) {
        for (const [hit, price, color] of [
          [m.bought, m.bid, this.colors.stock],
          [m.sold, m.ask, this.colors.option],
        ] as const) {
          if (!hit) continue;
          this.#m.setPosition(...at.onTape(t.id, m.t, price));
          t.fills.setMatrixAt(n, this.#m);
          t.fills.setColorAt(n++, color);
        }
      }
      t.fills.count = n;
      t.fills.instanceMatrix.needsUpdate = true;
      if (t.fills.instanceColor) t.fills.instanceColor.needsUpdate = true;
      this.#drawStock(t.stock, t.id, d, now, 0.8);
    });
  }

  /** Shares held through the day: up when long, down when short. */
  #drawStock(b: Bars, id: at.TapeId, d: Day, now: number, z: number, color?: THREE.Color): void {
    d.path.forEach((m, i) => {
      const h = m.t <= now + 1e-9 ? at.stockHeight(id, m.q) : 0;
      const [x] = at.onStock(id, m.t, 0);
      const c = color ?? (m.q >= 0 ? this.colors.stock : this.colors.option);
      const from = at.STOCK_BASE + Math.min(0, h);
      this.box(b, i, [x, from, z], [h ? 0.028 : 0, Math.abs(h), 0.3], c);
    });
  }

  #drawSheets(p: MakerParams): void {
    const paint = (
      s: Sheet,
      name: string,
      weight: number,
      color: THREE.Color,
      place: (i: number, j: number) => readonly [number, number, number],
    ) => {
      if (this.fadeSheet(s, weight))
        this.when(name, [1], () => {
          s.set((i, j, c) => {
            const q = place(i / N, j / N);
            c.copy(this.colors.ink).lerp(color, 0.14 + clamp(q[1] / 2.1, 0, 1) * 0.7);
            return q;
          });
        });
    };
    const { stock, option } = this.colors;
    paint(this.#hill, 'hill', p.hill, stock, (x, z) => at.onHill(x * at.GAP_MAX, z * at.GAP_MAX));
    paint(this.#risk, 'risk', p.risk, option, (x, z) => at.onRisk((2 * x - 1) * at.HELD_MAX, z));
    paint(this.#fair, 'fair', p.fair, stock, (x, z) => at.onFair((2 * x - 1) * at.FAIR_MAX, z));
    paint(this.#honest, 'honest', p.honest, option, (x, z) => at.onHonest(x, z));
    if (this.fade(this.#flat, p.fair))
      this.when('flat', [1], () => {
        this.setLine(this.#flat, [...at.onFair(0, 1), ...at.onFair(0, 0)]);
      });
    const spots: readonly (readonly [number, readonly [number, number, number]])[] = [
      [p.hill, at.onHill(p.bidGap, p.askGap)],
      [p.risk, at.onRisk(p.held, p.left)],
      [p.fair, at.onFair(p.held, p.left)],
      [p.honest, at.onHonest(p.belief, p.informed)],
    ];
    const [weight, where] = spots.reduce((a, b) => (b[0] > a[0] ? b : a));
    this.fade(this.#dot, weight);
    this.#dot.position.set(...where);
  }

  #drawCrowd(p: MakerParams): void {
    const on = this.fade(this.#crowd, p.crowd * 0.5);
    this.#usual.forEach((l) => this.fade(l, p.crowd));
    if (!on) return;
    this.when('crowd', [1], () => {
      const rows = at.INVENTORIES();
      this.#weave(
        this.#crowd,
        rows,
        (i, q, k) => at.onCrowd(i, q, -1.9 + (3.6 * k) / rows.length),
        (row, c) => {
          const end = row[row.length - 1] ?? 0;
          c.copy(end > 0 ? this.colors.stock : end < 0 ? this.colors.option : this.colors.muted);
        },
      );
    });
    const last = Math.max(1, Math.round(clamp(p.seen, 0, 1) * at.CROWD_STEPS));
    this.#crowd.geometry.setDrawRange(0, last * at.CROWD * 2);
    this.when('usual', [last], () => {
      const sd = at.INVENTORY_SD().slice(0, last + 1);
      this.#usual.forEach((l, k) => {
        this.setLine(
          l,
          sd.flatMap((v, i) => [...at.onCrowd(i, k ? -v : v)]),
        );
      });
    });
  }

  #drawResults(p: MakerParams): void {
    if (!this.fade(this.#results, p.results)) return;
    this.when('results', [1], () => {
      const { plain, leaning } = at.RESULTS();
      const { lo, hi, count } = at.BINS;
      [plain, leaning].forEach((r, row) => {
        at.binned(r.profits).forEach((share, i) => {
          const profit = lo + ((i + 0.5) * (hi - lo)) / count;
          const [x, y, z] = at.onResult(profit, share, row ? 1 : 0);
          const c = row ? this.colors.stock : this.colors.option;
          this.box(this.#results, row * count + i, [x, 0, z], [0.14, y, 0.5], c);
        });
      });
    });
  }

  #drawLearning(p: MakerParams): void {
    const on = this.fade(this.#beliefs, p.learn * 0.35);
    this.#told.forEach((l) => this.fade(l, p.learn));
    this.fade(this.#truth, p.learn * 0.9);
    if (!on) return;
    const rows = at.BELIEFS();
    this.when('beliefs', [1], () => {
      this.#weave(
        this.#beliefs,
        rows,
        (i, b, k) => at.onLearn(i, worth(b), -1.9 + (3.4 * k) / rows.length),
        (_, c) => c.copy(this.colors.stock),
      );
      this.setLine(this.#truth, [...at.onLearn(0, HIGH), ...at.onLearn(CALLERS, HIGH)]);
    });
    const last = Math.max(1, Math.round(clamp(p.heard, 0, 1) * CALLERS));
    this.#beliefs.geometry.setDrawRange(0, last * rows.length * 2);
    this.when('told', [last], () => {
      const path = at.TOLD_PATH().slice(0, last + 1);
      const quotes = [
        worth,
        (b: number) => honestBid(b, at.KNOWERS),
        (b: number) => honestAsk(b, at.KNOWERS),
      ];
      this.#told.forEach((l, k) => {
        this.setLine(
          l,
          path.flatMap((b, i) => [...at.onLearn(i, quotes[k]?.(b) ?? LOW)]),
        );
      });
    });
  }

  #drawBooks(p: MakerParams): void {
    if (!this.fade(this.#books, p.books)) return;
    this.when('books', [p.counted], () => {
      const c = this.colors;
      const entries = at.BOOKS();
      entries.forEach((e, i) => {
        const { from, add } = at.bookBar(i, p.counted);
        const [x, y] = at.onBooks(i, from);
        const [, h] = at.onBooks(i, add);
        this.box(this.#books, i, [x, y, 0], [0.8, h, 0.9], e.amount > 0 ? c.stock : c.option);
      });
      const n = entries.length;
      const whole = clamp(p.counted * (n + 1) - n, 0, 1);
      const [x, h] = at.onBooks(n, at.kept(entries) * whole);
      this.box(this.#books, n, [x, 0, 0], [0.8, h, 0.9], c.fg);
    });
  }
}

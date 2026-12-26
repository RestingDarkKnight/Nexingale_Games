/** The 3D space of the order journey. It draws whatever OrderParams say (see space.ts). */
import * as THREE from 'three';
import type { Line2 } from 'three/examples/jsm/lines/Line2.js';

import { clamp } from '../maths';
import { Stage3D, type Sheet } from '../stage3d';
import type { Palette } from '../story';
import {
  AFTER_STEPS,
  ASKS,
  BIDS,
  TAKE_COST,
  fillChance,
  regret,
  restCost,
  upChance,
} from './maths';
import * as at from './space';
import type { OrderParams } from './space';

const N = 40;
const LIVES = 110;
type Bars = THREE.InstancedMesh<THREE.BoxGeometry, THREE.MeshLambertMaterial>;

export class OrderScene extends Stage3D<OrderParams> {
  readonly #now: Bars;
  readonly #past: Bars;
  readonly #eaten: Bars;
  readonly #ball: THREE.Mesh;
  readonly #stem: Line2;
  readonly #stops: Bars;
  readonly #wire: Line2;
  readonly #packet: THREE.Mesh;
  readonly #line: Bars;
  readonly #gate: Line2;
  readonly #race: Sheet;
  readonly #odds: Sheet;
  readonly #trail: Line2;
  readonly #dot: THREE.Mesh;
  readonly #even: Line2;
  readonly #lives: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  readonly #means: readonly [Line2, Line2, Line2];
  readonly #impact: Sheet;
  readonly #slice: Sheet;
  readonly #cut: Line2;
  readonly #cutWall: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly #bill: Bars;
  readonly #m = new THREE.Matrix4();
  readonly #c = new THREE.Color();

  constructor(canvas: HTMLCanvasElement, palette: Palette) {
    super(canvas, palette);
    const c = this.colors;
    this.floorGrid();
    this.#now = this.#bars(at.LEVELS * 2);
    this.#past = this.#bars(at.LEVELS * 2 * (at.PAST - 1));
    this.#eaten = this.#bars(at.LEVELS);
    this.#ball = this.marker(c.fg, 0.13);
    this.#stem = this.line(c.fg, 1.5);
    this.#stops = this.#bars(at.STOPS.length);
    this.#wire = this.line(c.muted, 3);
    this.setLine(this.#wire, [...at.onWire(0, 0.55), ...at.onWire(at.STOPS.length - 1, 0.55)]);
    this.#packet = this.marker(c.option, 0.12);
    this.#line = this.#bars(at.QUEUE.length);
    this.#gate = this.line(c.strike, 4);
    this.setLine(this.#gate, [2.76, 0.01, -0.8, 2.76, 0.01, 0.8]);
    this.#race = this.sheet(N, N, c.fg, 5, 5);
    this.#odds = this.sheet(N, N, c.fg, 5, 5);
    this.#trail = this.line(c.fg, 2.5);
    this.#trail.material.depthTest = false;
    this.#dot = this.marker(c.fg);
    this.#even = this.line(c.strike, 4);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', this.attr(LIVES * AFTER_STEPS * 6));
    geo.setAttribute('color', this.attr(LIVES * AFTER_STEPS * 6));
    this.#lives = new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({ vertexColors: true, depthWrite: false }),
    );
    this.#lives.frustumCulled = false;
    this.track(this.#lives);
    this.#means = [this.line(c.muted, 1.5), this.line(c.option, 5), this.line(c.stock, 5)];

    this.#impact = this.sheet(N, N, c.fg, 5, 5);
    this.#slice = this.sheet(N, N, c.fg, 5, 5);
    this.#cut = this.line(c.fg, 4);
    this.#cutWall = this.wall(c.option);
    this.#bill = this.#bars(at.BILL.length + 1);
  }

  protected place(p: readonly [number, number, number]) {
    return p;
  }

  /** Unit boxes standing on their base. */
  #bars(count: number): Bars {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
    return this.instanced(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), count);
  }

  #box(
    b: Bars,
    i: number,
    [x, y, z]: readonly [number, number, number],
    [w, h, d]: readonly [number, number, number],
    color: THREE.Color,
  ): void {
    this.#m.makeScale(Math.max(w, 1e-4), Math.max(h, 1e-4), d).setPosition(x, y, z);
    b.setMatrixAt(i, this.#m);
    b.setColorAt(i, color);
    b.instanceMatrix.needsUpdate = true;
    if (b.instanceColor) b.instanceColor.needsUpdate = true;
  }

  protected apply(p: OrderParams): void {
    this.#drawBook(p);
    this.#drawWire(p);
    this.#drawLine(p);
    this.#drawQueues(p);
    this.#drawAfter(p);
    this.#drawBig(p);
    this.#drawBill(p);
  }

  #drawBook(p: OrderParams): void {
    const on = this.fade(this.#now, p.book);
    this.fade(this.#past, p.book * p.history * 0.5);
    this.fade(this.#eaten, p.book * (p.eat > 1 ? 0.4 : 0));
    this.fade(this.#ball, p.ball);
    if (this.fade(this.#stem, p.ball * 0.6))
      this.when('stem', [1], () => {
        this.setLine(this.#stem, [0, 0, 1.5, 0, 1.75, 1.5]);
      });
    this.#ball.position.set(0, 1.75, 1.5);
    if (!on) return;
    const c = this.colors;
    this.when('past', [1], () => {
      let i = 0;
      at.HISTORY.slice(1).forEach((row, k) => {
        row.forEach((q, j) => {
          const bid = j < at.LEVELS;
          const level = bid ? at.LEVELS - 1 - j : j - at.LEVELS;
          const [x, y, z] = at.onBook(bid ? -1 : 1, level, q, k + 1);
          this.#c.copy(bid ? c.stock : c.option).lerp(c.ink, 0.25 + (0.6 * k) / at.PAST);
          this.#box(this.#past, i++, [x, 0, z], [0.3, y, 0.16], this.#c);
        });
      });
    });
    this.when('now', [p.eat], () => {
      const { taken } = at.eaten(p);
      BIDS.forEach((q, level) => {
        const [x, y, z] = at.onBook(-1, level, q);
        this.#box(this.#now, level, [x, 0, z], [0.3, y, 0.2], c.stock);
      });
      ASKS.forEach((q, level) => {
        const gone = taken[level] ?? 0;
        const [x, y, z] = at.onBook(1, level, q - gone);
        this.#box(this.#now, at.LEVELS + level, [x, 0, z], [0.3, y, 0.2], c.option);
        const [, h] = at.onBook(1, level, gone);
        this.#box(this.#eaten, level, [x, y, z], [gone ? 0.3 : 0, h, 0.2], c.strike);
      });
    });
  }

  #drawWire(p: OrderParams): void {
    const on = this.fade(this.#stops, p.wire);
    this.fade(this.#wire, p.wire);
    this.fade(this.#packet, p.wire);
    if (!on) return;
    const where = at.wireAt(p.trip);
    this.when('stops', [where], () => {
      at.STOPS.forEach((_, i) => {
        this.#c.copy(this.colors.muted).lerp(this.colors.stock, clamp(where - i + 1, 0, 1));
        const [x] = at.onWire(i);
        this.#box(this.#stops, i, [x, 0, 0], [0.62, 0.4, 0.9], this.#c);
      });
    });
    const hop = Math.abs(Math.sin(where * Math.PI)) * 0.5;
    this.#packet.position.set(...at.onWire(where, 0.55 + hop));
  }

  #drawLine(p: OrderParams): void {
    const on = this.fade(this.#line, p.line);
    this.fade(this.#gate, p.line);
    if (!on) return;
    this.when('line', [p.wait], () => {
      let from = 0;
      at.QUEUE.forEach((q, i) => {
        const n = at.waiting(q, p.wait);
        const w = at.lineWidth(n);
        const [x] = at.onLine(from);
        const c =
          i === at.YOU ? this.colors.option : i < at.YOU ? this.colors.stock : this.colors.muted;
        const shown = n > 1 ? 1 : 0;
        this.#box(
          this.#line,
          i,
          [x - w / 2, 0, 0],
          [Math.max(w - 0.04, 0.001) * shown, 0.62 * shown, 0.9],
          c,
        );
        from += n;
      });
    });
  }

  /** Low chances in the ask colour, high ones in the bid colour, pale in the middle. */
  #tint(c: THREE.Color, chance: number): void {
    c.copy(this.colors.ink).lerp(
      chance > 0.5 ? this.colors.stock : this.colors.option,
      0.14 + 1.3 * Math.abs(chance - 0.5),
    );
  }

  #drawQueues(p: OrderParams): void {
    if (this.fadeSheet(this.#race, p.race))
      this.when('race', [1], () => {
        this.#race.set((i, j, c) => {
          const bid = Math.max(0.02, (i / N) * at.RACE_MAX);
          const ask = Math.max(0.02, (j / N) * at.RACE_MAX);
          const up = upChance(bid, ask);
          this.#tint(c, up);
          return at.onRace(bid, ask, up);
        });
      });
    if (this.fadeSheet(this.#odds, p.odds))
      this.when('odds', [1], () => {
        this.#odds.set((i, j, c) => {
          const place = 1 + (i / N) * (at.ODDS_MAX - 1);
          const ask = 1 + (j / N) * (at.ODDS_MAX - 1);
          const f = fillChance(place, ask);
          // Tinted by which choice is cheaper, so the colour change is the break-even line.
          this.#tint(c, clamp(0.5 + (TAKE_COST - restCost(f)) / 3, 0, 1));
          return at.onOdds(place, ask, f);
        });
        const edge: number[] = [];
        for (let place = 1; place <= at.ODDS_MAX; place += 0.25)
          for (let a = 1; a < at.ODDS_MAX; a += 0.05)
            if (fillChance(place, a) >= 0.5) {
              const [x, y, z] = at.onOdds(place, a, 0.5);
              edge.push(x, y + 0.02, z);
              break;
            }
        this.setLine(this.#even, edge);
      });
    this.fade(this.#even, p.odds);
    if (this.fade(this.#trail, p.race)) {
      const last = Math.max(1, Math.round(p.step * (at.RACE.length - 1)));
      this.when('trail', [last], () => {
        this.setLine(
          this.#trail,
          at.RACE.slice(0, last + 1).flatMap(([b, a]) => {
            const [x, y, z] = at.onRace(b, a, upChance(b, a));
            return [x, y + 0.02, z];
          }),
        );
      });
    }
    const { bid, ask, up } = at.raceAt(p.step);
    if (p.race >= p.odds) this.#dot.position.set(...at.onRace(bid, ask, up));
    else this.#dot.position.set(...at.onOdds(p.place, p.opposite, fillChance(p.place, p.opposite)));
    this.fade(this.#dot, Math.max(p.race, p.odds, p.impact));
    if (p.impact > Math.max(p.race, p.odds)) this.#dot.position.set(...at.onImpact(p.day, p.size));
  }

  #drawAfter(p: OrderParams): void {
    const on = this.fade(this.#lives, p.after * 0.55);
    this.#means.forEach((l) => this.fade(l, p.after));
    if (!on) return;
    const { lives, afterFill, afterMiss } = regret();
    const geo = this.#lives.geometry;
    this.when('lives', [1], () => {
      const pos = geo.getAttribute('position') as THREE.BufferAttribute;
      const col = geo.getAttribute('color') as THREE.BufferAttribute;
      lives
        .filter((l) => l.filled)
        .slice(0, LIVES)
        .forEach((l, k) => {
          const depth = -1.9 + (3.4 * k) / LIVES;
          const end = l.path[AFTER_STEPS] ?? 0;
          this.#c.copy(
            end < 0 ? this.colors.option : end > 0 ? this.colors.stock : this.colors.muted,
          );
          for (let i = 0; i < AFTER_STEPS; i++)
            for (const e of [0, 1]) {
              const v = (i * LIVES + k) * 2 + e;
              const [x, y, z] = at.onAfter(i + e, l.path[i + e] ?? 0, depth);
              pos.setXYZ(v, x, y, z);
              col.setXYZ(v, this.#c.r, this.#c.g, this.#c.b);
            }
        });
      pos.needsUpdate = true;
      col.needsUpdate = true;
      this.setLine(this.#means[0], [...at.onAfter(0, 0, 1.8), ...at.onAfter(AFTER_STEPS, 0, 1.8)]);
    });
    const last = Math.max(1, Math.round(clamp(p.seen, 0, 1) * AFTER_STEPS));
    geo.setDrawRange(0, last * LIVES * 2);
    this.when('means', [last], () => {
      [afterFill, afterMiss].forEach((row, k) => {
        const l = this.#means[k + 1];
        if (l)
          this.setLine(
            l,
            row.slice(0, last + 1).flatMap((v, i) => [...at.onAfter(i, v, 1.8)]),
          );
      });
    });
  }

  #drawBig(p: OrderParams): void {
    if (this.fadeSheet(this.#impact, p.impact))
      this.when('impact', [1], () => {
        this.#impact.set((i, j, c) => {
          const [day, size] = [i / N, (j / N) * at.SIZE_MAX];
          const q = at.onImpact(day, size);
          c.copy(this.colors.ink).lerp(this.colors.option, 0.12 + clamp(q[1] / 2.1, 0, 1) * 0.75);
          return q;
        });
      });
    if (this.fadeSheet(this.#slice, p.slice))
      this.when('slice', [1], () => {
        this.#slice.set((i, j, c) => {
          const q = at.onSlice(i / N, (j / N) * at.HURRY_MAX);
          c.copy(this.colors.ink).lerp(this.colors.stock, 0.12 + (q[1] / 2) * 0.6);
          return q;
        });
      });
    const w = Math.max(p.impact, p.slice);
    const on = this.fade(this.#cut, w);
    this.fade(this.#cutWall, w * 0.3);
    if (!on) return;
    const big = p.impact > p.slice;
    this.when('cut', [big ? 1 : 0, big ? p.size / 1000 : p.hurry], () => {
      const top = Array.from({ length: 81 }, (_, i) => {
        const [x, y, z] = big ? at.onImpact(i / 80, p.size) : at.onSlice(i / 80, p.hurry);
        return [x, y + 0.015, z] as const;
      });
      this.setLine(this.#cut, top.flat());
      this.curtain(this.#cutWall.geometry, top);
    });
  }

  #drawBill(p: OrderParams): void {
    if (!this.fade(this.#bill, p.bill)) return;
    this.when('bill', [p.paid], () => {
      const c = this.colors;
      at.BILL.forEach((_, i) => {
        const { from, add } = at.billBar(i, p.paid);
        const [x, y] = at.onBill(i, from);
        this.#box(this.#bill, i, [x, y, 0], [0.62, add * 3.3, 0.9], i < 2 ? c.stock : c.option);
      });
      const n = at.BILL.length;
      const { from } = at.billBar(n, p.paid);
      const [x] = at.onBill(n, 0);
      const whole = clamp(p.paid * (n + 1) - n, 0, 1);
      this.#box(this.#bill, n, [x, 0, 0], [0.62, from * 3.3 * whole, 0.9], c.fg);
    });
  }
}

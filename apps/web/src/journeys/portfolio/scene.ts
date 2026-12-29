/** The 3D space of the portfolio journey. It draws whatever FolioParams say (see space.ts). */
import * as THREE from 'three';
import type { Line2 } from 'three/examples/jsm/lines/Line2.js';

import { clamp } from '../maths';
import { Stage3D, type Bars, type Sheet } from '../stage3d';
import type { Palette } from '../story';
import { BEST, COUNT, EQUAL, HOLDINGS, correlations, meanOf, riskOf, sharpe } from './maths';
import * as at from './space';
import type { FolioParams } from './space';

const N = 40;
type Dots = THREE.InstancedMesh<THREE.SphereGeometry, THREE.MeshLambertMaterial>;
type Place = readonly [number, number, number];

export class FolioScene extends Stage3D<FolioParams> {
  readonly #one: Sheet;
  readonly #year: Line2;
  readonly #zero: Line2;
  readonly #pair: Sheet;
  readonly #pairs: Dots;
  readonly #mix: Sheet;
  readonly #valley: Line2;
  readonly #many: Sheet;
  readonly #bowl: Sheet;
  readonly #track: Line2;
  readonly #cloud: Dots;
  readonly #names: Dots;
  readonly #edge: Line2;
  readonly #cash: Line2;
  readonly #guess: Bars;
  readonly #equal: Line2;
  readonly #kelly: Sheet;
  readonly #ridge: Line2;
  readonly #fall: Sheet;
  readonly #cut: Line2;
  readonly #dot: THREE.Mesh;
  readonly #matrix: Bars;
  readonly #m = new THREE.Matrix4();

  constructor(canvas: HTMLCanvasElement, palette: Palette) {
    super(canvas, palette);
    const c = this.colors;
    this.floorGrid();
    this.#one = this.sheet(80, N, c.fg, 8, 5);
    this.#year = this.line(c.fg, 4);
    this.#zero = this.line(c.strike, 3);
    this.#pair = this.sheet(48, 48, c.fg, 4, 4);
    this.#pairs = this.#dots(at.PAIR_DOTS().length, 0.035);
    this.#mix = this.sheet(N, N, c.fg, 5, 5);
    this.#valley = this.line(c.strike, 4);
    this.#many = this.sheet(N, N, c.fg, 5, 5);
    this.#bowl = this.sheet(N, N, c.fg, 5, 5);
    this.#track = this.line(c.strike, 4);
    this.#cloud = this.#dots(at.CLOUD().length, 0.032);
    this.#names = this.#dots(COUNT, 0.075);
    this.#edge = this.line(c.strike, 4);
    this.#cash = this.line(c.fg, 3);
    this.#guess = this.bars(at.WINDOWS.length * at.RATIOS.bins);
    this.#equal = this.line(c.strike, 4);
    this.#kelly = this.sheet(N, N, c.fg, 5, 5);
    this.#ridge = this.line(c.strike, 4);
    this.#fall = this.sheet(N, N, c.fg, 5, 5);
    this.#cut = this.line(c.fg, 4);
    this.#dot = this.marker(c.fg);
    this.#matrix = this.bars(COUNT * COUNT);
  }

  protected place(p: Place) {
    return p;
  }

  #dots(count: number, size: number): Dots {
    return this.instanced(
      new THREE.SphereGeometry(size, 10, 8),
      new THREE.MeshLambertMaterial({ color: 0xffffff }),
      count,
    );
  }

  #dotAt(d: Dots, i: number, where: Place, color: THREE.Color): void {
    this.#m.setPosition(...where);
    d.setMatrixAt(i, this.#m);
    d.setColorAt(i, color);
    d.instanceMatrix.needsUpdate = true;
    if (d.instanceColor) d.instanceColor.needsUpdate = true;
  }

  /** Paints a sheet once, deeper in colour where it is higher. */
  #paint(
    s: Sheet,
    name: string,
    inputs: readonly number[],
    weight: number,
    color: THREE.Color,
    place: (i: number, j: number) => Place,
    [nu, nv]: readonly [number, number] = [N, N],
  ): boolean {
    const on = this.fadeSheet(s, weight);
    if (on)
      this.when(name, inputs, () => {
        s.set((i, j, c) => {
          const q = place(i / nu, j / nv);
          c.copy(this.colors.ink).lerp(color, 0.14 + clamp(q[1] / 2.1, 0, 1) * 0.7);
          return q;
        });
      });
    return on;
  }

  #lift = ([x, y, z]: Place): Place => [x, y + 0.02, z];

  protected apply(p: FolioParams): void {
    this.#drawFew(p);
    this.#drawBowl(p);
    this.#drawPlane(p);
    this.#drawGuess(p);
    this.#drawBets(p);
    this.#drawMatrix(p);
    const spots: readonly (readonly [number, () => Place])[] = [
      [p.mix, () => at.onMix(p.weight, p.rho)],
      [p.many, () => at.onMany(p.count, p.rho)],
      [p.bowl, () => at.onBowl(...at.rollAt(p.roll))],
      [
        p.plane,
        () =>
          p.cash > 0.5
            ? at.onCashLine(p.lever, riskOf(BEST), meanOf(BEST))
            : at.onMixOf(this.#edgeAt(p.target), p.deep),
      ],
      [p.kelly, () => at.onKelly(p.bet, at.EXAMPLE)],
      [p.fall, () => at.onFall(p.bet, p.depth)],
    ];
    const [weight, where] = spots.reduce((a, b) => (b[0] > a[0] ? b : a));
    if (this.fade(this.#dot, weight)) this.#dot.position.set(...where());
  }

  #edgeAt(target: number): readonly number[] {
    return at
      .EDGE()
      .reduce((a, b) => (Math.abs(meanOf(b) - target) < Math.abs(meanOf(a) - target) ? b : a));
  }

  #drawFew(p: FolioParams): void {
    const { stock, option, muted } = this.colors;
    const { lo, hi } = at.RETURNS;
    const wide = (x: number) => lo + x * (hi - lo);
    this.#paint(
      this.#one,
      'one',
      [1],
      p.one,
      stock,
      (x, z) => at.onOne(wide(x), 1 + z * (at.YEARS_MAX - 1)),
      [80, N],
    );
    this.fade(this.#zero, p.one);
    if (this.fade(this.#year, p.one))
      this.when('year', [p.years], () => {
        this.setLine(
          this.#year,
          Array.from({ length: 121 }, (_, i) =>
            this.#lift(at.onOne(wide(i / 120), p.years)),
          ).flat(),
        );
        this.setLine(
          this.#zero,
          Array.from({ length: at.YEARS_MAX }, (_, i) => this.#lift(at.onOne(0, i + 1))).flat(),
        );
      });

    const reach = (x: number) => (2 * x - 1) * at.PAIR_MAX;
    this.#paint(
      this.#pair,
      'pair',
      [p.rho],
      p.pair,
      option,
      (x, z) => at.onPair(reach(x), reach(z), at.pairHeight(reach(x), reach(z), p.rho)),
      [48, 48],
    );
    if (this.fade(this.#pairs, p.pair))
      this.when('pairs', [p.rho], () => {
        at.PAIR_DOTS().forEach((d, i) => {
          const [x, y] = at.linked(d, p.rho);
          const both = x < 0 && y < 0;
          this.#dotAt(
            this.#pairs,
            i,
            at.onPair(
              clamp(x, -at.PAIR_MAX, at.PAIR_MAX),
              clamp(y, -at.PAIR_MAX, at.PAIR_MAX),
              at.pairHeight(x, y, p.rho) + 0.03,
            ),
            both ? this.colors.strike : muted,
          );
        });
      });

    if (this.#paint(this.#mix, 'mix', [1], p.mix, option, (x, z) => at.onMix(x, 1 - 2 * z)))
      this.when('valley', [1], () => {
        const path = Array.from({ length: 81 }, (_, i) => {
          const rho = 1 - i / 40;
          let best = 0;
          for (let w = 0; w <= 1; w += 0.005)
            if (at.mixRisk(w, rho) < at.mixRisk(best, rho)) best = w;
          return this.#lift(at.onMix(best, rho));
        });
        this.setLine(this.#valley, path.flat());
      });
    this.fade(this.#valley, p.mix);
    this.#paint(this.#many, 'many', [1], p.many, option, (x, z) =>
      // Closer steps where the sheet bends most.
      at.onMany(1 + x * x * (at.COUNT_MAX - 1), z),
    );
  }

  #drawBowl(p: FolioParams): void {
    const { lo, hi } = at.BOWL;
    const wide = (x: number) => lo + x * (hi - lo);
    this.#paint(this.#bowl, 'bowl', [1], p.bowl, this.colors.option, (x, z) =>
      at.onBowl(wide(x), wide(z)),
    );
    if (this.fade(this.#track, p.bowl))
      this.when('track', [1], () => {
        this.setLine(
          this.#track,
          Array.from({ length: 61 }, (_, i) => this.#lift(at.onBowl(...at.rollAt(i / 60)))).flat(),
        );
      });
  }

  #drawPlane(p: FolioParams): void {
    const on = this.fade(this.#cloud, p.plane * (1 - 0.6 * p.cash));
    this.fade(this.#names, p.plane);
    this.fade(this.#edge, p.plane);
    if (this.fade(this.#cash, p.plane * p.cash))
      this.when('cash', [1], () => {
        const best = [riskOf(BEST), meanOf(BEST)] as const;
        this.setLine(this.#cash, [
          ...at.onCashLine(0, ...best),
          ...at.onCashLine(at.PLANE.risk / best[0], ...best),
        ]);
      });
    if (!on) return;
    this.when('cloud', [p.deep], () => {
      const c = new THREE.Color();
      at.CLOUD().forEach((w, i) => {
        const good = clamp((sharpe(w) - 0.2) / 0.28, 0, 1);
        c.copy(this.colors.muted).lerp(this.colors.stock, good);
        this.#dotAt(this.#cloud, i, at.onMixOf(w, p.deep), c);
      });
      HOLDINGS.forEach((_, i) => {
        const alone = HOLDINGS.map((__, j) => (i === j ? 1 : 0));
        this.#dotAt(this.#names, i, at.onMixOf(alone, p.deep), this.colors.option);
      });
      this.setLine(
        this.#edge,
        at.EDGE().flatMap((w) => [...at.onMixOf(w, p.deep)]),
      );
    });
  }

  #drawGuess(p: FolioParams): void {
    this.fade(this.#equal, p.guess);
    if (!this.fade(this.#guess, p.guess)) return;
    this.when('guess', [1], () => {
      const { lo, hi, bins } = at.RATIOS;
      const equal = sharpe(EQUAL);
      at.GUESSES().forEach((xs, row) => {
        at.binned(xs).forEach((share, i) => {
          const ratio = lo + ((i + 0.5) * (hi - lo)) / bins;
          const [x, y, z] = at.onGuess(ratio, row, share);
          this.box(
            this.#guess,
            row * bins + i,
            [x, 0, z],
            [0.17, share ? Math.max(y, 0.01) : 0, 0.4],
            ratio > equal ? this.colors.stock : this.colors.option,
          );
        });
      });
      const [x, , front] = at.onGuess(equal, 0, 0);
      const [, , back] = at.onGuess(equal, at.WINDOWS.length - 1, 0);
      this.setLine(this.#equal, [x, 0.03, front + 0.3, x, 0.03, back - 0.3]);
    });
  }

  #drawBets(p: FolioParams): void {
    const { lo, hi } = at.RATIO;
    const ratio = (z: number) => lo + z * (hi - lo);
    if (
      this.#paint(this.#kelly, 'kelly', [1], p.kelly, this.colors.stock, (x, z) =>
        at.onKelly(x * at.BET_MAX, ratio(z)),
      )
    )
      this.when('ridge', [1], () => {
        this.setLine(
          this.#ridge,
          Array.from({ length: 41 }, (_, i) => this.#lift(at.onKelly(1, ratio(i / 40)))).flat(),
        );
      });
    this.fade(this.#ridge, p.kelly);
    this.#paint(this.#fall, 'fall', [1], p.fall, this.colors.option, (x, z) =>
      at.onFall(2 * x, 0.05 + 0.95 * z),
    );
    if (this.fade(this.#cut, p.fall))
      this.when('cut', [p.depth], () => {
        this.setLine(
          this.#cut,
          Array.from({ length: 61 }, (_, i) => this.#lift(at.onFall(i / 30, p.depth))).flat(),
        );
      });
  }

  #drawMatrix(p: FolioParams): void {
    if (!this.fade(this.#matrix, p.matrix)) return;
    this.when('matrix', [p.panic], () => {
      const c = new THREE.Color();
      correlations(p.panic).forEach((row, i) => {
        row.forEach((rho, j) => {
          const [x, y, z] = at.onMatrix(i, j, rho);
          if (i === j) c.copy(this.colors.muted);
          else
            c.copy(this.colors.ink).lerp(
              rho < 0 ? this.colors.stock : this.colors.option,
              0.35 + 0.65 * Math.min(1, Math.abs(rho) * 1.3),
            );
          this.box(this.#matrix, i * COUNT + j, [x, 0, z], [0.62, y, 0.46], c);
        });
      });
    });
  }
}

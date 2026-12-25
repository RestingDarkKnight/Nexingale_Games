/** The 3D space of the hedging story. It draws whatever HedgeParams say (see space.ts). */
import * as THREE from 'three';
import type { Line2 } from 'three/examples/jsm/lines/Line2.js';

import { bsCall, clamp, gaussian, mix, seeded } from '@/journeys/maths';
import { Stage3D, type Sheet } from '@/journeys/stage3d';
import type { Palette } from '@/journeys/story';

import {
  FIT,
  GAPS,
  RUN_DAYS,
  VOLS,
  fitTarget,
  gapProfit,
  soldCall,
  staticFit,
  worstCorner,
} from './maths';
import * as at from './space';
import type { HedgeParams } from './space';

const NU = 48;
const NV = 24;
const S_LO = 70;
const S_HI = 130;
const H_HI = 1.1;
const CLOUD = 220;
/** The two-asset cloud: your asset moves by about 2, the future by about 2.5, correlation 0.8. */
export const PAIR = { corr: 0.8, sdSpot: 2, sdFuture: 2.5 };

type Fill = THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;

export class HedgeScene extends Stage3D<HedgeParams> {
  readonly #sheet: Sheet;
  readonly #risk: Sheet;
  readonly #policy: Sheet;
  readonly #zero: Line2;
  readonly #slice: Line2;
  readonly #sliceFill: Fill;
  readonly #dot: THREE.Mesh;
  readonly #cloud: THREE.InstancedMesh;
  readonly #cloudLine: Line2;
  readonly #path: Line2;
  readonly #held: Line2;
  readonly #heldFill: Fill;
  readonly #rows: { line: Line2; fill: Fill }[];
  readonly #target: Line2;
  readonly #fit: Line2;
  readonly #kinks: THREE.InstancedMesh;
  readonly #corner: THREE.Mesh;
  readonly #pairs: readonly (readonly [number, number, number])[];

  constructor(canvas: HTMLCanvasElement, palette: Palette) {
    super(canvas, palette);
    const c = this.colors;
    this.#floor();
    this.#sheet = this.sheet(NU, NV, c.fg, 8, 4);
    this.#risk = this.sheet(NU, NV, c.fg, 8, 4);
    this.#policy = this.sheet(NU, NV, c.fg, 8, 4);
    this.#zero = this.line(c.muted, 1.5);
    this.#slice = this.line(c.fg, 4);
    this.#sliceFill = this.#fill(c.option);
    const ball = new THREE.SphereGeometry(0.095, 24, 16);
    this.#dot = this.mesh(ball, new THREE.MeshLambertMaterial({ color: c.fg, depthTest: false }));
    this.#dot.renderOrder = 6;
    this.#corner = this.mesh(
      ball.clone(),
      new THREE.MeshLambertMaterial({ color: c.option, depthTest: false }),
    );
    this.#corner.renderOrder = 6;

    this.#cloud = this.instanced(
      new THREE.SphereGeometry(0.045, 10, 8),
      new THREE.MeshLambertMaterial({ color: c.stock }),
      CLOUD,
    );
    this.#cloudLine = this.line(c.option, 4);
    const u = seeded(9);
    this.#pairs = Array.from({ length: CLOUD }, () => {
      const f = gaussian(u);
      const own = PAIR.corr * f + Math.sqrt(1 - PAIR.corr ** 2) * gaussian(u);
      return [f * PAIR.sdFuture, own * PAIR.sdSpot, (u() - 0.5) * 3] as const;
    });

    this.#path = this.line(c.stock, 3);
    this.#held = this.line(c.option, 3);
    this.#heldFill = this.#fill(c.option);
    this.#rows = at.PLANS.map(() => ({ line: this.line(c.stock, 2.5), fill: this.#fill(c.stock) }));
    this.#target = this.line(c.stock, 5);
    this.#fit = this.line(c.option, 4);
    this.#kinks = this.instanced(
      new THREE.SphereGeometry(0.07, 16, 12),
      new THREE.MeshLambertMaterial({ color: c.option }),
      8,
    );
  }

  protected place(p: readonly [number, number, number]) {
    return p;
  }

  #fill(color: THREE.Color): Fill {
    return this.mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthWrite: false }),
    );
  }

  #floor(): void {
    const pts: number[] = [];
    for (let i = 0; i <= 12; i++) pts.push(-3 + i / 2, 0, -2, -3 + i / 2, 0, 2);
    for (let i = 0; i <= 8; i++) pts.push(-3, 0, -2 + i / 2, 3, 0, -2 + i / 2);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.track(
      new THREE.LineSegments(
        geo,
        new THREE.LineBasicMaterial({ color: this.colors.muted, transparent: true, opacity: 0.25 }),
      ),
    );
  }

  /** Gains in blue, losses in the accent colour, both paler near zero. */
  #tint(c: THREE.Color, profit: number, full: number): void {
    const w = clamp(Math.abs(profit) / full, 0, 1);
    c.copy(this.colors.ink).lerp(
      profit < 0 ? this.colors.option : this.colors.stock,
      0.16 + 0.7 * w,
    );
  }

  protected apply(p: HedgeParams): void {
    this.#drawSheet(p);
    this.#drawCloud(p);
    this.#drawStairs(p);
    this.#drawRows(p);
    this.#drawFit(p);
    this.#drawRisk(p);
    this.#drawPolicy(p);
  }

  #profit(p: HedgeParams, s: number, h: number): number {
    const own = (s - 100) * (1 - p.living - h);
    return p.bend < 0.001 ? own : mix(own, soldCall(s, h, p.days), p.bend);
  }

  #drawSheet(p: HedgeParams): void {
    const on = this.fadeSheet(this.#sheet, p.sheet * 0.85);
    const cut = p.sheet * p.slice;
    this.fade(this.#slice, cut);
    this.fade(this.#sliceFill, cut * 0.35);
    this.fade(this.#dot, cut);
    this.fade(this.#zero, cut);
    if (!on) return;
    this.when('sheet', [p.bend, p.living, p.days], () => {
      this.#sheet.set((i, j, c) => {
        const s = S_LO + ((S_HI - S_LO) * i) / NU;
        const h = (H_HI * j) / NV;
        const profit = this.#profit(p, s, h);
        this.#tint(c, profit, 16);
        return at.onSheet(s, profit, h);
      });
    });
    this.when('slice', [p.bend, p.living, p.days, p.hedge], () => {
      const top = Array.from({ length: 61 }, (_, i) => {
        const s = S_LO + i;
        const [x, y, z] = at.onSheet(s, this.#profit(p, s, p.hedge), p.hedge);
        return [x, y + 0.012, z] as const;
      });
      this.setLine(this.#slice, top.flat());
      this.curtain(this.#sliceFill.geometry, top);
      this.setLine(this.#zero, [...at.onSheet(S_LO, 0, p.hedge), ...at.onSheet(S_HI, 0, p.hedge)]);
    });
    this.#dot.position.set(...at.onSheet(p.s, this.#profit(p, p.s, p.hedge), p.hedge));
  }

  #drawCloud(p: HedgeParams): void {
    const on = this.fade(this.#cloud, p.cloud);
    this.fade(this.#cloudLine, p.cloud);
    if (!on) return;
    this.when('cloud', [p.ratio], () => {
      const m = new THREE.Matrix4();
      this.#pairs.forEach(([f, own, z], i) => {
        m.setPosition(...at.onCloud(f, own - p.ratio * f, z));
        this.#cloud.setMatrixAt(i, m);
      });
      this.#cloud.instanceMatrix.needsUpdate = true;
      const slope = (PAIR.corr * PAIR.sdSpot) / PAIR.sdFuture - p.ratio;
      this.setLine(this.#cloudLine, [
        ...at.onCloud(-6.5, -6.5 * slope, 0),
        ...at.onCloud(6.5, 6.5 * slope, 0),
      ]);
    });
  }

  #drawStairs(p: HedgeParams): void {
    const on = this.fade(this.#path, p.stairs);
    this.fade(this.#held, p.stairs);
    this.fade(this.#heldFill, p.stairs * 0.3);
    if (!on) return;
    const every = at.everyOf(p);
    const jump = at.jumpOf(p);
    const last = Math.max(2, Math.round(clamp(p.reach, 0, 1) * (RUN_DAYS - 1)));
    this.when('stairs', [every, jump, last], () => {
      const run = at.stair(every, jump);
      const floor: number[] = [];
      const top: (readonly [number, number, number])[] = [];
      for (let d = 0; d <= last; d++) {
        const s = run.prices[d] ?? 100;
        const before = run.prices[d - 1] ?? s;
        const [x, , z] = at.onStairs(d, s, 0);
        floor.push(x, 0.015, z);
        // Each day starts at yesterday's holding, so a hedge shows as a step.
        if (d > 0) top.push(at.onStairs(d, mix(before, s, 0.98), run.held[d - 1] ?? 0));
        top.push(at.onStairs(d, s, run.held[d] ?? 0));
      }
      this.setLine(this.#path, floor);
      this.setLine(this.#held, top.flat());
      this.curtain(this.#heldFill.geometry, top);
    });
  }

  #drawRows(p: HedgeParams): void {
    this.#rows.forEach(({ line, fill }, row) => {
      const on = this.fade(line, p.hist);
      this.fade(fill, p.hist * 0.3);
      if (!on) return;
      const lit = clamp(1 - Math.abs(p.row - row), 0, 1);
      const c = this.colors.stock.clone().lerp(this.colors.option, lit);
      line.material.color.copy(c);
      fill.material.color.copy(c);
      this.when(`row${row}`, [p.cost], () => {
        const heights = shape(at.planProfits(row, p.cost));
        const top = heights.map(([pnl, y]) => at.onRows(pnl, y, row));
        this.setLine(line, top.flat());
        this.curtain(fill.geometry, top);
      });
    });
  }

  #drawFit(p: HedgeParams): void {
    const on = this.fade(this.#target, p.fit);
    this.fade(this.#fit, p.fit);
    this.fade(this.#kinks, p.fit);
    if (!on) return;
    this.when('target', [1], () => {
      const pts: number[] = [];
      for (let s = FIT.lo; s <= FIT.hi; s++) pts.push(...at.onFit(s, fitTarget(s)));
      this.setLine(this.#target, pts);
    });
    this.when('fit', [at.legsOf(p)], () => {
      const { corners } = staticFit(at.legsOf(p));
      this.setLine(
        this.#fit,
        corners.flatMap(([s, v]) => [...at.onFit(s, v)]),
      );
      const m = new THREE.Matrix4();
      const inner = corners.slice(1, -1);
      inner.forEach(([s, v], i) => {
        m.setPosition(...at.onFit(s, v));
        this.#kinks.setMatrixAt(i, m);
      });
      this.#kinks.count = inner.length;
      this.#kinks.instanceMatrix.needsUpdate = true;
    });
  }

  #drawRisk(p: HedgeParams): void {
    const on = this.fadeSheet(this.#risk, p.risk);
    this.fade(this.#corner, p.risk);
    if (!on) return;
    this.when('risk', [p.wings], () => {
      this.#risk.set((i, j, c) => {
        const s = GAPS.lo + ((GAPS.hi - GAPS.lo) * i) / NU;
        const vol = VOLS.lo + ((VOLS.hi - VOLS.lo) * j) / NV;
        const pnl = gapProfit(s, vol, p.wings);
        this.#tint(c, pnl, 14);
        return at.onRisk(s, pnl, vol);
      });
      const w = worstCorner(p.wings);
      this.#corner.position.set(...at.onRisk(w.s, w.pnl, w.vol));
    });
  }

  #drawPolicy(p: HedgeParams): void {
    if (!this.fadeSheet(this.#policy, p.policy)) return;
    this.when('policy', [p.band], () => {
      this.#policy.set((i, j, c) => {
        const s = 80 + (40 * i) / NU;
        const held = j / NV;
        const want = bsCall(s, 100, 0.08, 0.2).delta;
        const hold = clamp(held, want - p.band, want + p.band);
        const idle = Math.abs(hold - held) < 0.02;
        c.copy(this.colors.ink).lerp(idle ? this.colors.option : this.colors.stock, 0.6);
        return at.onPolicy(s, hold, held);
      });
    });
  }
}

/** A smoothed histogram: profit and height, tallest about 1.1. */
function shape(pnls: readonly number[]): readonly (readonly [number, number])[] {
  const lo = -22;
  const width = 0.5;
  const n = 61;
  const bins = new Array<number>(n).fill(0);
  for (const v of pnls) {
    const at = (clamp(v, lo, 8) - lo) / width;
    for (let b = Math.max(0, Math.floor(at) - 2); b <= Math.min(n - 1, at + 3); b++)
      bins[b] = (bins[b] ?? 0) + Math.exp(-((b - at) ** 2) / 1.6);
  }
  // Square root keeps the thin tails visible beside the tall middle.
  return bins.map((k, b) => [lo + b * width, Math.sqrt(k / pnls.length) * 1.5] as const);
}

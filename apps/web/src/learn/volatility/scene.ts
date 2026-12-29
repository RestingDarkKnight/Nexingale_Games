/** The 3D space of the volatility story. It draws whatever VolParams say (see space.ts). */
import * as THREE from 'three';
import type { Line2 } from 'three/examples/jsm/lines/Line2.js';

import { clamp, mix } from '@/journeys/maths';
import { Stage3D, type Sheet } from '@/journeys/stage3d';
import type { Palette } from '@/journeys/story';

import { ewmaVol, dailyMove, readSurface } from './maths';
import * as at from './space';
import type { VolParams } from './space';

const NU = 40;
const NV = 32;
const POINTS = 220;

type Fill = THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
interface Band {
  readonly line: Line2;
  readonly fill: Fill;
}

export class VolScene extends Stage3D<VolParams> {
  readonly #twins: readonly Band[];
  readonly #bars: THREE.InstancedMesh;
  readonly #est: Line2;
  readonly #quote: Sheet;
  readonly #quoteLine: Line2;
  readonly #market: Line2;
  readonly #stem: Line2;
  readonly #surf: Sheet;
  readonly #cut: Line2;
  readonly #rows: readonly Band[];
  readonly #sig: readonly Band[];
  readonly #dot: THREE.Mesh;
  #grid: readonly (readonly number[])[] | null = null;
  #version = 0;

  constructor(canvas: HTMLCanvasElement, palette: Palette) {
    super(canvas, palette);
    const c = this.colors;
    this.#floor();
    this.#twins = [this.#band(c.stock), this.#band(c.option)];
    this.#bars = this.instanced(
      new THREE.BoxGeometry(0.017, 1, 0.3),
      new THREE.MeshLambertMaterial({ color: 0xffffff }),
      at.YEAR * at.SHARES,
    );
    this.#est = this.line(c.fg, 4);
    this.#est.renderOrder = 4;
    this.#quote = this.sheet(NU, NV, c.fg, 5, 4);
    this.#quoteLine = this.line(c.option, 4);
    this.#market = this.line(c.strike, 3);
    this.#stem = this.line(c.fg, 2);
    this.#surf = this.sheet(NU, NV, c.fg, 5, 4);
    this.#cut = this.line(c.fg, 5);
    this.#rows = at.ROWS.map(() => this.#band(c.stock));
    this.#sig = [this.#band(c.stock), this.#band(c.option)];
    this.#dot = this.mesh(
      new THREE.SphereGeometry(0.095, 24, 16),
      new THREE.MeshLambertMaterial({ color: c.fg, depthTest: false }),
    );
    this.#dot.renderOrder = 6;
  }

  /** Draws this surface instead of the story's own. */
  setSurface(grid: readonly (readonly number[])[]): void {
    this.#grid = grid;
    this.#version++;
  }

  protected place(p: readonly [number, number, number]) {
    return p;
  }

  #band(color: THREE.Color): Band {
    return {
      line: this.line(color, 3),
      fill: this.mesh(
        new THREE.BufferGeometry(),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthWrite: false }),
      ),
    };
  }

  #setBand(b: Band, top: readonly (readonly [number, number, number])[]): void {
    this.setLine(b.line, top.flat());
    this.curtain(b.fill.geometry, top);
  }

  #fadeBand(b: Band, weight: number, fill = 0.28): boolean {
    this.fade(b.fill, weight * fill);
    return this.fade(b.line, weight);
  }

  #floor(): void {
    const pts: number[] = [];
    for (let i = 0; i <= 12; i++) pts.push(-3 + i / 2, 0, -2.2, -3 + i / 2, 0, 2.2);
    for (let z = -2.2; z <= 2.21; z += 0.55) pts.push(-3, 0, z, 3, 0, z);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.track(
      new THREE.LineSegments(
        geo,
        new THREE.LineBasicMaterial({ color: this.colors.muted, transparent: true, opacity: 0.25 }),
      ),
    );
  }

  protected apply(p: VolParams): void {
    this.fade(this.#dot, 0);
    this.#drawTwins(p);
    this.#drawDays(p);
    this.#drawQuote(p);
    this.#drawSurface(p);
    this.#drawTerrain(p);
    this.#drawSig(p);
  }

  #drawTwins(p: VolParams): void {
    const last = Math.max(2, Math.round(clamp(p.reach, 0, 1) * 252));
    this.#twins.forEach((b, k) => {
      if (!this.#fadeBand(b, p.twins)) return;
      this.when(`twin${k}`, [last], () => {
        this.#setBand(
          b,
          Array.from({ length: last + 1 }, (_, d) => at.onTwin(k, d)),
        );
      });
    });
  }

  #drawDays(p: VolParams): void {
    const on = this.fade(this.#bars, p.days);
    const line = this.fade(this.#est, p.days * p.est);
    if (on)
      this.when('days', [p.cluster, p.mood], () => {
        const m = new THREE.Matrix4();
        const c = new THREE.Color();
        const calm = this.colors.ink.clone().lerp(this.colors.stock, 0.75);
        for (let k = 0; k < at.SHARES; k++)
          for (let d = 0; d < at.YEAR; d++) {
            const [x, y, z] = at.onDay(d, at.dayReturn(k, d, p.cluster), k);
            const h = Math.max(y, 0.004);
            m.makeScale(1, h, 1).setPosition(x, h / 2, z);
            const i = k * at.YEAR + d;
            this.#bars.setMatrixAt(i, m);
            c.copy(calm).lerp(this.colors.option, at.MOOD[d] ? p.mood : 0);
            this.#bars.setColorAt(i, c);
          }
        this.#bars.instanceMatrix.needsUpdate = true;
        if (this.#bars.instanceColor) this.#bars.instanceColor.needsUpdate = true;
      });
    if (line)
      this.when('est', [p.cluster, p.keep], () => {
        const est = ewmaVol(at.frontReturns(p.cluster), p.keep, at.STEADY_VOL);
        this.setLine(
          this.#est,
          est.flatMap((v, d) => {
            const [x, y, z] = at.onDay(d, dailyMove(v), 0);
            return [x, y, z + 0.2];
          }),
        );
      });
  }

  #drawQuote(p: VolParams): void {
    const on = this.fadeSheet(this.#quote, p.invert * 0.8);
    this.fade(this.#quoteLine, p.invert);
    this.fade(this.#market, p.invert);
    this.fade(this.#stem, p.invert);
    if (!on) return;
    const { lo, hi } = at.GUESS;
    this.when('quote', [1], () => {
      this.#quote.set((i, j, c) => {
        const vol = lo + ((hi - lo) * i) / NU;
        const k = 86 + (28 * j) / NV;
        const price = at.quotePrice(vol, k);
        c.copy(this.colors.ink).lerp(this.colors.stock, 0.15 + clamp(price / 22, 0, 1) * 0.55);
        return at.onQuote(vol, price, k);
      });
      const vols = Array.from({ length: 41 }, (_, i) => lo + ((hi - lo) * i) / 40);
      this.setLine(
        this.#quoteLine,
        vols.flatMap((v) => {
          const [x, y, z] = at.onQuote(v, at.quotePrice(v), 100);
          return [x, y + 0.012, z];
        }),
      );
      this.setLine(this.#market, [
        ...at.onQuote(lo, at.QUOTE.price, 100),
        ...at.onQuote(hi, at.QUOTE.price, 100),
      ]);
    });
    const [x, y, z] = at.onQuote(p.guess, at.quotePrice(p.guess), 100);
    this.fade(this.#dot, p.invert);
    this.#dot.position.set(x, y, z);
    this.when('stem', [x], () => {
      this.setLine(this.#stem, [x, 0, z, x, y, z]);
    });
  }

  #drawSurface(p: VolParams): void {
    const on = this.fadeSheet(this.#surf, p.surf);
    this.fade(this.#cut, p.surf * p.slice);
    if (!on) return;
    const grid = this.#grid;
    const read = (k: number, tau: number) =>
      grid ? readSurface(grid, k, tau) : at.storyVol(p, k, tau);
    this.when('surf', [p.bend, p.rough, this.#version], () => {
      this.#surf.set((i, j, c) => {
        const k = at.K_LO + ((at.K_HI - at.K_LO) * i) / NU;
        const tau = mix(Math.sqrt(at.T_LO), Math.sqrt(at.T_HI), j / NV) ** 2;
        const vol = read(k, tau);
        c.copy(this.colors.stock)
          .lerp(this.colors.ink, 0.45)
          .lerp(this.colors.option, clamp((vol - 0.14) / 0.2, 0, 1));
        return at.onSurface(k, vol, tau);
      });
    });
    this.when('cut', [p.bend, p.rough, p.tau, this.#version], () => {
      const pts: number[] = [];
      for (let i = 0; i <= 48; i++) {
        const k = at.K_LO + ((at.K_HI - at.K_LO) * i) / 48;
        const [x, y, z] = at.onSurface(k, read(k, p.tau), p.tau);
        pts.push(x, y + 0.02, z);
      }
      this.setLine(this.#cut, pts);
    });
  }

  #drawTerrain(p: VolParams): void {
    this.#rows.forEach((b, r) => {
      const h = at.ROWS[r] ?? 0.5;
      const lit = clamp(1 - Math.abs(p.h - h) / 0.06, 0, 1);
      if (!this.#fadeBand(b, p.terrain * mix(0.45, 1, lit), 0.12)) return;
      const c = this.colors.stock.clone().lerp(this.colors.option, lit);
      b.line.material.color.copy(c);
      b.fill.material.color.copy(c);
      this.when(`row${r}`, [p.zoom], () => {
        this.#setBand(
          b,
          Array.from({ length: POINTS + 1 }, (_, i) => {
            const x = i / POINTS;
            return at.onTerrain(x, at.roughHeight(h, p.zoom, x), h);
          }),
        );
      });
    });
  }

  #drawSig(p: VolParams): void {
    const last = Math.max(1, Math.round(clamp(p.reach, 0, 1) * 100));
    this.#sig.forEach((b, k) => {
      if (!this.#fadeBand(b, p.sig, 0.4)) return;
      this.when(`sig${k}`, [last], () => {
        const path = at.SIG_PATHS[k] ?? [];
        this.#setBand(
          b,
          Array.from({ length: last + 1 }, (_, i) => at.onSig(i / 100, path[i] ?? 0, k)),
        );
      });
    });
  }
}

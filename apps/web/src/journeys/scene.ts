/**
 * The 3D space of the option journey: time runs left to right, share price front to back, value up.
 * It draws whatever SceneParams say; it knows nothing about stages or React. Loaded on demand, so
 * Three.js is only downloaded when a journey opens.
 */
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';

import type { Camera, SceneParams } from './blend';
import {
  SPOT,
  STRIKE,
  VOL,
  binomialCall,
  brownian,
  bsCall,
  clamp,
  gbm,
  lognormalPdf,
  mix,
  normalPricePdf,
  payoff,
  smileVol,
} from './maths';
import { ENDINGS, countOf, stepsOf } from './option-stages';

const S_LO = 50;
const S_HI = 150;
const LENGTH = 6;
const UNIT = 0.052; // scene units per rupee, on both the price and the value axis
/** Density is drawn on its own scale: a height that reads well, not rupees. */
const DENSITY = 42;

const X = (t: number) => (t - 0.5) * LENGTH;
const Z = (s: number) => (SPOT - s) * UNIT;
const Y = (v: number) => v * UNIT;

const PATHS = 140;
const STEPS = 100;
const RIDGES = [0.1, 0.2, 0.35, 0.5, 0.75, 1];
const RIDGE_POINTS = 90;
const BINS = 40;
const NT = 48;
const NS = 50;

export interface Palette {
  readonly ink: string;
  readonly fg: string;
  readonly muted: string;
  readonly stock: string;
  readonly option: string;
  readonly strike: string;
}

export interface ScenePoint {
  x: number;
  y: number;
  visible: boolean;
}

export class OptionScene {
  readonly #renderer: THREE.WebGLRenderer;
  readonly #scene = new THREE.Scene();
  readonly #camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  readonly #colors: Record<keyof Palette, THREE.Color>;
  readonly #disposables: { dispose: () => void }[] = [];
  readonly #v = new THREE.Vector3();

  readonly #payoffLine: Line2;
  readonly #payoffWall: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly #tree: LineSegments2;
  readonly #treeNodes: THREE.InstancedMesh;
  readonly #paths: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  readonly #cone: Line2[];
  readonly #ridges: {
    line: Line2;
    fill: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
    t: number;
  }[];
  readonly #bars: THREE.InstancedMesh<THREE.BoxGeometry, THREE.MeshLambertMaterial>;
  readonly #surface: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;
  readonly #wires: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  readonly #tangent: Line2;
  readonly #dot: THREE.Mesh;
  readonly #stem: Line2;

  readonly #w = brownian(PATHS, STEPS, 11);
  readonly #keys = new Map<string, string>();
  #width = 1;
  #height = 1;

  constructor(canvas: HTMLCanvasElement, palette: Palette) {
    this.#renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.#renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.#colors = {
      ink: new THREE.Color(palette.ink),
      fg: new THREE.Color(palette.fg),
      muted: new THREE.Color(palette.muted),
      stock: new THREE.Color(palette.stock),
      option: new THREE.Color(palette.option),
      strike: new THREE.Color(palette.strike),
    };
    const c = this.#colors;
    this.#scene.add(new THREE.HemisphereLight(0xffffff, 0xb8a8b4, 2.4));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(-4, 7, 5);
    this.#scene.add(sun);

    this.#floor();

    const edge = Array.from({ length: 51 }, (_, i) => S_LO + ((S_HI - S_LO) * i) / 50);
    this.#payoffLine = this.#line(c.option, 4);
    this.#setLine(
      this.#payoffLine,
      edge.flatMap((s) => [X(1), Y(payoff(s)), Z(s)]),
    );
    this.#payoffWall = this.#mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color: c.option, side: THREE.DoubleSide, depthWrite: false }),
    );
    this.#curtain(
      this.#payoffWall.geometry,
      edge.map((s) => [X(1), Y(payoff(s)), Z(s)]),
    );

    const treeGeo = new LineSegmentsGeometry();
    const treeMat = this.#lineMaterial(c.stock, 2);
    this.#tree = new LineSegments2(treeGeo, treeMat);
    this.#disposables.push(treeGeo);
    this.#scene.add(this.#tree);
    this.#treeNodes = this.#instanced(
      new THREE.SphereGeometry(0.05, 14, 10),
      new THREE.MeshLambertMaterial({ color: c.stock }),
      325,
    );

    // Segments are stored one time step after another, so drawRange reveals the paths over time.
    const pathGeo = new THREE.BufferGeometry();
    pathGeo.setAttribute('position', this.#attr(PATHS * STEPS * 6));
    pathGeo.setAttribute('color', this.#attr(PATHS * STEPS * 6));
    this.#paths = new THREE.LineSegments(
      pathGeo,
      new THREE.LineBasicMaterial({ vertexColors: true, depthWrite: false }),
    );
    this.#paths.frustumCulled = false;
    this.#track(this.#paths);
    this.#cone = [this.#line(c.stock, 3), this.#line(c.stock, 3)];

    this.#ridges = RIDGES.map((t) => ({
      t,
      line: this.#line(c.stock, 2.5),
      fill: this.#mesh(
        new THREE.BufferGeometry(),
        new THREE.MeshBasicMaterial({ color: c.stock, side: THREE.DoubleSide, depthWrite: false }),
      ),
    }));

    this.#bars = this.#instanced(
      new THREE.BoxGeometry(0.12, 1, ((S_HI - S_LO) / BINS) * UNIT * 0.8),
      new THREE.MeshLambertMaterial({ color: 0xffffff }),
      BINS,
    );

    const grid = new THREE.BufferGeometry();
    grid.setAttribute('position', this.#attr((NT + 1) * (NS + 1) * 3));
    grid.setAttribute('color', this.#attr((NT + 1) * (NS + 1) * 3));
    const tri: number[] = [];
    const id = (i: number, j: number) => i * (NS + 1) + j;
    for (let i = 0; i < NT; i++)
      for (let j = 0; j < NS; j++)
        tri.push(
          id(i, j),
          id(i + 1, j),
          id(i, j + 1),
          id(i, j + 1),
          id(i + 1, j),
          id(i + 1, j + 1),
        );
    grid.setIndex(tri);
    this.#surface = this.#mesh(
      grid,
      new THREE.MeshLambertMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
    );
    const wires = new THREE.BufferGeometry();
    wires.setAttribute('position', grid.getAttribute('position'));
    const seg: number[] = [];
    for (let i = 0; i <= NT; i += 6) for (let j = 0; j < NS; j++) seg.push(id(i, j), id(i, j + 1));
    for (let j = 0; j <= NS; j += 5) for (let i = 0; i < NT; i++) seg.push(id(i, j), id(i + 1, j));
    wires.setIndex(seg);
    this.#wires = new THREE.LineSegments(wires, new THREE.LineBasicMaterial({ color: c.option }));
    this.#wires.frustumCulled = false;
    this.#track(this.#wires);

    this.#tangent = this.#line(c.strike, 5);
    this.#tangent.renderOrder = 5;
    this.#tangent.material.depthTest = false;
    this.#stem = this.#line(c.fg, 1.5);
    this.#dot = this.#mesh(
      new THREE.SphereGeometry(0.095, 24, 16),
      // Always visible: the marker sits on the sheet, so half of it would be buried.
      new THREE.MeshLambertMaterial({ color: c.fg, depthTest: false }),
    );
    this.#dot.renderOrder = 6;
  }

  resize(width: number, height: number): void {
    if (!width || !height) return;
    this.#width = width;
    this.#height = height;
    this.#renderer.setSize(width, height, false);
    this.#camera.aspect = width / height;
  }

  /**
   * `room` is the space kept free for words and the panel, as shares of the width (left) and the
   * height (bottom). The picture is centred in what remains and stepped back until it fits.
   */
  render(
    p: SceneParams,
    cam: Camera,
    room: { readonly left: number; readonly bottom: number },
  ): void {
    this.#apply(p);
    const [px, py, pz] = cam.pos;
    const [lx, ly, lz] = cam.look;
    // Narrow views step back so the whole year still fits.
    const free = this.#camera.aspect * (1 - room.left);
    const back = clamp(1.25 / free, 1, 2.1);
    this.#camera.position.set(lx + (px - lx) * back, ly + (py - ly) * back, lz + (pz - lz) * back);
    this.#camera.lookAt(lx, ly, lz);
    this.#camera.setViewOffset(
      this.#width,
      this.#height,
      -this.#width * room.left * 0.5,
      this.#height * room.bottom * 0.5,
      this.#width,
      this.#height,
    );
    this.#camera.updateMatrixWorld();
    this.#renderer.render(this.#scene, this.#camera);
  }

  /** Where a point (time, share price, height in rupees) sits on the canvas, in CSS pixels. */
  project(at: readonly [number, number, number], out: ScenePoint): void {
    this.#v.set(X(at[0]), Y(at[2]), Z(at[1])).project(this.#camera);
    out.x = (this.#v.x * 0.5 + 0.5) * this.#width;
    out.y = (-this.#v.y * 0.5 + 0.5) * this.#height;
    out.visible = this.#v.z < 1;
  }

  dispose(): void {
    for (const d of this.#disposables) d.dispose();
    this.#renderer.dispose();
  }

  /* ---------- building blocks ---------- */

  #attr(length: number): THREE.BufferAttribute {
    return new THREE.BufferAttribute(new Float32Array(length), 3);
  }

  #track(o: { geometry: THREE.BufferGeometry; material: THREE.Material } & THREE.Object3D): void {
    this.#disposables.push(o.geometry, o.material);
    this.#scene.add(o);
  }

  #mesh<G extends THREE.BufferGeometry, M extends THREE.Material>(
    geo: G,
    mat: M,
  ): THREE.Mesh<G, M> {
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    this.#track(m);
    return m;
  }

  #instanced<G extends THREE.BufferGeometry, M extends THREE.Material>(
    geo: G,
    mat: M,
    count: number,
  ): THREE.InstancedMesh<G, M> {
    const m = new THREE.InstancedMesh(geo, mat, count);
    m.frustumCulled = false;
    this.#disposables.push(m);
    this.#track(m);
    return m;
  }

  #lineMaterial(color: THREE.Color, width: number): LineMaterial {
    const m = new LineMaterial({ color: color.getHex(), linewidth: width, transparent: true });
    this.#disposables.push(m);
    return m;
  }

  #line(color: THREE.Color, width: number): Line2 {
    const l = new Line2(new LineGeometry(), this.#lineMaterial(color, width));
    l.frustumCulled = false;
    this.#scene.add(l);
    return l;
  }

  /** Line2 geometries are fixed-size, so a new shape means a new geometry. */
  #setLine(l: Line2, points: number[]): void {
    l.geometry.dispose();
    l.geometry = new LineGeometry();
    l.geometry.setPositions(points);
  }

  /** A sheet hanging from `top` down to the floor. */
  #curtain(geo: THREE.BufferGeometry, top: readonly (readonly [number, number, number])[]): void {
    const pos = new Float32Array(top.length * 6);
    top.forEach(([x, y, z], i) => {
      pos.set([x, y, z, x, 0, z], i * 6);
    });
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    if (!geo.index) {
      const idx: number[] = [];
      for (let i = 0; i < top.length - 1; i++) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
      geo.setIndex(idx);
    }
  }

  #floor(): void {
    const pts: number[] = [];
    for (let m = 0; m <= 12; m++) pts.push(X(m / 12), 0, Z(S_LO), X(m / 12), 0, Z(S_HI));
    for (let s = S_LO; s <= S_HI; s += 10) pts.push(X(0), 0, Z(s), X(1), 0, Z(s));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.#track(
      new THREE.LineSegments(
        geo,
        new THREE.LineBasicMaterial({
          color: this.#colors.muted,
          transparent: true,
          opacity: 0.28,
        }),
      ),
    );
    const strike = this.#line(this.#colors.strike, 2);
    this.#setLine(strike, [X(0), 0.002, Z(STRIKE), X(1), 0.002, Z(STRIKE)]);
  }

  /* ---------- drawing the parameters ---------- */

  /** Runs `make` only when the inputs changed since the last frame. */
  #when(name: string, inputs: readonly number[], make: () => void): void {
    const key = inputs.map((x) => x.toFixed(4)).join();
    if (this.#keys.get(name) === key) return;
    this.#keys.set(name, key);
    make();
  }

  #fade(
    o: THREE.Object3D & { material: THREE.Material | THREE.Material[] },
    opacity: number,
  ): boolean {
    o.visible = opacity > 0.004;
    const m = o.material as THREE.Material;
    m.opacity = Math.min(1, opacity);
    // Marks without a depth test must join the see-through pass to be drawn over the sheet.
    const see = opacity < 0.995 || !m.depthTest;
    if (m.transparent !== see && !(m instanceof LineMaterial)) {
      m.transparent = see;
      m.needsUpdate = true;
    }
    return o.visible;
  }

  #apply(p: SceneParams): void {
    this.#fade(this.#payoffLine, p.payoff);
    this.#fade(this.#payoffWall, p.payoff * 0.16);
    this.#drawTree(p);
    this.#drawPaths(p);
    this.#drawCone(p);
    this.#drawRidges(p);
    this.#drawBars(p);
    this.#drawSurface(p);
    this.#drawMarker(p);
  }

  #drawTree(p: SceneParams): void {
    const on = this.#fade(this.#tree, p.tree);
    this.#fade(this.#treeNodes, p.tree);
    if (!on) return;
    const n = stepsOf(p);
    this.#when('tree', [n, p.lift], () => {
      const tree = binomialCall(SPOT, STRIKE, 1, VOL, n);
      const m = new THREE.Matrix4();
      const size = n === 1 ? 1.7 : clamp(8 / n, 0.45, 1.3);
      const pts: number[] = [];
      let count = 0;
      for (const row of tree.nodes)
        for (const node of row) {
          // Nodes beyond the edge of the floor are part of the sum but are not drawn.
          if (node.s < S_LO || node.s > S_HI) continue;
          const x = X(node.step / n);
          const y = Y(node.value * p.lift);
          const z = Z(node.s);
          m.makeScale(size, size, size).setPosition(x, y, z);
          this.#treeNodes.setMatrixAt(count++, m);
          for (const ups of [node.ups, node.ups + 1]) {
            const to = tree.nodes[node.step + 1]?.[ups];
            if (to && to.s >= S_LO && to.s <= S_HI)
              pts.push(x, y, z, X(to.step / n), Y(to.value * p.lift), Z(to.s));
          }
        }
      this.#treeNodes.count = count;
      this.#treeNodes.instanceMatrix.needsUpdate = true;
      this.#tree.geometry.dispose();
      this.#tree.geometry = new LineSegmentsGeometry();
      this.#tree.geometry.setPositions(pts);
    });
  }

  #drawPaths(p: SceneParams): void {
    if (!this.#fade(this.#paths, p.paths * 0.5)) return;
    const geo = this.#paths.geometry;
    this.#when('paths', [p.vol, p.itm], () => {
      const pos = geo.getAttribute('position') as THREE.BufferAttribute;
      const col = geo.getAttribute('color') as THREE.BufferAttribute;
      const c = new THREE.Color();
      this.#w.forEach((w, k) => {
        const ends = gbm(SPOT, p.vol, 1, w[STEPS] ?? 0) > STRIKE;
        c.copy(this.#colors.stock).lerp(ends ? this.#colors.option : this.#colors.muted, p.itm);
        for (let i = 0; i < STEPS; i++) {
          const at = (i * PATHS + k) * 2;
          for (const e of [0, 1]) {
            const t = (i + e) / STEPS;
            const s = clamp(gbm(SPOT, p.vol, t, w[i + e] ?? 0), S_LO, S_HI);
            pos.setXYZ(at + e, X(t), 0.01, Z(s));
            col.setXYZ(at + e, c.r, c.g, c.b);
          }
        }
      });
      pos.needsUpdate = true;
      col.needsUpdate = true;
    });
    geo.setDrawRange(0, Math.round(clamp(p.reach, 0, 1) * STEPS) * PATHS * 2);
  }

  #drawCone(p: SceneParams): void {
    const reach = Math.max(p.reach, 0.02);
    this.#cone.forEach((line, k) => {
      if (!this.#fade(line, p.cone)) return;
      this.#when(`cone${k}`, [p.vol, reach], () => {
        const sign = k ? -1 : 1;
        const pts: number[] = [];
        for (let i = 0; i <= 60; i++) {
          const t = (i / 60) ** 2 * reach;
          pts.push(X(t), 0.02, Z(SPOT * Math.exp(sign * p.vol * Math.sqrt(t))));
        }
        this.#setLine(line, pts);
      });
    });
  }

  #drawRidges(p: SceneParams): void {
    this.#ridges.forEach(({ line, fill, t }, k) => {
      const on = this.#fade(line, p.ridges);
      this.#fade(fill, p.ridges * 0.22);
      if (!on) return;
      this.#when(`ridge${k}`, [p.vol, p.skew], () => {
        const top = Array.from({ length: RIDGE_POINTS + 1 }, (_, i) => {
          const s = S_LO + ((S_HI - S_LO) * i) / RIDGE_POINTS;
          const d = mix(normalPricePdf(s, SPOT, p.vol, t), lognormalPdf(s, SPOT, p.vol, t), p.skew);
          return [X(t), Math.min(d * DENSITY, 4), Z(s)] as const;
        });
        this.#setLine(line, top.flat());
        this.#curtain(fill.geometry, top);
      });
    });
  }

  #drawBars(p: SceneParams): void {
    if (!this.#fade(this.#bars, p.bars)) return;
    const n = countOf(p);
    this.#when('bars', [n], () => {
      const bins = new Array<number>(BINS).fill(0);
      for (let i = 0; i < n; i++) {
        const b = Math.floor((((ENDINGS[i] ?? 0) - S_LO) / (S_HI - S_LO)) * BINS);
        if (b >= 0 && b < BINS) bins[b] = (bins[b] ?? 0) + 1;
      }
      const m = new THREE.Matrix4();
      const width = (S_HI - S_LO) / BINS;
      bins.forEach((count, b) => {
        const s = S_LO + (b + 0.5) * width;
        const h = Math.max((count / n / width) * DENSITY * 1.4, 0.002);
        m.makeScale(1, h, 1).setPosition(X(1), h / 2, Z(s));
        this.#bars.setMatrixAt(b, m);
        this.#bars.setColorAt(b, s > STRIKE ? this.#colors.option : this.#colors.muted);
      });
      this.#bars.instanceMatrix.needsUpdate = true;
      if (this.#bars.instanceColor) this.#bars.instanceColor.needsUpdate = true;
    });
  }

  #drawSurface(p: SceneParams): void {
    const on = this.#fade(this.#surface, p.surface * 0.9);
    this.#fade(this.#wires, p.surface * 0.45);
    if (!on) return;
    this.#when('surface', [p.rise, p.heat, p.smile, p.vol], () => {
      const geo = this.#surface.geometry;
      const pos = geo.getAttribute('position') as THREE.BufferAttribute;
      const col = geo.getAttribute('color') as THREE.BufferAttribute;
      const pale = this.#colors.ink.clone().lerp(this.#colors.option, 0.22);
      const c = new THREE.Color();
      for (let i = 0; i <= NT; i++) {
        const t = i / NT;
        for (let j = 0; j <= NS; j++) {
          const s = S_LO + ((S_HI - S_LO) * j) / NS;
          const g = bsCall(s, STRIKE, 1 - t, p.vol);
          const iv = smileVol(s, Math.max(t, 0.02)) * 100;
          const k = i * (NS + 1) + j;
          pos.setXYZ(k, X(t), Y(mix(g.price * p.rise, iv, p.smile)), Z(s));
          const plain = 0.25 + (g.price / 50) * 0.45;
          const bend = clamp(g.gamma / 0.05, 0, 1);
          const high = clamp((iv - 17) / 16, 0, 1);
          c.copy(pale).lerp(this.#colors.option, mix(mix(plain, bend, p.heat), high, p.smile));
          col.setXYZ(k, c.r, c.g, c.b);
        }
      }
      pos.needsUpdate = true;
      col.needsUpdate = true;
      geo.computeVertexNormals();
    });
  }

  #drawMarker(p: SceneParams): void {
    const tau = 1 - p.t;
    const g = bsCall(p.s, STRIKE, tau, p.vol);
    const value = p.surface > 0.004 ? g.price * p.rise : payoff(p.s) * p.payoff;
    const y = Y(mix(value, smileVol(p.s, Math.max(p.t, 0.02)) * 100, p.smile));
    const x = X(p.t);
    const z = Z(p.s);
    this.#dot.position.set(x, y, z);
    this.#fade(this.#dot, p.dot);
    if (this.#fade(this.#stem, p.dot * 0.7))
      this.#when('stem', [x, y, z], () => {
        this.#setLine(this.#stem, [x, 0, z, x, Math.max(y, 0.001), z]);
      });
    if (this.#fade(this.#tangent, p.tangent))
      this.#when('tangent', [p.s, p.t, p.vol], () => {
        const at = (ds: number) => [x, Y(g.price + g.delta * ds) + 0.015, Z(p.s + ds)];
        this.#setLine(this.#tangent, [...at(-16), ...at(16)]);
      });
  }
}

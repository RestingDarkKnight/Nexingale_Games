/**
 * What every 3D story scene shares: renderer, camera, lights, fat lines, fades and labels. A scene
 * adds its own objects in its constructor and sets them from numbers in `apply`. Loaded on demand,
 * so Three.js is only downloaded when a story opens.
 */
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

import type { Camera } from './blend';
import { clamp } from './maths';
import type { Palette, Room, ScenePoint, StoryScene } from './story';

/** A bendable sheet: a grid of points with a few of its lines drawn on top. */
export interface Sheet {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;
  readonly wires: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  /** Sets every grid point: write its colour into `c` and return its place. */
  set: (at: (i: number, j: number, c: THREE.Color) => readonly [number, number, number]) => void;
}

/** Boxes drawn in one go, each standing on its base. */
export type Bars = THREE.InstancedMesh<THREE.BoxGeometry, THREE.MeshLambertMaterial>;

export abstract class Stage3D<P extends object> implements StoryScene<P> {
  readonly #renderer: THREE.WebGLRenderer;
  readonly #camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  readonly #keys = new Map<string, string>();
  readonly #v = new THREE.Vector3();
  readonly #m = new THREE.Matrix4();
  #width = 1;
  #height = 1;

  protected readonly scene = new THREE.Scene();
  protected readonly colors: Record<keyof Palette, THREE.Color>;
  protected readonly disposables: { dispose: () => void }[] = [];

  constructor(canvas: HTMLCanvasElement, palette: Palette) {
    this.#renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.#renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.colors = {
      ink: new THREE.Color(palette.ink),
      fg: new THREE.Color(palette.fg),
      muted: new THREE.Color(palette.muted),
      stock: new THREE.Color(palette.stock),
      option: new THREE.Color(palette.option),
      strike: new THREE.Color(palette.strike),
    };
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xb8a8b4, 2.4));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(-4, 7, 5);
    this.scene.add(sun);
  }

  /** Sets every object from the numbers. */
  protected abstract apply(p: P): void;
  /** Turns a label's own units into scene units. */
  protected abstract place(
    at: readonly [number, number, number],
  ): readonly [number, number, number];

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
  render(p: P, cam: Camera, room: Room): void {
    this.apply(p);
    const [px, py, pz] = cam.pos;
    const [lx, ly, lz] = cam.look;
    // Narrow views step back so the whole picture still fits.
    const free = this.#camera.aspect * (1 - room.left);
    const back = clamp(1.42 / free, 1, 2.3);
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
    this.#renderer.render(this.scene, this.#camera);
  }

  /** Where a point sits on the canvas, in CSS pixels. */
  project(at: readonly [number, number, number], out: ScenePoint): void {
    this.#v.set(...this.place(at)).project(this.#camera);
    out.x = (this.#v.x * 0.5 + 0.5) * this.#width;
    out.y = (-this.#v.y * 0.5 + 0.5) * this.#height;
    out.visible = this.#v.z < 1;
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.#renderer.dispose();
  }

  /* ---------- building blocks ---------- */

  protected attr(length: number): THREE.BufferAttribute {
    return new THREE.BufferAttribute(new Float32Array(length), 3);
  }

  protected track(
    o: { geometry: THREE.BufferGeometry; material: THREE.Material } & THREE.Object3D,
  ): void {
    this.disposables.push(o.geometry, o.material);
    this.scene.add(o);
  }

  protected mesh<G extends THREE.BufferGeometry, M extends THREE.Material>(
    geo: G,
    mat: M,
  ): THREE.Mesh<G, M> {
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    this.track(m);
    return m;
  }

  protected instanced<G extends THREE.BufferGeometry, M extends THREE.Material>(
    geo: G,
    mat: M,
    count: number,
  ): THREE.InstancedMesh<G, M> {
    const m = new THREE.InstancedMesh(geo, mat, count);
    m.frustumCulled = false;
    this.disposables.push(m);
    this.track(m);
    return m;
  }

  protected lineMaterial(color: THREE.Color, width: number): LineMaterial {
    const m = new LineMaterial({ color: color.getHex(), linewidth: width, transparent: true });
    this.disposables.push(m);
    return m;
  }

  protected line(color: THREE.Color, width: number): Line2 {
    const l = new Line2(new LineGeometry(), this.lineMaterial(color, width));
    l.frustumCulled = false;
    this.scene.add(l);
    return l;
  }

  /** A see-through sheet to hang with `curtain`. */
  protected wall(color: THREE.Color): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> {
    return this.mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthWrite: false }),
    );
  }

  /** A pale grid on the floor, half a unit apart, out to `x` and `z` from the middle. */
  protected floorGrid(x = 3, z = 2): void {
    const pts: number[] = [];
    for (let i = -x; i <= x; i += 0.5) pts.push(i, 0, -z, i, 0, z);
    for (let i = -z; i <= z; i += 0.5) pts.push(-x, 0, i, x, 0, i);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.track(
      new THREE.LineSegments(
        geo,
        new THREE.LineBasicMaterial({ color: this.colors.muted, transparent: true, opacity: 0.25 }),
      ),
    );
  }

  /** A round marker that is never hidden behind a sheet. */
  protected marker(color: THREE.Color, size = 0.095): THREE.Mesh {
    const m = this.mesh(
      new THREE.SphereGeometry(size, 24, 16),
      new THREE.MeshLambertMaterial({ color, depthTest: false }),
    );
    m.renderOrder = 6;
    return m;
  }

  /** Unit boxes standing on their base. */
  protected bars(count: number): Bars {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
    return this.instanced(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), count);
  }

  protected box(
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

  /** Line2 geometries are fixed-size, so a new shape means a new geometry. */
  protected setLine(l: Line2, points: number[]): void {
    l.geometry.dispose();
    l.geometry = new LineGeometry();
    l.geometry.setPositions(points);
  }

  /** A sheet hanging from `top` down to the floor. */
  protected curtain(
    geo: THREE.BufferGeometry,
    top: readonly (readonly [number, number, number])[],
  ): void {
    const pos = new Float32Array(top.length * 6);
    top.forEach(([x, y, z], i) => {
      pos.set([x, y, z, x, 0, z], i * 6);
    });
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    if (geo.index?.count !== (top.length - 1) * 6) {
      const idx: number[] = [];
      for (let i = 0; i < top.length - 1; i++) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
      geo.setIndex(idx);
    }
  }

  /** Runs `make` only when the inputs changed since the last frame. */
  protected when(name: string, inputs: readonly number[], make: () => void): void {
    const key = inputs.map((x) => x.toFixed(4)).join();
    if (this.#keys.get(name) === key) return;
    this.#keys.set(name, key);
    make();
  }

  protected fade(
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

  /** An (nu + 1) by (nv + 1) sheet, drawing every `du`-th and `dv`-th grid line. */
  protected sheet(nu: number, nv: number, ink: THREE.Color, du: number, dv: number): Sheet {
    const geo = new THREE.BufferGeometry();
    const pos = this.attr((nu + 1) * (nv + 1) * 3);
    const col = this.attr((nu + 1) * (nv + 1) * 3);
    geo.setAttribute('position', pos);
    geo.setAttribute('color', col);
    const id = (i: number, j: number) => i * (nv + 1) + j;
    const tri: number[] = [];
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const [a, b, c, d] = [id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1)];
        tri.push(a, b, c, c, b, d);
      }
    geo.setIndex(tri);
    const mesh = this.mesh(
      geo,
      new THREE.MeshLambertMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
    );
    const lines = new THREE.BufferGeometry();
    lines.setAttribute('position', pos);
    const seg: number[] = [];
    for (let i = 0; i <= nu; i += du) for (let j = 0; j < nv; j++) seg.push(id(i, j), id(i, j + 1));
    for (let j = 0; j <= nv; j += dv) for (let i = 0; i < nu; i++) seg.push(id(i, j), id(i + 1, j));
    lines.setIndex(seg);
    const wires = new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: ink }));
    wires.frustumCulled = false;
    this.track(wires);
    const color = new THREE.Color();
    return {
      mesh,
      wires,
      set: (at) => {
        for (let i = 0; i <= nu; i++)
          for (let j = 0; j <= nv; j++) {
            const [x, y, z] = at(i, j, color);
            pos.setXYZ(id(i, j), x, y, z);
            col.setXYZ(id(i, j), color.r, color.g, color.b);
          }
        pos.needsUpdate = true;
        col.needsUpdate = true;
        geo.computeVertexNormals();
      },
    };
  }

  protected fadeSheet(s: Sheet, weight: number): boolean {
    this.fade(s.wires, weight * 0.45);
    return this.fade(s.mesh, weight * 0.9);
  }
}

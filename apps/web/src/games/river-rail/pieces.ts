/**
 * Every model on the 3D board, put together from boxes, cylinders and cones when the board loads.
 * There are no model or image files. One map plot is 0.7 units wide.
 */
import type { riverRail } from '@trading-arena/engine';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type Paint = THREE.ColorRepresentation;

/** Outward directions shared by touching corners, so an inked outline has no gaps at the edges. */
function outline(g: THREE.BufferGeometry): THREE.BufferAttribute {
  const pos = g.getAttribute('position');
  const normal = g.getAttribute('normal');
  const sums = new Map<string, THREE.Vector3>();
  const keys: string[] = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const key = [pos.getX(i), pos.getY(i), pos.getZ(i)].map((n) => Math.round(n * 2000)).join();
    keys.push(key);
    const sum = sums.get(key) ?? new THREE.Vector3();
    sums.set(key, sum.add(v.fromBufferAttribute(normal, i)));
  }
  const out = new Float32Array(pos.count * 3);
  keys.forEach((key, i) => {
    v.copy(sums.get(key) ?? v)
      .normalize()
      .toArray(out, i * 3);
  });
  return new THREE.BufferAttribute(out, 3);
}

/** Collects coloured shapes and merges them into one geometry, so a building is one draw call. */
export class Model {
  readonly #parts: THREE.BufferGeometry[] = [];

  #add(shape: THREE.BufferGeometry, color: Paint, x: number, y: number, z: number, turn = 0): this {
    const g = shape.index ? shape.toNonIndexed() : shape;
    if (g !== shape) shape.dispose();
    g.deleteAttribute('uv');
    if (turn) g.rotateY(turn);
    g.translate(x, y, z);
    const c = new THREE.Color(color);
    const n = g.getAttribute('position').count;
    g.setAttribute(
      'color',
      new THREE.BufferAttribute(
        new Float32Array(n * 3).map((_, i) => [c.r, c.g, c.b][i % 3] ?? 0),
        3,
      ),
    );
    g.setAttribute('outline', outline(g));
    this.#parts.push(g);
    return this;
  }
  /** `y` is the bottom of the shape in all of these. */
  box(w: number, h: number, d: number, x: number, y: number, z: number, color: Paint, turn = 0) {
    return this.#add(new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, turn);
  }
  tube(
    top: number,
    base: number,
    h: number,
    x: number,
    y: number,
    z: number,
    color: Paint,
    n = 10,
  ) {
    return this.#add(new THREE.CylinderGeometry(top, base, h, n), color, x, y + h / 2, z);
  }
  /** A pyramid roof over a square of side `w`. */
  spire(w: number, h: number, x: number, y: number, z: number, color: Paint) {
    return this.#add(new THREE.ConeGeometry(w * 0.71, h, 4), color, x, y + h / 2, z, Math.PI / 4);
  }
  ball(r: number, x: number, y: number, z: number, color: Paint, squash = 1) {
    const g = new THREE.SphereGeometry(r, 12, 8);
    g.scale(1, squash, 1);
    return this.#add(g, color, x, y, z);
  }
  /** A ridged roof along x; `lean` 0 puts the ridge in the middle, 0.5 makes a sawtooth. */
  roof(w: number, h: number, d: number, x: number, y: number, z: number, color: Paint, lean = 0) {
    const s = new THREE.Shape([
      new THREE.Vector2(-d / 2, 0),
      new THREE.Vector2(d / 2, 0),
      new THREE.Vector2(lean * d, h),
    ]);
    const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
    g.translate(0, 0, -w / 2);
    g.rotateY(Math.PI / 2);
    return this.#add(g, color, x, y, z);
  }
  build(): THREE.BufferGeometry {
    const g = mergeGeometries(this.#parts);
    this.#parts.forEach((p) => {
      p.dispose();
    });
    return g;
  }
}

const BRICK = '#e0694a';
const LIME = '#fff3d6';
const WOOD = '#a8713f';
const SOOT = '#3a3a48';
const GOLD = '#ffcb2e';

/** Where smoke rises from, relative to the plot, or null for buildings without a chimney. */
export function chimneyOf(kind: riverRail.Kind): readonly [number, number, number] | null {
  if (kind === 'iron') return [0.14, 0.72, -0.12];
  if (kind === 'textile') return [0.24, 0.78, -0.2];
  return null;
}

/** A building: the owner's colour is on its roof and flag, and gold trim means it has scored. */
export function building(tile: riverRail.Tile, owner: string): THREE.BufferGeometry {
  const m = new Model();
  m.box(0.66, 0.07, 0.66, 0, 0, 0, tile.flipped ? GOLD : '#fff3d6');
  m.box(0.6, 0.03, 0.6, 0, 0.06, 0, owner);
  const y = 0.09;
  const up = 1 + (tile.level - 1) * 0.14; // higher levels stand taller
  switch (tile.kind) {
    case 'coal':
      m.tube(0.02, 0.17, 0.17, -0.14, y, 0.12, SOOT, 7).tube(
        0.02,
        0.12,
        0.12,
        0.03,
        y,
        0.2,
        SOOT,
        7,
      );
      for (const [x, z] of [
        [-0.02, -0.22],
        [0.22, -0.22],
        [-0.02, 0],
        [0.22, 0],
      ] as const)
        m.box(0.035, 0.42 * up, 0.035, x, y, z, WOOD);
      m.box(0.32, 0.04, 0.3, 0.1, y + 0.42 * up, -0.11, WOOD);
      m.spire(0.34, 0.16, 0.1, y + 0.46 * up, -0.11, owner);
      break;
    case 'iron':
      m.box(0.34, 0.24 * up, 0.3, -0.1, y, 0.04, BRICK);
      m.roof(0.38, 0.14, 0.36, -0.1, y + 0.24 * up, 0.04, owner);
      m.tube(0.09, 0.15, 0.6, 0.14, y, -0.12, BRICK).tube(
        0.1,
        0.1,
        0.05,
        0.14,
        y + 0.56,
        -0.12,
        SOOT,
      );
      m.box(0.13, 0.1, 0.02, -0.1, y + 0.02, 0.2, '#ff9b3d');
      break;
    case 'tea':
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < 5; i++)
          m.ball(
            0.065,
            -0.24 + i * 0.12,
            y + 0.03,
            -0.02 + row * 0.13,
            row % 2 ? '#3fae6a' : '#6fd08a',
            0.8,
          );
      m.box(0.26, 0.15 * up, 0.16, 0.1, y, -0.2, LIME);
      m.roof(0.32, 0.12, 0.24, 0.1, y + 0.15 * up, -0.2, owner);
      break;
    case 'textile':
      m.box(0.52, 0.24 * up, 0.42, 0, y, 0.06, LIME);
      for (let i = 0; i < 3; i++)
        m.roof(0.54, 0.12, 0.14, 0, y + 0.24 * up, -0.08 + i * 0.14, owner, -0.45);
      for (let i = 0; i < 4; i++)
        m.box(0.06, 0.09, 0.02, -0.19 + i * 0.125, y + 0.07, 0.27, '#6fc7d9');
      m.tube(0.045, 0.07, 0.68, 0.24, y, -0.2, BRICK).tube(
        0.055,
        0.055,
        0.04,
        0.24,
        y + 0.66,
        -0.2,
        SOOT,
      );
      break;
    case 'workshop':
      m.box(0.36, 0.2 * up, 0.34, -0.08, y, -0.04, '#f0b268');
      m.roof(0.42, 0.18, 0.42, -0.08, y + 0.2 * up, -0.04, owner);
      m.box(0.11, 0.14, 0.02, -0.08, y, 0.14, WOOD);
      m.box(0.16, 0.13, 0.16, 0.2, y, 0.16, WOOD, 0.3).box(
        0.12,
        0.1,
        0.12,
        0.2,
        y + 0.13,
        0.16,
        '#b98a57',
      );
      m.tube(0.11, 0.11, 0.04, 0.2, y, -0.18, SOOT, 14);
      break;
    case 'silk':
      m.box(0.46, 0.05, 0.42, 0, y, 0, LIME);
      for (const x of [-0.18, -0.06, 0.06, 0.18])
        for (const z of [-0.15, 0.15])
          m.tube(0.022, 0.026, 0.22 * up, x, y + 0.05, z, '#fff7e8', 8);
      m.box(0.24, 0.2 * up, 0.18, 0, y + 0.05, 0, '#f3c9c4');
      m.box(0.48, 0.04, 0.42, 0, y + 0.05 + 0.22 * up, 0, LIME);
      m.ball(0.15, 0, y + 0.1 + 0.22 * up, 0, owner, 1.1).tube(
        0,
        0.025,
        0.1,
        0,
        y + 0.24 + 0.22 * up,
        0,
        GOLD,
        6,
      );
      break;
  }
  // One pip on the front step for each level.
  for (let i = 0; i < tile.level; i++)
    m.box(0.07, 0.03, 0.03, (i - (tile.level - 1) / 2) * 0.1, 0.07, 0.32, '#fffaf0');
  // Coal, iron or tea still for sale, as crates down the right-hand side.
  const goods = tile.kind === 'coal' ? SOOT : tile.kind === 'iron' ? '#d8682f' : '#4fa356';
  for (let i = 0; i < tile.left; i++)
    m.box(0.085, 0.085, 0.085, 0.27 - 0.1 * Math.floor(i / 4), y, 0.26 - (i % 4) * 0.1, goods);
  if (tile.flipped) {
    m.tube(0.012, 0.012, 0.5, -0.28, y, -0.28, WOOD, 6);
    m.box(0.17, 0.11, 0.012, -0.19, y + 0.38, -0.28, owner);
  }
  return m.build();
}

/** A landmark in the style of the map's region, for a market town. */
export function landmark(map: riverRail.MapId): THREE.BufferGeometry {
  const m = new Model();
  if (map === 'south') {
    // A stepped temple gate tower.
    const tones = ['#e8c88f', '#d98f6b', '#7fb3a6', '#e3a94f', '#c96f63'];
    tones.forEach((c, i) => m.box(0.62 - i * 0.1, 0.15, 0.34 - i * 0.045, 0, i * 0.15, 0, c));
    m.box(0.14, 0.13, 0.02, 0, 0, 0.175, '#5a3b2a');
    for (const x of [-0.07, 0, 0.07]) m.tube(0, 0.025, 0.09, x, 0.75, 0, GOLD, 6);
  } else if (map === 'north') {
    // A domed hall between four minarets.
    m.box(0.62, 0.05, 0.5, 0, 0, 0, '#e9ddc7').box(0.36, 0.26, 0.32, 0, 0.05, 0, '#e8674c');
    m.box(0.13, 0.19, 0.02, 0, 0.05, 0.165, '#f6ead6');
    m.tube(0.1, 0.11, 0.06, 0, 0.31, 0, '#f6ead6').ball(0.14, 0, 0.42, 0, '#fbf5ea', 1.05);
    m.tube(0, 0.02, 0.1, 0, 0.55, 0, GOLD, 6);
    for (const x of [-0.27, 0.27])
      for (const z of [-0.2, 0.2])
        m.tube(0.024, 0.032, 0.46, x, 0.05, z, '#e8674c', 8).ball(0.04, x, 0.53, z, '#fbf5ea');
  } else {
    // A stone harbour arch with corner turrets.
    for (const x of [-0.2, 0.2]) m.box(0.2, 0.42, 0.24, x, 0, 0, '#f7c768');
    m.box(0.6, 0.16, 0.26, 0, 0.42, 0, '#f7c768').box(0.64, 0.03, 0.3, 0, 0.58, 0, '#e09a3e');
    m.ball(0.12, 0, 0.62, 0, '#fff0c4', 0.9);
    for (const x of [-0.27, 0.27])
      m.tube(0.035, 0.045, 0.66, x, 0, 0.1, '#f0ae4a', 8).ball(0.05, x, 0.69, 0.1, '#fff0c4');
  }
  return m.build();
}

/** A few small houses, in the colours of the region. */
export function house(map: riverRail.MapId, i: number): THREE.BufferGeometry {
  const walls = {
    west: ['#f0dcb6', '#e6c08d'],
    south: ['#fbf3e2', '#b8d8d0'],
    north: ['#e7c9a0', '#f2e2c6'],
  };
  const roofs = { west: '#f08a5d', south: '#e8674c', north: '#c98d5b' };
  const m = new Model();
  m.box(0.17, 0.11, 0.13, 0, 0, 0, walls[map][i % 2] ?? LIME);
  m.roof(0.21, 0.08, 0.18, 0, 0.11, 0, roofs[map]);
  return m.build();
}

export function tree(kind: 'round' | 'palm' | 'fir'): THREE.BufferGeometry {
  const m = new Model();
  if (kind === 'fir')
    m.tube(0.02, 0.025, 0.08, 0, 0, 0, WOOD, 5)
      .tube(0, 0.1, 0.17, 0, 0.06, 0, '#ffffff', 7)
      .tube(0, 0.075, 0.15, 0, 0.15, 0, '#ffffff', 7);
  else if (kind === 'palm') {
    m.tube(0.012, 0.022, 0.24, 0, 0, 0, '#8a6a48', 5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      m.box(0.13, 0.012, 0.035, Math.cos(a) * 0.065, 0.225, Math.sin(a) * 0.065, '#ffffff', -a);
    }
  } else
    m.tube(0.018, 0.026, 0.09, 0, 0, 0, WOOD, 5)
      .ball(0.085, 0, 0.14, 0, '#ffffff', 0.9)
      .ball(0.06, 0.05, 0.12, 0.03, '#ffffff', 0.9);
  return m.build();
}

export function cart(color: string): THREE.BufferGeometry {
  const m = new Model();
  m.box(0.18, 0.05, 0.1, 0, 0.05, 0, WOOD).box(0.15, 0.07, 0.085, 0, 0.1, 0, color);
  for (const x of [-0.05, 0.05]) m.box(0.05, 0.05, 0.13, x, 0.015, 0, SOOT);
  m.box(0.09, 0.05, 0.045, 0.16, 0.05, 0, '#efe6d8').box(
    0.04,
    0.045,
    0.04,
    0.215,
    0.08,
    0,
    '#efe6d8',
  );
  return m.build();
}

export function boat(): THREE.BufferGeometry {
  const m = new Model();
  m.box(0.3, 0.05, 0.1, 0, 0, 0, WOOD).box(0.1, 0.05, 0.07, 0.17, 0.02, 0, WOOD);
  m.tube(0.008, 0.01, 0.34, 0, 0.05, 0, WOOD, 5).roof(
    0.02,
    0.26,
    0.2,
    0.02,
    0.1,
    0,
    '#fff4dc',
    0.3,
  );
  return m.build();
}

/** A comic-book burst, flat on the ground, behind whatever has just happened. */
export function burst(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 ? 0.72 : i % 4 ? 0.95 : 1.12;
    if (i === 0) s.moveTo(r, 0);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2);
}

/** The bouncing arrow over the place in question. */
export function arrow(color: string): THREE.BufferGeometry {
  return new Model()
    .tube(0.16, 0, 0.22, 0, 0, 0, color, 4)
    .box(0.12, 0.2, 0.12, 0, 0.22, 0, color, Math.PI / 4)
    .build();
}

export function slab(w: number, d: number): THREE.BufferGeometry {
  return new Model().box(w, 0.07, d, 0, 0, 0, '#fff3d6').build();
}
export function puff(): THREE.BufferGeometry {
  return new Model().ball(0.07, 0, 0, 0, '#ffffff').build();
}

/** Sleepers and two rails, `length` long, centred. */
export function track(length: number): THREE.BufferGeometry {
  const m = new Model();
  const n = Math.max(2, Math.round(length / 0.13));
  for (let i = 0; i < n; i++)
    m.box(0.045, 0.02, 0.2, ((i + 0.5) / n - 0.5) * length, 0, 0, '#a8713f');
  for (const z of [-0.055, 0.055]) m.box(length, 0.025, 0.018, 0, 0.018, z, '#e4e6f0');
  return m.build();
}

export function train(color: string): THREE.BufferGeometry {
  const m = new Model();
  m.box(0.2, 0.05, 0.12, 0.1, 0.05, 0, SOOT).box(0.13, 0.08, 0.09, 0.14, 0.1, 0, color);
  m.box(0.08, 0.14, 0.12, 0.03, 0.1, 0, color).box(0.1, 0.02, 0.14, 0.03, 0.24, 0, GOLD);
  m.tube(0.03, 0.02, 0.09, 0.17, 0.18, 0, SOOT, 8);
  for (const x of [-0.11, -0.29]) {
    m.box(0.15, 0.04, 0.11, x, 0.05, 0, SOOT).box(0.14, 0.07, 0.1, x, 0.09, 0, color);
    m.box(0.11, 0.03, 0.07, x, 0.15, 0, x > -0.2 ? SOOT : '#ffcb2e');
  }
  return m.build();
}

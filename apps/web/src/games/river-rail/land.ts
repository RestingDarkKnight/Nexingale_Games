/** The ground of a 3D board: hills, coast, rivers, fields and dirt roads, all made from the map. */
import { riverRail as rr } from '@trading-arena/engine';
import * as THREE from 'three';

/** Map units per 3D unit, and how far the land runs past the map's edge. */
export const SCALE = 40;
export const EDGE = 34;
export const W = 400;
export const H = 632;
export const toX = (x: number) => (x - W / 2) / SCALE;
export const toZ = (y: number) => (y - H / 2) / SCALE;

/** Repeatable random numbers, so a map always looks the same. */
export function random(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (lo: number, hi: number, v: number) => {
  const t = clamp((v - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};
const hash = (x: number, y: number) => {
  const h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  const k = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((k ^ (k >>> 16)) >>> 0) / 4294967296;
};
/** Smooth random hills, 0 to 1. */
function noise(x: number, y: number): number {
  const at = (px: number, py: number) => {
    const ix = Math.floor(px);
    const iy = Math.floor(py);
    const u = smooth(0, 1, px - ix);
    const v = smooth(0, 1, py - iy);
    const top = hash(ix, iy) * (1 - u) + hash(ix + 1, iy) * u;
    const low = hash(ix, iy + 1) * (1 - u) + hash(ix + 1, iy + 1) * u;
    return top * (1 - v) + low * v;
  };
  return at(x, y) * 0.6 + at(x * 2.1 + 9, y * 2.1 + 4) * 0.28 + at(x * 4.3 + 2, y * 4.3 + 7) * 0.12;
}

interface Region {
  readonly low: string;
  readonly mid: string;
  readonly high: string;
  readonly top: string;
  readonly fields: readonly string[];
  readonly hills: number;
  /** How far a point is out to sea, in map units; negative on land. */
  readonly sea: (x: number, y: number) => number;
  /** Extra height, such as a mountain range. */
  readonly range: (x: number, y: number) => number;
}
const REGIONS: Readonly<Record<rr.MapId, Region>> = {
  // Black-soil plains and the green Western Ghats, with the Arabian Sea on the left.
  west: {
    low: '#ffdf9a',
    mid: '#f6cb74',
    high: '#a9cf7d',
    top: '#72b07c',
    fields: ['#ffb45e', '#ffe9a8', '#c9d97a', '#f79a68'],
    hills: 1,
    sea: (x, y) => 8 + 9 * Math.sin(y / 46) + 6 * Math.sin(y / 17) - x,
    range: (x, y) => 0.55 * smooth(60, 0, Math.abs(x - 96)) * smooth(230, 330, y),
  },
  // Wet green deltas and red earth, with the Bay of Bengal on the right.
  south: {
    low: '#cfe79a',
    mid: '#a8d98a',
    high: '#6fc08a',
    top: '#3f9f84',
    fields: ['#e6f0a0', '#7fd08a', '#f2a76b', '#ffe08a'],
    hills: 0.9,
    sea: (x, y) => x - (393 + 8 * Math.sin(y / 52) + 5 * Math.sin(y / 19)),
    range: (x, y) => 0.6 * smooth(70, 0, Math.abs(x - 4)) * smooth(300, 380, y),
  },
  // Flat wheat country under the snow line.
  north: {
    low: '#ffeb9c',
    mid: '#f3dc78',
    high: '#b9d67c',
    top: '#a9b4c8',
    fields: ['#ffd24d', '#fff3b8', '#c5dc7a', '#f9b85c'],
    hills: 0.45,
    sea: () => -99,
    range: (x, y) => 1.7 * smooth(90, -20, y + (400 - x) * 0.42),
  },
};

export const INK = '#2a2035';

export interface Land {
  readonly mesh: THREE.Mesh;
  /** Height of the ground, in 3D units, at a point of the map. */
  readonly height: (x: number, y: number) => number;
  /** Clear ground around a point: distance to the nearest town, road, river or sea. */
  readonly room: (x: number, y: number) => number;
  readonly dispose: () => void;
}

const toSegment = (x: number, y: number, ax: number, ay: number, bx: number, by: number) => {
  const dx = bx - ax;
  const dy = by - ay;
  const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
  return Math.hypot(x - ax - dx * t, y - ay - dy * t);
};

export function placeOf(id: string): { x: number; y: number } {
  return rr.TOWN.get(id) ?? rr.MARKET.get(id) ?? { x: 0, y: 0 };
}

export function makeLand(id: rr.MapId, detail: number, steps: THREE.Texture): Land {
  const map = rr.MAPS[id];
  const region = REGIONS[id];
  const roads = map.lines.map((l) => [placeOf(l.a), placeOf(l.b)] as const);
  const spots = [
    ...map.towns.map((t) => ({ x: t.x, y: t.y, half: Math.max(t.slots.length * 14 + 4, 24) })),
    ...map.markets.map((m) => ({ x: m.x, y: m.y, half: 36 })),
  ];
  const water = map.rivers.flatMap((r) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', r.d);
    const n = 70;
    const length = path.getTotalLength();
    return Array.from({ length: n }, (_, i) => path.getPointAtLength((length * i) / (n - 1)));
  });

  const toRoad = (x: number, y: number) =>
    roads.reduce((d, [a, b]) => Math.min(d, toSegment(x, y, a.x, a.y, b.x, b.y)), 999);
  const toSpot = (x: number, y: number) =>
    spots.reduce(
      (d, s) =>
        Math.min(
          d,
          Math.hypot(
            Math.max(0, Math.abs(x - s.x) - s.half),
            Math.max(0, Math.abs(y - s.y - 4) - 22),
          ),
        ),
      999,
    );
  const toRiver = (x: number, y: number) =>
    water.reduce((d, p) => Math.min(d, Math.hypot(x - p.x, y - p.y)), 999);
  const room = (x: number, y: number) =>
    Math.min(toRoad(x, y) - 4, toSpot(x, y), toRiver(x, y) - 9, -region.sea(x, y));

  const height = (x: number, y: number) => {
    const shore = -region.sea(x, y);
    if (shore < 0) return -0.1 * smooth(0, -8, shore);
    const flat = Math.min(toRoad(x, y) - 5, toSpot(x, y));
    const open = smooth(0, 34, flat) * smooth(0, 26, shore) * smooth(6, 34, toRiver(x, y));
    const hill = Math.max(0, noise(x / 42, y / 42) - 0.3) * 1.15 * region.hills;
    const bank = -0.05 * smooth(12, 5, toRiver(x, y)) * smooth(0, 6, flat);
    return open * (hill + region.range(x, y) * (0.6 + 0.8 * noise(x / 20, y / 20))) + bank;
  };

  /* ---------- the drawing on top: flat colours, printed dots and ink ---------- */
  const px = 2.4;
  const wide = W + EDGE * 2;
  const tall = H + EDGE * 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(wide * px);
  canvas.height = Math.round(tall * px);
  const ink = canvas.getContext('2d');
  if (!ink) throw new Error('no 2D canvas');

  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const bands = [region.low, region.mid, region.high, region.top].map(rgb);
  const [snow, sand, foam, shallow, deep, black] = [
    '#ffffff',
    '#fff1c2',
    '#ffffff',
    '#7fdcd6',
    '#43bcc4',
    INK,
  ].map(rgb);
  // Ground tone on a coarse grid, then read smoothly for every printed pixel.
  const gw = Math.ceil(wide / 4) + 2;
  const gh = Math.ceil(tall / 4) + 2;
  const tone = new Float32Array(gw * gh);
  const coast = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++)
    for (let i = 0; i < gw; i++) {
      const x = i * 4 - EDGE;
      const y = j * 4 - EDGE;
      const h = height(x, y);
      // 0 to 1 is open plain, 1 to 2 rough ground, 2 to 3 hills, above that the tops.
      tone[j * gw + i] =
        0.15 + 0.95 * smooth(0.35, 0.72, noise(x / 34 + 40, y / 34)) + Math.max(0, h) * 3.4;
      coast[j * gw + i] = -region.sea(x, y);
    }
  const read = (grid: Float32Array, x: number, y: number) => {
    const gx = (x + EDGE) / 4;
    const gy = (y + EDGE) / 4;
    const i = Math.floor(gx);
    const j = Math.floor(gy);
    const u = gx - i;
    const v = gy - j;
    const g = (a: number, b: number) => grid[(j + b) * gw + i + a] ?? 0;
    return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v;
  };
  const image = ink.createImageData(canvas.width, canvas.height);
  const DOT = 5.2; // spacing of the printed dots, in map units
  for (let j = 0; j < canvas.height; j++)
    for (let i = 0; i < canvas.width; i++) {
      const x = i / px - EDGE;
      const y = j / px - EDGE;
      const shore = read(coast, x, y);
      // Distance to the middle of the nearest dot, on a grid turned by 45 degrees.
      const p = ((x + y) / DOT / 1.414) % 1;
      const q = ((x - y) / DOT / 1.414) % 1;
      const dot = Math.hypot(p - Math.round(p), q - Math.round(q));
      let c: readonly number[] | undefined;
      if (shore < -0.9) {
        const out = -shore;
        const wave = Math.abs(out - 6 - Math.sin(y / 9) * 1.2) < 0.8;
        c = wave ? foam : out > 17 || (out > 9 && dot < ((out - 9) / 8) * 0.6) ? deep : shallow;
      } else if (shore < 0.9) c = black;
      else if (shore < 6) c = sand;
      else {
        const t = read(tone, x, y);
        const band = Math.min(3, Math.floor(t));
        const next = band < 3 ? smooth(0.55, 1, t - band) * 0.62 : 0;
        c = bands[dot < next ? band + 1 : band];
        if (id === 'north' && t > 4.1) c = t < 4.2 ? black : snow;
      }
      const at = (j * canvas.width + i) * 4;
      image.data[at] = c?.[0] ?? 0;
      image.data[at + 1] = c?.[1] ?? 0;
      image.data[at + 2] = c?.[2] ?? 0;
      image.data[at + 3] = 255;
    }
  ink.putImageData(image, 0, 0);
  ink.scale(px, px);
  ink.translate(EDGE, EDGE);
  ink.lineCap = 'round';

  // Ploughed fields on open, level ground.
  const rnd = random(id.length * 101 + id.charCodeAt(0));
  for (let i = 0; i < 230; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const size = 7 + rnd() * 7;
    const crop = region.fields[Math.floor(rnd() * region.fields.length)] ?? region.low;
    const turn = rnd() * 0.5 - 0.25;
    if (room(x, y) < size * 0.8 || height(x, y) > 0.14) continue;
    ink.save();
    ink.translate(x, y);
    ink.rotate(turn);
    ink.fillStyle = crop;
    ink.fillRect(-size, -size * 0.6, size * 2, size * 1.2);
    ink.strokeStyle = INK;
    ink.lineWidth = 0.9;
    ink.strokeRect(-size, -size * 0.6, size * 2, size * 1.2);
    ink.globalAlpha = 0.45;
    ink.lineWidth = 0.6;
    for (let k = -size * 0.6 + 1.5; k < size * 0.6; k += 2.4) {
      ink.beginPath();
      ink.moveTo(-size, k);
      ink.lineTo(size, k);
      ink.stroke();
    }
    ink.restore();
  }
  for (const r of map.rivers) {
    const p = new Path2D(r.d);
    ink.strokeStyle = INK;
    ink.lineWidth = 16.5;
    ink.stroke(p);
    ink.strokeStyle = '#7fdcd6';
    ink.lineWidth = 14;
    ink.stroke(p);
    ink.strokeStyle = '#ffffff';
    ink.lineWidth = 1.3;
    ink.setLineDash([14, 30]);
    ink.stroke(p);
    ink.setLineDash([]);
  }
  for (const [stroke, width] of [
    [INK, 7.4],
    ['#fff6df', 4.8],
  ] as const) {
    ink.strokeStyle = stroke;
    ink.lineWidth = width;
    for (const [a, b] of roads) {
      ink.beginPath();
      ink.moveTo(a.x, a.y);
      ink.lineTo(b.x, b.y);
      ink.stroke();
    }
  }
  // An ink edge around every town and market square.
  ink.fillStyle = INK;
  for (const t of map.towns) {
    const w = t.slots.length * 28 + 8;
    ink.fillRect(t.x - w / 2, t.y - 18, w, 36);
  }
  for (const m of map.markets) ink.fillRect(m.x - 34, m.y - 28, 68, 54);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  /* ---------- the shape, with cut-away earth sides ---------- */
  const nx = Math.round(90 * detail);
  const nz = Math.round((nx * tall) / wide);
  const top = new THREE.PlaneGeometry(wide / SCALE, tall / SCALE, nx, nz);
  top.rotateX(-Math.PI / 2);
  const pos = top.getAttribute('position');
  for (let i = 0; i < pos.count; i++)
    pos.setY(i, height(pos.getX(i) * SCALE + W / 2, pos.getZ(i) * SCALE + H / 2));
  top.computeVertexNormals();

  const rim: number[] = [];
  const at = (col: number, row: number) => row * (nx + 1) + col;
  const wall = (a: number, b: number) => {
    const p = [pos.getX(a), pos.getY(a), pos.getZ(a)] as const;
    const q = [pos.getX(b), pos.getY(b), pos.getZ(b)] as const;
    const base = -0.75;
    rim.push(p[0], base, p[2], q[0], base, q[2], ...q, p[0], base, p[2], ...q, ...p);
  };
  for (let i = 0; i < nx; i++) {
    wall(at(i, nz), at(i + 1, nz));
    wall(at(i + 1, 0), at(i, 0));
  }
  for (let j = 0; j < nz; j++) {
    wall(at(nx, j + 1), at(nx, j));
    wall(at(0, j), at(0, j + 1));
  }
  const side = new THREE.BufferGeometry();
  side.setAttribute('position', new THREE.Float32BufferAttribute(rim, 3));
  side.computeVertexNormals();

  const ground = new THREE.MeshToonMaterial({ map: texture, gradientMap: steps });
  const earth = new THREE.MeshToonMaterial({ color: '#c9764e', gradientMap: steps });
  const mesh = new THREE.Mesh(top, ground);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  mesh.add(new THREE.Mesh(side, earth));
  return {
    mesh,
    height,
    room,
    dispose: () => {
      for (const d of [top, side, ground, earth, texture]) d.dispose();
    },
  };
}

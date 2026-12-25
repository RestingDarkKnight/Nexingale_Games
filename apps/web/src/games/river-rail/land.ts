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
    low: '#d3b775',
    mid: '#a9ab5b',
    high: '#6f9150',
    top: '#8d7a58',
    fields: ['#c7a85a', '#b7b562', '#8fa552', '#d9c07c'],
    hills: 1,
    sea: (x, y) => 8 + 9 * Math.sin(y / 46) + 6 * Math.sin(y / 17) - x,
    range: (x, y) => 0.55 * smooth(60, 0, Math.abs(x - 96)) * smooth(230, 330, y),
  },
  // Wet green deltas and red earth, with the Bay of Bengal on the right.
  south: {
    low: '#a9bf62',
    mid: '#7fae54',
    high: '#4f8f4c',
    top: '#a8603f',
    fields: ['#8fc05a', '#b9c763', '#c98a56', '#6fae5c'],
    hills: 0.9,
    sea: (x, y) => x - (393 + 8 * Math.sin(y / 52) + 5 * Math.sin(y / 19)),
    range: (x, y) => 0.6 * smooth(70, 0, Math.abs(x - 4)) * smooth(300, 380, y),
  },
  // Flat wheat country under the snow line.
  north: {
    low: '#d8c677',
    mid: '#b5bd66',
    high: '#7ea25a',
    top: '#8f8a80',
    fields: ['#e0c661', '#c6c46a', '#9fb85e', '#e6d488'],
    hills: 0.45,
    sea: () => -99,
    range: (x, y) => 1.7 * smooth(90, -20, y + (400 - x) * 0.42),
  },
};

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

export function makeLand(id: rr.MapId, detail: number): Land {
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

  /* ---------- the painting on top ---------- */
  const px = 2.4;
  const wide = W + EDGE * 2;
  const tall = H + EDGE * 2;
  const small = document.createElement('canvas');
  small.width = Math.round(wide / 2);
  small.height = Math.round(tall / 2);
  const paint = small.getContext('2d');
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(wide * px);
  canvas.height = Math.round(tall * px);
  const ink = canvas.getContext('2d');
  if (!paint || !ink) throw new Error('no 2D canvas');

  const c = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
  const tones = [c(region.low), c(region.mid), c(region.high), c(region.top)] as const;
  const snow = c('#fbfaf6');
  const sand = c('#ecd9a5');
  const shallow = c('#7fc4c0');
  const deep = c('#2f86a0');
  const image = paint.createImageData(small.width, small.height);
  const mixed = new THREE.Color();
  for (let j = 0; j < small.height; j++)
    for (let i = 0; i < small.width; i++) {
      const x = i * 2 - EDGE;
      const y = j * 2 - EDGE;
      const shore = -region.sea(x, y);
      if (shore < 0) mixed.copy(shallow).lerp(deep, smooth(0, -26, shore));
      else {
        const h = height(x, y);
        const n = noise(x / 30 + 40, y / 30);
        mixed.copy(tones[0]).lerp(tones[1], smooth(0.3, 0.65, n));
        mixed.lerp(tones[2], smooth(0.1, 0.4, h)).lerp(tones[3], smooth(0.62, 0.95, h));
        if (id === 'north') mixed.lerp(snow, smooth(0.85, 1.15, h + n * 0.2));
        mixed.lerp(sand, smooth(9, 1, shore));
        mixed.multiplyScalar(0.94 + hash(i, j) * 0.1);
      }
      const at = (j * small.width + i) * 4;
      image.data[at] = mixed.r * 255;
      image.data[at + 1] = mixed.g * 255;
      image.data[at + 2] = mixed.b * 255;
      image.data[at + 3] = 255;
    }
  paint.putImageData(image, 0, 0);
  ink.imageSmoothingQuality = 'high';
  ink.drawImage(small, 0, 0, canvas.width, canvas.height);
  ink.scale(px, px);
  ink.translate(EDGE, EDGE);
  ink.lineCap = 'round';

  // Ploughed fields on open, level ground.
  const rnd = random(id.length * 101 + id.charCodeAt(0));
  for (let i = 0; i < 420; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const size = 7 + rnd() * 7;
    const tone = region.fields[Math.floor(rnd() * region.fields.length)] ?? region.low;
    const turn = rnd() * 0.5 - 0.25;
    if (room(x, y) < size * 0.8 || height(x, y) > 0.14) continue;
    ink.save();
    ink.translate(x, y);
    ink.rotate(turn);
    ink.globalAlpha = 0.85;
    ink.fillStyle = tone;
    ink.fillRect(-size, -size * 0.6, size * 2, size * 1.2);
    ink.globalAlpha = 0.22;
    ink.strokeStyle = '#5b4a22';
    ink.lineWidth = 0.7;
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
    ink.strokeStyle = 'rgb(236 217 165 / 0.6)';
    ink.lineWidth = 19;
    ink.stroke(p);
    ink.strokeStyle = '#4fa3b3';
    ink.lineWidth = 14;
    ink.stroke(p);
    ink.strokeStyle = 'rgb(255 255 255 / 0.16)';
    ink.lineWidth = 5;
    ink.setLineDash([26, 44]);
    ink.stroke(p);
    ink.setLineDash([]);
  }
  for (const [stroke, width] of [
    ['#8a6a43', 7],
    ['#e9d2a0', 4.6],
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

  const ground = new THREE.MeshLambertMaterial({ map: texture });
  const earth = new THREE.MeshLambertMaterial({ color: '#8b5f3f' });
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

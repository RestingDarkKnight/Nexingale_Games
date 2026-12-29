/**
 * The 3D objects of the Arcade look, modelled in code. Each returns a group and a `pose` that turns it:
 * `turn` is a whole number at rest, `air` runs 0 to 1 and back between stops.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import type { RollKind } from './kinds';

export interface RollObject {
  readonly group: THREE.Group;
  readonly pose: (turn: number, air: number) => void;
}

const VIOLET = '#b79bff';
const NIGHT = '#1a1130';
const PINK = '#f472b6';
const PAPER = '#f3f0ff';
const TAU = Math.PI * 2;

const mat = (color: string, o: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.38,
    clearcoat: 0.5,
    clearcoatRoughness: 0.25,
    ...o,
  });

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[]) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function texture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  if (c) {
    c.textAlign = 'center';
    draw(c);
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function coin(): RollObject {
  const face = (fill: string, ring: string, mark: string, rim: string | null) =>
    texture(1024, 1024, (c) => {
      c.fillStyle = fill;
      c.fillRect(0, 0, 1024, 1024);
      const circle = (r: number, width: number, stroke: string) => {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.beginPath();
        c.arc(512, 512, r, 0, TAU);
        c.stroke();
      };
      if (rim) circle(470, 46, rim);
      circle(400, rim ? 8 : 14, ring);
      c.fillStyle = mark;
      c.font = '800 560px Arial, sans-serif';
      c.textBaseline = 'middle';
      c.fillText('₹', 512, 540);
    });
  const bump = face('#808080', '#fff', '#fff', '#fff');
  bump.colorSpace = THREE.NoColorSpace;
  const front = mat('#fff', {
    map: face('#ffc21f', '#d98a00', '#b86a00', null),
    metalness: 0.35,
    roughness: 0.32,
    bumpMap: bump,
    bumpScale: 22,
  });
  const side = mat('#e09a00', { metalness: 0.6, roughness: 0.35 });
  // The disc faces the camera; `spin` rolls it like a wheel and `yaw` shows its edge.
  const disc = new THREE.Group();
  disc.add(mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 128), [side, front, front]));
  const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.27, 0.05), side, 90);
  const at = new THREE.Object3D();
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * TAU;
    at.position.set(Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5);
    at.rotation.set(0, -a, 0);
    at.updateMatrix();
    teeth.setMatrixAt(i, at.matrix);
  }
  disc.add(teeth);
  disc.children[0]?.rotateY(Math.PI / 2);
  disc.rotation.x = Math.PI / 2;
  const spin = new THREE.Group();
  spin.add(disc);
  const yaw = new THREE.Group();
  yaw.add(spin);
  const group = new THREE.Group();
  group.add(yaw);
  group.rotation.set(-0.37, 0, 0);
  return {
    group,
    pose: (turn) => {
      spin.rotation.z = -0.3 - turn * TAU;
      yaw.rotation.y = turn * TAU;
    },
  };
}

function balloon(): RollObject {
  const outline: THREE.Vector2[] = [];
  for (let i = 0; i <= 80; i++) {
    const u = (i / 80) * Math.PI;
    const y = -Math.cos(u);
    const low = y < 0 ? y * y : 0;
    outline.push(new THREE.Vector2(Math.sin(u) * 1.22 * (1 - 0.13 * low), y * 1.45 - 0.12 * low));
  }
  const skin = mat(PINK, {
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    emissive: '#5a1038',
    emissiveIntensity: 0.35,
  });
  const body = mesh(new THREE.LatheGeometry(outline, 96), skin);
  const knot = mesh(new THREE.ConeGeometry(0.15, 0.2, 32), skin);
  knot.position.y = -1.64;
  const curve = new THREE.CatmullRomCurve3(
    [
      [0, 0, 0],
      [0.12, -0.38, 0],
      [-0.12, -0.88, 0.1],
      [0.1, -1.38, 0],
      [0, -1.88, 0],
    ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  const string = mesh(new THREE.TubeGeometry(curve, 80, 0.018, 8), mat(PAPER));
  string.position.y = -1.72;
  const shape = new THREE.Group();
  shape.add(body, knot, string);
  shape.position.y = 1.07;
  const group = new THREE.Group();
  group.add(shape);
  return {
    group,
    pose: (turn, air) => {
      // Tumbles head over string, which trails behind.
      group.rotation.z = -0.1 - turn * TAU;
      shape.rotation.y = turn * TAU;
      string.rotation.z = 0.7 * air;
    },
  };
}

const PIPS: Record<number, readonly (readonly [number, number])[]> = {
  1: [[0, 0]],
  2: [
    [-1, -1],
    [1, 1],
  ],
  3: [
    [-1, -1],
    [0, 0],
    [1, 1],
  ],
  4: [
    [-1, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
  ],
  5: [
    [-1, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [0, 0],
  ],
  6: [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ],
};

interface Tumbler {
  readonly item: THREE.Object3D;
  readonly rest: { readonly p: THREE.Vector3; readonly q: THREE.Quaternion };
  readonly axis: THREE.Vector3;
  /** Where it drifts to at the middle of a leg. */
  readonly drift: THREE.Vector3;
}

/** Several pieces, each turning about its own axis and drifting apart in the air. */
function tumble(list: readonly Tumbler[]): RollObject {
  const group = new THREE.Group();
  for (const t of list) group.add(t.item);
  const q = new THREE.Quaternion();
  return {
    group,
    pose: (turn, air) => {
      for (const t of list) {
        q.setFromAxisAngle(t.axis, turn * TAU);
        t.item.quaternion.copy(q).multiply(t.rest.q);
        t.item.position.copy(t.rest.p).addScaledVector(t.drift, air);
      }
    },
  };
}

type Triple = readonly [number, number, number];

const tumbler = (
  item: THREE.Object3D,
  p: Triple,
  r: Triple,
  axis: Triple,
  drift: Triple,
): Tumbler => ({
  item,
  rest: {
    p: new THREE.Vector3(...p),
    q: new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
  },
  axis: new THREE.Vector3(...axis).normalize(),
  drift: new THREE.Vector3(...drift),
});

function die(color: string): THREE.Group {
  const g = new THREE.Group();
  g.add(
    mesh(
      new RoundedBoxGeometry(1.5, 1.5, 1.5, 8, 0.2),
      mat(color, { roughness: 0.25, clearcoat: 1 }),
    ),
  );
  const pip = new THREE.SphereGeometry(0.15, 24, 12);
  const ink = mat(NIGHT);
  // Opposite faces add up to seven, as on a real die.
  const faces: readonly (readonly [number, 0 | 1 | 2, 1 | -1])[] = [
    [6, 2, 1],
    [1, 2, -1],
    [3, 0, 1],
    [4, 0, -1],
    [5, 1, 1],
    [2, 1, -1],
  ];
  for (const [n, axis, sign] of faces)
    for (const [a, b] of PIPS[n] ?? []) {
      const s = new THREE.Mesh(pip, ink);
      s.position.setComponent(axis, sign * 0.752);
      s.position.setComponent((axis + 1) % 3, a * 0.4);
      s.position.setComponent((axis + 2) % 3, b * 0.4);
      s.scale.setComponent(axis, 0.12);
      g.add(s);
    }
  return g;
}

const dice = () =>
  tumble([
    tumbler(die(VIOLET), [-0.95, -0.25, 0], [0.5, 0.55, 0.12], [1, 0.4, -0.6], [-0.35, 0.45, 0]),
    tumbler(die(PAPER), [0.95, 0.45, -0.3], [0.62, -0.65, -0.3], [0.5, -0.7, -1], [0.4, -0.45, 0]),
  ]);

function cards(): RollObject {
  const face = (value: string, suit: string, color: string) =>
    texture(500, 700, (c) => {
      c.fillStyle = PAPER;
      c.fillRect(0, 0, 500, 700);
      c.fillStyle = color;
      c.font = '800 330px Arial, sans-serif';
      c.fillText(value, 250, 400);
      c.font = '150px Arial, sans-serif';
      c.fillText(suit, 250, 590);
    });
  const back = texture(500, 700, (c) => {
    c.fillStyle = '#8f6df0';
    c.fillRect(0, 0, 500, 700);
    c.strokeStyle = '#d9caff';
    c.lineWidth = 14;
    c.strokeRect(36, 36, 428, 628);
    c.fillStyle = '#d9caff';
    c.font = '800 260px Arial, sans-serif';
    c.fillText('?', 250, 440);
  });
  const stock = new RoundedBoxGeometry(1.5, 2.1, 0.09, 4, 0.045);
  const print = new THREE.PlaneGeometry(1.42, 2.02);
  const edge = mat(PAPER);
  const backing = mat('#fff', { map: back, roughness: 0.4 });
  // Face-down cards show what they were once they turn over in the air.
  const deal = [
    ['K', '♠', NIGHT, true],
    ['7', '♥', '#d6317f', true],
    ['Q', '♦', '#d6317f', false],
    ['4', '♣', NIGHT, false],
    ['A', '♥', '#d6317f', false],
  ] as const;
  const list = deal.map(([value, suit, color, open], i) => {
    const item = new THREE.Group();
    const front = mesh(print, mat('#fff', { map: face(value, suit, color), roughness: 0.4 }));
    const rear = mesh(print, backing);
    const [near, far] = open ? [front, rear] : [rear, front];
    near.position.z = 0.047;
    far.position.z = -0.047;
    far.rotation.y = Math.PI;
    item.add(mesh(stock, edge), near, far);
    const k = i - 2;
    return tumbler(
      item,
      [k * 0.86, 0.25 - 0.18 * Math.abs(k) ** 1.6, (i - 2) * 0.14],
      [0, -0.22, k * -0.24],
      [0.3 * k + 0.2, 1, i % 2 ? 0.5 : -0.3],
      [k * 0.12, [0.5, -0.7, 0.75, -0.6, 0.4][i] ?? 0, 0],
    );
  });
  return tumble(list);
}

function tiles(): RollObject {
  const tile = (color: string, ink: string, marks: readonly string[]) => {
    const g = new THREE.Group();
    g.add(
      mesh(
        new RoundedBoxGeometry(1.45, 1.45, 1.45, 8, 0.2),
        mat(color, { roughness: 0.25, clearcoat: 1 }),
      ),
    );
    const plane = new THREE.PlaneGeometry(1.1, 1.1);
    const turns: readonly Triple[] = [
      [0, 0, 0],
      [0, Math.PI / 2, 0],
      [-Math.PI / 2, 0, 0],
      [0, Math.PI, 0],
      [0, -Math.PI / 2, 0],
      [Math.PI / 2, 0, 0],
    ];
    turns.forEach((r, i) => {
      const map = texture(256, 256, (c) => {
        c.fillStyle = ink;
        c.font = '800 210px Arial, sans-serif';
        c.textBaseline = 'middle';
        c.fillText(marks[i % marks.length] ?? '', 128, 140);
      });
      const side = new THREE.Mesh(plane, mat('#fff', { map, transparent: true }));
      side.rotation.set(...r);
      side.position.set(0, 0, 0.728).applyEuler(side.rotation);
      g.add(side);
    });
    return g;
  };
  return tumble([
    tumbler(
      tile(VIOLET, NIGHT, ['7', '2', '5']),
      [-1.2, -0.55, 0],
      [0.45, 0.5, 0.1],
      [1, 0.4, -0.6],
      [-0.2, 0.5, 0],
    ),
    tumbler(
      tile('#facc15', NIGHT, ['×', '+', '−']),
      [0.05, 0.75, -0.5],
      [0.5, -0.35, -0.2],
      [0.3, 1, -0.5],
      [0.1, -0.2, 0],
    ),
    tumbler(
      tile(PINK, PAPER, ['8', '3', '6']),
      [1.2, -0.45, 0.1],
      [0.4, -0.55, -0.12],
      [0.6, -0.5, -1],
      [0.25, 0.35, 0],
    ),
  ]);
}

export const OBJECTS: Record<RollKind, () => RollObject> = { coin, balloon, dice, cards, tiles };

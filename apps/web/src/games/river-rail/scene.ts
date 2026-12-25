/**
 * The 3D board. It draws whatever table it is given and answers "what is under this point?"; it
 * knows nothing about React or the rules. Loaded on demand, so Three.js is only downloaded when a
 * board opens.
 */
import { riverRail as rr } from '@trading-arena/engine';
import * as THREE from 'three';

import { EDGE, H, makeLand, placeOf, random, SCALE, toX, toZ, W, type Land } from './land';
import { boat, building, cart, chimneyOf, house, landmark, tree } from './pieces';

export interface BoardLook {
  readonly seats: readonly string[];
  readonly accent: string;
  readonly icons: Readonly<Record<rr.Kind, HTMLImageElement>>;
}
export interface BoardState {
  readonly table: rr.Table;
  readonly hotTowns: ReadonlySet<string>;
  readonly hotLines: ReadonlySet<string>;
  readonly focus: string | null;
}
export type Picked = { town: string } | { line: string } | null;

const PLOT = 28; // building space, in map units
const TILT = 0.98; // camera height angle, in radians
const MAX_ZOOM = 3.6;
const UP = new THREE.Vector3(0, 1, 0);

const halfOf = (id: string) => {
  const t = rr.TOWN.get(id);
  return t ? Math.max(t.slots.length * 14 + 3, 27) : 33;
};

export class BoardScene {
  readonly #renderer: THREE.WebGLRenderer;
  readonly #scene = new THREE.Scene();
  readonly #camera = new THREE.PerspectiveCamera(26, 1, 0.5, 90);
  readonly #sun = new THREE.DirectionalLight('#fff0d2', 2.5);
  readonly #land: Land;
  readonly #map: rr.GameMap;
  readonly #look: BoardLook;
  readonly #still: boolean;
  readonly #onView: () => void;

  readonly #owned: { dispose: () => void }[] = [];
  readonly #paint = new THREE.MeshLambertMaterial({ vertexColors: true });
  readonly #glow: THREE.MeshBasicMaterial;
  readonly #tiles = new Map<string, { key: string; mesh: THREE.Mesh; born: number }>();
  readonly #links = new Map<string, { group: THREE.Group; cart: THREE.Mesh; length: number }>();
  readonly #signs = new Map<string, { key: string; mesh: THREE.Mesh; tea: THREE.Mesh }>();
  readonly #signPaint = new Map<string, THREE.MeshLambertMaterial>();
  readonly #models = new Map<string, THREE.BufferGeometry>();
  readonly #marks = new THREE.Group();
  readonly #beacon: THREE.Mesh;
  readonly #boats: { mesh: THREE.Mesh; at: number }[] = [];
  readonly #smoke: THREE.InstancedMesh;
  #chimneys: THREE.Vector3[] = [];

  readonly #target = new THREE.Vector3();
  readonly #home = new THREE.Vector3();
  #distance = 30;
  #zoom = 1;
  #turn = 0;
  #width = 1;
  #height = 1;

  #raf = 0;
  #now = 0;
  #last = 0;
  #slow = 0;
  #dirty = true;
  #moved = true;
  #started = false;
  #seen = true;
  readonly #watch: IntersectionObserver;

  constructor(
    canvas: HTMLCanvasElement,
    map: rr.MapId,
    look: BoardLook,
    { small, still, onView }: { small: boolean; still: boolean; onView: () => void },
  ) {
    this.#map = rr.MAPS[map];
    this.#look = look;
    this.#still = still;
    this.#onView = onView;
    this.#renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.#renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.#renderer.shadowMap.enabled = true;
    this.#renderer.shadowMap.type = THREE.PCFShadowMap;
    this.#renderer.shadowMap.autoUpdate = false;

    this.#scene.add(new THREE.HemisphereLight('#f3f7ff', '#b99a6b', 1.75));
    this.#sun.position.set(-7, 11, 2);
    this.#sun.castShadow = true;
    this.#sun.shadow.mapSize.setScalar(small ? 1536 : 2560);
    this.#sun.shadow.normalBias = 0.03;
    Object.assign(this.#sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 32 });
    this.#scene.add(this.#sun);

    this.#land = makeLand(map, small ? 1.2 : 1.9);
    this.#scene.add(this.#land.mesh);
    this.#glow = new THREE.MeshBasicMaterial({
      color: look.accent,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    this.#owned.push(this.#paint, this.#glow);
    this.#scenery(map, small);
    this.#places(map);
    this.#scene.add(this.#marks);

    const beam = this.#keep(new THREE.CylinderGeometry(0.42, 0.42, 1.7, 28, 1, true));
    const light = this.#keep(
      new THREE.MeshBasicMaterial({
        color: '#fff3c4',
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.#beacon = new THREE.Mesh(beam, light);
    this.#beacon.visible = false;
    this.#scene.add(this.#beacon);

    this.#smoke = new THREE.InstancedMesh(
      this.#keep(new THREE.SphereGeometry(0.07, 8, 6)),
      this.#keep(
        new THREE.MeshLambertMaterial({ color: '#f4efe8', transparent: true, opacity: 0.55 }),
      ),
      120,
    );
    this.#smoke.count = 0;
    this.#smoke.frustumCulled = false;
    this.#scene.add(this.#smoke);
    this.#owned.push(this.#smoke);

    this.#watch = new IntersectionObserver((seen) => {
      this.#seen = seen.at(-1)?.isIntersecting ?? true;
    });
    this.#watch.observe(canvas);
    this.#raf = requestAnimationFrame(this.#tick);
  }

  #keep<T extends { dispose: () => void }>(x: T): T {
    this.#owned.push(x);
    return x;
  }
  #model(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
    let g = this.#models.get(key);
    if (!g) this.#models.set(key, (g = this.#keep(make())));
    return g;
  }
  #solid(g: THREE.BufferGeometry): THREE.Mesh {
    const m = new THREE.Mesh(g, this.#paint);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  /* ---------- what never changes ---------- */

  #scenery(map: rr.MapId, small: boolean) {
    const rnd = random(77);
    const at = new THREE.Matrix4();
    const spin = new THREE.Quaternion();
    const size = new THREE.Vector3();
    const spot = new THREE.Vector3();
    const scatter = (
      g: THREE.BufferGeometry,
      points: readonly (readonly [number, number])[],
      scale: number,
      tones?: readonly string[],
    ) => {
      const mesh = new THREE.InstancedMesh(this.#keep(g), this.#paint, points.length);
      mesh.castShadow = true;
      points.forEach(([x, y], i) => {
        spin.setFromAxisAngle(UP, rnd() * 6.3);
        size.setScalar(scale * (0.75 + rnd() * 0.5));
        spot.set(toX(x), this.#land.height(x, y) - 0.01, toZ(y));
        mesh.setMatrixAt(i, at.compose(spot, spin, size));
        const tone = tones?.[Math.floor(rnd() * tones.length)];
        if (tone) mesh.setColorAt(i, new THREE.Color(tone));
      });
      this.#scene.add(mesh);
      this.#owned.push(mesh);
    };

    const round: [number, number][] = [];
    const palms: [number, number][] = [];
    const firs: [number, number][] = [];
    const wanted = small ? 1500 : 2600;
    for (let i = 0; i < wanted; i++) {
      const x = rnd() * (W + EDGE * 1.8) - EDGE * 0.9;
      const y = rnd() * (H + EDGE * 1.8) - EDGE * 0.9;
      const room = this.#land.room(x, y);
      const h = this.#land.height(x, y);
      // Woods grow on the hills; the plains keep a few single trees.
      if (room < 7 || rnd() > (h > 0.13 ? 0.8 : 0.16)) continue;
      const shore = map === 'west' ? x < 60 : map === 'south' ? x > 320 : false;
      if (h > 0.95) continue;
      if (map === 'north' && h > 0.42) firs.push([x, y]);
      else if (shore && rnd() < 0.75) palms.push([x, y]);
      else round.push([x, y]);
    }
    scatter(tree('round'), round, 1.05, ['#4d8a45', '#5f9c4b', '#3f7a44', '#7ba650']);
    if (palms.length > 0) scatter(tree('palm'), palms, 1.15, ['#5aa356', '#6fb35c']);
    if (firs.length > 0) scatter(tree('fir'), firs, 1.2, ['#33684a', '#3f7853']);

    const homes: [number, number][][] = [[], []];
    for (const p of [...this.#map.towns, ...this.#map.markets]) {
      const n = rr.MARKET.has(p.id) ? 9 : 5;
      for (let tries = 0, built = 0; tries < 60 && built < n; tries++) {
        const x = p.x + (rnd() - 0.5) * (halfOf(p.id) * 2 + 34);
        const y = p.y + (rnd() - 0.62) * 74;
        const room = this.#land.room(x, y);
        if (room < 4.5 || room > 15) continue;
        homes[built % 2]?.push([x, y]);
        built++;
      }
    }
    homes.forEach((h, i) => {
      if (h.length > 0) scatter(house(map, i), h, 1);
    });

    if (map !== 'north') {
      const g = this.#keep(boat());
      for (const y of [110, 260, 420]) {
        const mesh = this.#solid(g);
        mesh.position.set(toX(map === 'west' ? -21 : W + 22), -0.09, toZ(y));
        mesh.rotation.y = Math.PI / 2;
        this.#scene.add(mesh);
        this.#boats.push({ mesh, at: y });
      }
    }
  }

  #places(map: rr.MapId) {
    const stone = this.#keep(new THREE.MeshLambertMaterial({ color: '#e7d8b8' }));
    const slab = (x: number, y: number, w: number, d: number) => {
      const m = new THREE.Mesh(
        this.#keep(new THREE.BoxGeometry(w / SCALE, 0.07, d / SCALE)),
        stone,
      );
      m.position.set(toX(x), 0.015, toZ(y));
      m.receiveShadow = true;
      this.#scene.add(m);
    };
    const flat = this.#keep(new THREE.PlaneGeometry(0.6, 0.6).rotateX(-Math.PI / 2));
    for (const t of this.#map.towns) {
      slab(t.x, t.y, t.slots.length * PLOT + 4, PLOT + 4);
      t.slots.forEach((kinds, i) => {
        const sign = new THREE.Mesh(flat, this.#sign(kinds, false));
        const p = this.#plot(`${t.id}:${i}`);
        sign.position.set(p.x, 0.056, p.z);
        sign.receiveShadow = true;
        this.#scene.add(sign);
      });
    }
    const gate = this.#model('landmark', () => landmark(map));
    for (const m of this.#map.markets) {
      slab(m.x, m.y - 1, 64, 50);
      const g = this.#solid(gate);
      g.position.set(toX(m.x), 0.05, toZ(m.y - 13));
      this.#scene.add(g);
    }
  }

  #plot(key: string): THREE.Vector3 {
    const [id = '', slot = '0'] = key.split(':');
    const t = rr.TOWN.get(id);
    const n = t?.slots.length ?? 1;
    return new THREE.Vector3(
      toX((t?.x ?? 0) + (Number(slot) - (n - 1) / 2) * PLOT),
      0.05,
      toZ(t?.y ?? 0),
    );
  }

  /** The picture on an empty plot (what it takes) or a buyer's board (what it wants). */
  #sign(kinds: readonly rr.Kind[], board: boolean): THREE.MeshLambertMaterial {
    const key = `${board ? 'b' : 'p'}${kinds.join()}`;
    const old = this.#signPaint.get(key);
    if (old) return old;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ink = canvas.getContext('2d');
    if (ink) {
      ink.fillStyle = kinds.length === 0 ? '#c9b996' : board ? '#fffaf0' : '#f6ecd6';
      ink.fillRect(0, 0, 128, 128);
      ink.strokeStyle = board ? '#4a3a2c' : '#b59a6c';
      ink.lineWidth = board ? 9 : 6;
      if (!board) ink.setLineDash([14, 10]);
      ink.strokeRect(5, 5, 118, 118);
      const spots: Readonly<Record<number, readonly (readonly [number, number, number])[]>> = {
        1: [[26, 26, 76]],
        2: [
          [13, 13, 54],
          [61, 61, 54],
        ],
        3: [
          [12, 12, 50],
          [66, 12, 50],
          [39, 66, 50],
        ],
      };
      kinds.forEach((k, i) => {
        const [x, y, s] = spots[kinds.length]?.[i] ?? [26, 26, 76];
        ink.drawImage(this.#look.icons[k], x, y, s, s);
      });
    }
    const map = this.#keep(new THREE.CanvasTexture(canvas));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const m = this.#keep(new THREE.MeshLambertMaterial({ map }));
    this.#signPaint.set(key, m);
    return m;
  }

  /* ---------- what follows the table ---------- */

  update({ table, hotTowns, hotLines, focus }: BoardState) {
    const color = (i: number) => this.#look.seats[i] ?? '#888888';

    for (const [at, old] of this.#tiles)
      if (!table.tiles[at]) {
        this.#scene.remove(old.mesh);
        this.#tiles.delete(at);
      }
    for (const [at, tile] of Object.entries(table.tiles)) {
      const key = [tile.kind, tile.level, tile.owner, tile.left, tile.flipped].join();
      const old = this.#tiles.get(at);
      if (old?.key === key) continue;
      if (old) this.#scene.remove(old.mesh);
      const mesh = this.#solid(this.#model(key, () => building(tile, color(tile.owner))));
      mesh.position.copy(this.#plot(at));
      this.#scene.add(mesh);
      this.#tiles.set(at, { key, mesh, born: this.#started && !this.#still ? this.#now : -9 });
    }
    this.#chimneys = Object.entries(table.tiles).flatMap(([at, tile]) => {
      const c = chimneyOf(tile.kind);
      return c ? [this.#plot(at).add(new THREE.Vector3(...c))] : [];
    });

    for (const [id, old] of this.#links)
      if (table.links[id] === undefined) {
        this.#scene.remove(old.group);
        this.#links.delete(id);
      }
    for (const [id, owner] of Object.entries(table.links))
      if (!this.#links.has(id)) this.#links.set(id, this.#road(id, color(owner)));

    const counts = new Map<string, number>();
    for (const b of table.buyers) counts.set(b.market, (counts.get(b.market) ?? 0) + 1);
    for (const b of table.buyers) {
      const id = `${b.market}:${b.slot}`;
      const key = b.wants.join();
      let sign = this.#signs.get(id);
      if (sign?.key !== key) {
        if (sign) this.#scene.remove(sign.mesh);
        const m = placeOf(b.market);
        const mesh = new THREE.Mesh(
          this.#model('board', () => new THREE.PlaneGeometry(0.56, 0.56)),
          this.#sign(b.wants, true),
        );
        const n = counts.get(b.market) ?? 1;
        mesh.position.set(toX(m.x + (b.slot - (n - 1) / 2) * 27), 0.27, toZ(m.y + 12));
        mesh.rotation.x = -0.85;
        mesh.castShadow = true;
        const chest = this.#model('tea', () => new THREE.SphereGeometry(0.075, 12, 8));
        const tea = new THREE.Mesh(chest, this.#leaf());
        tea.position.set(0.24, -0.24, 0.05);
        mesh.add(tea);
        this.#scene.add(mesh);
        sign = { key, mesh, tea };
        this.#signs.set(id, sign);
      }
      sign.tea.visible = b.tea;
    }

    /* Highlights are few, so they are simply rebuilt. */
    this.#marks.clear();
    for (const id of hotTowns) {
      const p = placeOf(id);
      const w = (halfOf(id) * 2 + 6) / SCALE;
      const ring = new THREE.Mesh(
        this.#model(`ring${w}`, () => frame(w, 0.92, 0.075)),
        this.#glow,
      );
      ring.position.set(toX(p.x), 0.075, toZ(p.y));
      this.#marks.add(ring);
    }
    for (const id of hotLines) {
      const l = rr.LINE.get(id);
      if (l) this.#marks.add(this.#strip(l, 0.2, 0.05, this.#glow));
    }
    const line = focus ? rr.LINE.get(focus) : undefined;
    if (line) this.#marks.add(this.#strip(line, 0.3, 0.03, this.#glow));
    this.#beacon.visible = focus !== null;
    if (focus) {
      const a = placeOf(line ? line.a : focus);
      const b = placeOf(line ? line.b : focus);
      this.#beacon.position.set(toX((a.x + b.x) / 2), 0.85, toZ((a.y + b.y) / 2));
      const wide = line ? 0.5 : halfOf(focus) / 17;
      this.#beacon.scale.set(wide, 1, line ? 0.5 : 1);
    }
    this.#renderer.shadowMap.needsUpdate = true;
    this.#dirty = true;
    this.#started = true;
  }

  #leaf(): THREE.MeshLambertMaterial {
    const old = this.#signPaint.get('leaf');
    if (old) return old;
    const m = this.#keep(new THREE.MeshLambertMaterial({ color: '#3f9a52' }));
    this.#signPaint.set('leaf', m);
    return m;
  }

  #strip(l: rr.Line, width: number, y: number, m: THREE.Material): THREE.Mesh {
    const a = placeOf(l.a);
    const b = placeOf(l.b);
    const length = Math.hypot(a.x - b.x, a.y - b.y) / SCALE;
    const mesh = new THREE.Mesh(
      this.#model('strip', () => new THREE.BoxGeometry(1, 1, 1)),
      m,
    );
    mesh.scale.set(length, 0.03, width);
    mesh.position.set(toX((a.x + b.x) / 2), y, toZ((a.y + b.y) / 2));
    mesh.rotation.y = -Math.atan2(b.y - a.y, b.x - a.x);
    return mesh;
  }

  /** An owned link: a kerbed road in the owner's colour with a bullock cart on it. */
  #road(id: string, color: string) {
    const l = rr.LINE.get(id);
    const group = new THREE.Group();
    const plain = (tone: string) => {
      const key = `road${tone}`;
      let m = this.#signPaint.get(key);
      if (!m)
        this.#signPaint.set(key, (m = this.#keep(new THREE.MeshLambertMaterial({ color: tone }))));
      return m;
    };
    const wagon = this.#solid(this.#model(`cart${color}`, () => cart(color)));
    let length = 0;
    if (l) {
      group.add(
        this.#strip(l, 0.2, 0.015, plain('#fff6e0')),
        this.#strip(l, 0.13, 0.03, plain(color)),
      );
      const a = placeOf(l.a);
      const b = placeOf(l.b);
      length = Math.hypot(a.x - b.x, a.y - b.y) / SCALE;
      const lane = new THREE.Group();
      lane.position.set(toX((a.x + b.x) / 2), 0.045, toZ((a.y + b.y) / 2));
      lane.rotation.y = -Math.atan2(b.y - a.y, b.x - a.x);
      lane.add(wagon);
      group.add(lane);
    }
    this.#scene.add(group);
    return { group, cart: wagon, length };
  }

  /* ---------- looking around ---------- */

  get zoom() {
    return this.#zoom;
  }
  resize(width: number, height: number) {
    this.#width = Math.max(1, width);
    this.#height = Math.max(1, height);
    this.#renderer.setSize(this.#width, this.#height, false);
    this.#camera.aspect = this.#width / this.#height;
    this.#fit();
    if (this.#zoom === 1) this.#target.copy(this.#home);
    this.#aim();
  }
  /** Finds the closest view, square on, that shows the whole map. */
  #fit() {
    const corners = [-14, W + 14].flatMap((x) =>
      [-24, H + 20].map((y) => new THREE.Vector3(toX(x), 0.1, toZ(y))),
    );
    const v = new THREE.Vector3();
    const bounds = (d: number, z: number) => {
      this.#home.set(0, 0, z);
      this.#place(this.#home, d, 0, TILT);
      const seen = corners.map((c) => v.copy(c).project(this.#camera).clone());
      return {
        x: Math.max(...seen.map((c) => Math.abs(c.x))),
        top: Math.max(...seen.map((c) => c.y)),
        low: Math.min(...seen.map((c) => c.y)),
      };
    };
    let near = 5;
    let far = 80;
    for (let i = 0; i < 16; i++) {
      const d = (near + far) / 2;
      let a = -4;
      let b = 4;
      for (let j = 0; j < 12; j++) {
        const e = bounds(d, (a + b) / 2);
        if (e.top + e.low > 0) b = (a + b) / 2;
        else a = (a + b) / 2;
      }
      const e = bounds(d, (a + b) / 2);
      if (e.x < 1 && e.top < 0.985 && e.low > -0.985) far = d;
      else near = d;
    }
    this.#distance = far;
  }
  #place(target: THREE.Vector3, distance: number, turn: number, tilt: number) {
    const flat = Math.cos(tilt) * distance;
    this.#camera.position.set(
      target.x + Math.sin(turn) * flat,
      target.y + Math.sin(tilt) * distance,
      target.z + Math.cos(turn) * flat,
    );
    this.#camera.lookAt(target);
    this.#camera.updateProjectionMatrix();
    this.#camera.updateMatrixWorld();
  }
  #aim() {
    // Zooming in also leans the camera down towards the rooftops.
    const lean = (this.#zoom - 1) / (MAX_ZOOM - 1);
    const reach = 1 - 1 / this.#zoom;
    this.#target.x = THREE.MathUtils.clamp(this.#target.x, -5.2 * reach, 5.2 * reach);
    this.#target.z = THREE.MathUtils.clamp(
      this.#target.z,
      this.#home.z - 8.2 * reach,
      this.#home.z + 8.2 * reach,
    );
    this.#place(this.#target, this.#distance / this.#zoom, this.#turn, TILT - 0.3 * lean);
    this.#moved = true;
    this.#dirty = true;
  }
  turnBy(angle: number) {
    this.#turn = THREE.MathUtils.clamp(this.#turn + angle, -0.8, 0.8);
    this.#aim();
  }
  /** Zooms while keeping the map under (px, py) in place. */
  zoomBy(by: number, px = this.#width / 2, py = this.#height / 2) {
    const before = this.#ground(px, py);
    this.#zoom = THREE.MathUtils.clamp(this.#zoom * by, 1, MAX_ZOOM);
    this.#aim();
    const after = this.#ground(px, py);
    if (before && after) this.#target.add(before.sub(after));
    this.#aim();
  }
  /** Moves the map with a finger that went from one screen point to another. */
  drag(fromX: number, fromY: number, x: number, y: number) {
    const a = this.#ground(fromX, fromY);
    const b = this.#ground(x, y);
    if (a && b) this.#target.add(a.sub(b));
    this.#aim();
  }
  reset() {
    this.#zoom = 1;
    this.#turn = 0;
    this.#target.copy(this.#home);
    this.#aim();
  }

  /** The 3D ground point under a screen point. */
  #ground(px: number, py: number): THREE.Vector3 | null {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(
      new THREE.Vector2((px / this.#width) * 2 - 1, 1 - (py / this.#height) * 2),
      this.#camera,
    );
    return ray.ray.intersectPlane(new THREE.Plane(UP, -0.05), new THREE.Vector3());
  }
  pick(px: number, py: number, lines: ReadonlySet<string>): Picked {
    const g = this.#ground(px, py);
    if (!g) return null;
    const x = g.x * SCALE + W / 2;
    const y = g.z * SCALE + H / 2;
    let best: Picked = null;
    let near = 15;
    for (const id of lines) {
      const l = rr.LINE.get(id);
      if (!l) continue;
      const a = placeOf(l.a);
      const b = placeOf(l.b);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
      const d = Math.hypot(x - a.x - dx * t, y - a.y - dy * t);
      if (d < near) {
        near = d;
        best = { line: id };
      }
    }
    if (best) return best;
    near = 9;
    for (const p of [...this.#map.towns, ...this.#map.markets]) {
      const d = Math.hypot(
        Math.max(0, Math.abs(x - p.x) - halfOf(p.id)),
        Math.max(0, Math.abs(y - p.y) - (rr.MARKET.has(p.id) ? 28 : 18)),
      );
      if (d < near) {
        near = d;
        best = { town: p.id };
      }
    }
    return best;
  }
  /** Where a map point is on screen. */
  project(x: number, y: number, height: number): { x: number; y: number } {
    const v = new THREE.Vector3(toX(x), height, toZ(y)).project(this.#camera);
    return { x: ((v.x + 1) / 2) * this.#width, y: ((1 - v.y) / 2) * this.#height };
  }

  /* ---------- drawing ---------- */

  readonly #tick = (ms: number) => {
    this.#raf = requestAnimationFrame(this.#tick);
    if (!this.#seen) return;
    // On a device that cannot keep up, stop the scenery moving and draw only when something changes.
    const calm = this.#still || this.#slow > 12;
    const due = ms - this.#last >= 30;
    if (!due || (calm && !this.#dirty)) return;
    const gap = ms - this.#last;
    if (this.#last > 0 && !calm)
      this.#slow = gap > 90 ? this.#slow + 1 : Math.max(0, this.#slow - 0.5);
    this.#last = ms;
    this.#now += Math.min(0.1, gap / 1000);
    this.#dirty = false;
    this.#animate(calm);
    if (this.#moved) {
      this.#moved = false;
      this.#onView();
    }
    this.#renderer.render(this.#scene, this.#camera);
  };

  #animate(calm: boolean) {
    const now = this.#now;
    let rising = false;
    for (const t of this.#tiles.values()) {
      const age = calm ? 1 : (now - t.born) / 0.55;
      if (age >= 1) {
        if (t.mesh.scale.y !== 1) {
          t.mesh.scale.setScalar(1);
          rising = true;
        }
        continue;
      }
      // A new building springs up a little too far, then settles.
      const s = 1 + 2.7 * (age - 1) ** 3 + 1.7 * (age - 1) ** 2;
      t.mesh.scale.set(1, Math.max(0.02, s), 1);
      rising = true;
    }
    if (rising) this.#renderer.shadowMap.needsUpdate = true;
    this.#glow.opacity = calm ? 0.85 : 0.65 + 0.3 * Math.sin(now * 4);
    let i = 0;
    for (const l of this.#links.values()) {
      const run = Math.max(0.1, l.length - 0.9);
      const t = calm ? 0.25 : ((now * 0.22) / run + i++ * 0.37) % 2;
      l.cart.position.x = (t < 1 ? t : 2 - t) * run - run / 2;
      l.cart.rotation.y = t < 1 ? 0 : Math.PI;
    }
    for (const b of this.#boats) {
      const y = calm ? b.at : (b.at + now * 5) % (H - 20);
      b.mesh.position.z = toZ(y + 10);
      b.mesh.position.y = -0.09 + (calm ? 0 : 0.012 * Math.sin(now * 2 + b.at));
      b.mesh.rotation.y = -Math.PI / 2;
    }
    const m = new THREE.Matrix4();
    const puffs = calm ? 0 : Math.min(30, this.#chimneys.length) * 4;
    this.#smoke.count = puffs;
    for (let p = 0; p < puffs; p++) {
      const c = this.#chimneys[Math.floor(p / 4)];
      if (!c) continue;
      const t = (now * 0.32 + (p % 4) / 4 + p * 0.013) % 1;
      const s = (0.35 + t) * Math.min(1, (1 - t) * 3);
      m.makeScale(s, s, s).setPosition(c.x + t * 0.22, c.y + t * 0.55, c.z - t * 0.05);
      this.#smoke.setMatrixAt(p, m);
    }
    this.#smoke.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    cancelAnimationFrame(this.#raf);
    this.#watch.disconnect();
    this.#land.dispose();
    for (const x of this.#owned) x.dispose();
    this.#sun.shadow.map?.dispose();
    this.#renderer.dispose();
  }
}

/** A flat rectangular frame lying on the ground. */
function frame(w: number, d: number, line: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const box = (p: THREE.Path, x: number, z: number) =>
    p.moveTo(-x, -z).lineTo(x, -z).lineTo(x, z).lineTo(-x, z).lineTo(-x, -z);
  box(s, w / 2, d / 2);
  const hole = new THREE.Path();
  box(hole, w / 2 - line, d / 2 - line);
  s.holes.push(hole);
  return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2);
}

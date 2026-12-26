/**
 * Draws a page's 3D object and rolls it from stop to stop as the page scrolls. Loaded on demand, so
 * three.js stays out of the main bundle. One small canvas follows the object; nothing is drawn while
 * the page is still.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { ROLL_KINDS, type RollKind } from './kinds';
import { OBJECTS } from './objects';
import { buildPath, poseAt, type Path } from './path';

const CAMERA_DISTANCE = 16.5;
const MAX_PIXELS = 1800;

export class ObjectView {
  readonly #renderer: THREE.WebGLRenderer;
  readonly #scene = new THREE.Scene();
  readonly #camera = new THREE.PerspectiveCamera(26, 1, 1, 60);
  readonly #object;
  readonly #env: THREE.WebGLRenderTarget;

  constructor(canvas: HTMLCanvasElement, kind: RollKind) {
    this.#renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.#renderer.toneMapping = THREE.NeutralToneMapping;
    this.#renderer.toneMappingExposure = 0.86;
    this.#renderer.shadowMap.enabled = true;
    const pmrem = new THREE.PMREMGenerator(this.#renderer);
    const room = new RoomEnvironment();
    this.#env = pmrem.fromScene(room, 0.03);
    room.dispose();
    pmrem.dispose();
    this.#scene.environment = this.#env.texture;
    this.#scene.environmentIntensity = 0.5;
    const key = new THREE.DirectionalLight('#fff', 3.2);
    key.position.set(5, 6, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 4;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.02;
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
    const rim = new THREE.DirectionalLight('#a78bfa', 1.6);
    rim.position.set(-6, 1, 2);
    this.#object = OBJECTS[kind]();
    this.#scene.add(key, rim, this.#object.group);
    this.#camera.position.z = CAMERA_DISTANCE;
    this.#camera.fov = THREE.MathUtils.radToDeg(
      2 * Math.atan(ROLL_KINDS[kind].frame / 2 / CAMERA_DISTANCE),
    );
    this.#camera.updateProjectionMatrix();
  }

  resize(css: number): void {
    const ratio = Math.min(window.devicePixelRatio, 2, MAX_PIXELS / css);
    this.#renderer.setPixelRatio(ratio);
    this.#renderer.setSize(css, css);
  }

  draw(turn: number, air: number): void {
    this.#object.pose(turn, air);
    this.#renderer.render(this.#scene, this.#camera);
  }

  dispose(): void {
    this.#scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const m = o as THREE.Mesh;
      m.geometry.dispose();
      for (const x of Array.isArray(m.material) ? m.material : [m.material]) {
        if (x instanceof THREE.MeshPhysicalMaterial) {
          x.map?.dispose();
          x.bumpMap?.dispose();
        }
        x.dispose();
      }
    });
    this.#env.dispose();
    this.#renderer.dispose();
  }
}

/** Starts rolling `kind` down `root`, whose stops are the `[data-roll-stop]` boxes that show. */
export function startRoll(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  kind: RollKind,
): () => void {
  const view = new ObjectView(canvas, kind);
  const spec = ROLL_KINDS[kind];
  let path: Path | null = null;
  let css = 0;
  let largest = 1;
  let at = window.scrollY;
  let frame = 0;
  let last = 0;

  const paint = () => {
    if (!path) return;
    const p = poseAt(path, at);
    const y = p.y - window.scrollY;
    const half = (css * p.size) / largest / 2;
    const seen = y + half > 0 && y - half < window.innerHeight;
    canvas.style.visibility = seen ? 'visible' : 'hidden';
    if (!seen) return;
    canvas.style.transform = `translate3d(${p.x - css / 2}px, ${y - css / 2}px, 0) scale(${p.size / largest})`;
    view.draw(p.turn, p.air);
  };

  const tick = (now: number) => {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const goal = window.scrollY;
    // It has weight: it trails the page a little and catches up, but never gets left behind.
    const reach = window.innerHeight;
    at = Math.min(Math.max(at, goal - reach), goal + reach);
    at += (goal - at) * (1 - Math.exp(-dt * 9));
    if (Math.abs(goal - at) < 0.3) at = goal;
    paint();
    if (at !== goal) frame = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const measure = () => {
    const stops = [...root.querySelectorAll('[data-roll-stop]')]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.height > 0)
      .map((r) => ({
        x: r.left + r.width / 2,
        y: r.top + r.height / 2 + window.scrollY,
        // A box narrower than the object's own shape shrinks it, like object-fit: contain.
        size: Math.min(r.height, r.width / spec.aspect),
      }));
    const doc = document.documentElement;
    path = buildPath(
      stops,
      { width: doc.clientWidth, height: window.innerHeight },
      doc.scrollHeight - window.innerHeight,
    );
    largest = Math.max(1, ...stops.map((s) => s.size));
    const next = Math.round((largest * spec.frame) / spec.height);
    if (next !== css) {
      css = next;
      view.resize(css);
    }
    paint();
  };

  measure();
  root.dataset['roll'] = 'live';
  const resized = new ResizeObserver(measure);
  resized.observe(root);
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', measure);
  return () => {
    cancelAnimationFrame(frame);
    resized.disconnect();
    window.removeEventListener('scroll', wake);
    window.removeEventListener('resize', measure);
    root.dataset['roll'] = 'still';
    view.dispose();
  };
}

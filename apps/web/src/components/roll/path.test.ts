import { describe, expect, it } from 'vitest';

import { buildPath, poseAt, type Path, type Stop } from './path';

const VIEW = { width: 1440, height: 900 };
const STOPS: Stop[] = [
  { x: 720, y: 500, size: 600 },
  { x: 1100, y: 1300, size: 300 },
  { x: 300, y: 2600, size: 300 },
];
const path = (stops = STOPS, view = VIEW, max = 2200): Path => {
  const p = buildPath(stops, view, max);
  if (!p) throw new Error('no path');
  return p;
};

describe('scroll path', () => {
  it('starts at the first stop and ends upright on the last', () => {
    const p = path();
    expect(poseAt(p, 0)).toMatchObject({ x: 720, y: 500, size: 600, turn: 0, air: 0 });
    const end = poseAt(p, 2200);
    expect(end).toMatchObject({ x: 300, y: 2600, size: 300 });
    expect(Number.isInteger(end.turn)).toBe(true);
  });

  it('rests a whole number of turns in at the middle stop, rolling one way then back', () => {
    const p = path();
    const mid = poseAt(p, 1300 - 450);
    expect(mid.x).toBeCloseTo(1100);
    expect(mid.turn).toBeGreaterThanOrEqual(1);
    expect(mid.turn % 1).toBeCloseTo(0);
    expect(poseAt(p, 1500).turn).toBeLessThan(mid.turn);
  });

  it('keeps the object on screen all the way down', () => {
    const p = path();
    for (let s = 0; s <= 2200; s += 20) {
      const y = poseAt(p, s).y - s;
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(VIEW.height);
    }
  });

  it('gives stops at the foot of a short page their own stretch of scroll', () => {
    const p = path(
      [STOPS[0], { x: 1, y: 1500, size: 9 }, { x: 2, y: 1510, size: 9 }] as Stop[],
      VIEW,
      600,
    );
    expect(p.legs).toHaveLength(2);
    expect(poseAt(p, 600)).toMatchObject({ x: 2, y: 1510 });
  });

  it('rolls down the edge of a phone screen between stops', () => {
    const p = path(
      STOPS.map((s) => ({ ...s, x: 195 })),
      { width: 390, height: 844 },
    );
    expect(poseAt(p, 400).x).toBeGreaterThan(330);
  });

  it('stays put on a page that does not scroll', () => {
    expect(poseAt(path(STOPS, VIEW, 0), 0)).toMatchObject({ x: 720, turn: 0 });
    expect(buildPath([], VIEW, 0)).toBeNull();
  });
});

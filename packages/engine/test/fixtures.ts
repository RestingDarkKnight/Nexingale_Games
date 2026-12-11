/** Loads JSON fixtures written by oracle/verify_gdd.py --emit (architecture/07 §3). */
import { readFileSync } from 'node:fs';

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- typed JSON loader
export function loadOracleFixture<T>(name: string): T {
  const url = new URL(`../fixtures/oracle/${name}`, import.meta.url);
  return JSON.parse(readFileSync(url, 'utf8')) as T;
}

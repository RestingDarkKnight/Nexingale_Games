import { probability, Rng } from '@trading-arena/engine';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { addTrial, EMPTY_TALLY, labFor, type Rand } from './lab';
import { LabPanel } from './lab-panel';

/** Seeded uniform source for repeatable Monte Carlo checks. */
function seeded(seed: number): Rand {
  let x = seed >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 2 ** 32;
  };
}

describe('probability lab', () => {
  it('has a lab for the dice, card and urn templates, none for Bayes', () => {
    expect(labFor('T1', { s: 7 })).not.toBeNull();
    expect(labFor('T4', { category: 'heart' })).not.toBeNull();
    expect(labFor('T9', { red: 4, blue: 5, draw: 3, k: 1 })).not.toBeNull();
    expect(labFor('T5', { prevalencePct: 1, sensitivityPct: 90, fprPct: 5 })).toBeNull();
  });

  it('simulates each experiment close to the engine’s exact answer', () => {
    const rng = new Rng('11'.repeat(32), 'lab-test');
    const rounds = probability.drawRound(
      rng,
      Array<1 | 2 | 3 | 4>(40)
        .fill(1)
        .map((_, i) => ((i % 4) + 1) as 1 | 2 | 3 | 4),
      false,
    );
    let checked = 0;
    for (const q of rounds) {
      const lab = labFor(q.templateId, q.params);
      if (!lab) continue;
      const rand = seeded(42 + checked);
      let t = EMPTY_TALLY;
      const N = 20_000;
      for (let k = 0; k < N; k++) t = addTrial(t, lab.run(rand));
      const [n, d] = q.answer.split('/').map(Number);
      const exact = (n ?? 0) / (d ?? 1);
      const est = lab.mode === 'rate' ? t.hits / N : t.sum / N;
      const tol = lab.mode === 'rate' ? 0.02 : 0.05 * exact + 0.05;
      expect(Math.abs(est - exact), `${q.templateId} ${JSON.stringify(q.params)}`).toBeLessThan(
        tol,
      );
      checked++;
    }
    expect(checked).toBeGreaterThan(5);
  });

  it('the panel rolls and keeps a tally', () => {
    const lab = labFor('T1', { s: 7 });
    if (!lab) throw new Error('lab');
    render(<LabPanel lab={lab} rand={seeded(1)} />);
    fireEvent.click(screen.getByRole('button', { name: lab.action }));
    expect(screen.getByTestId('lab-shown').textContent).toMatch(/[⚀-⚅]{2}/u);
    fireEvent.click(screen.getByRole('button', { name: `${lab.action} ×100` }));
    expect(screen.getByTestId('lab-tally')).toHaveTextContent(/\d+\/101/);
  });
});

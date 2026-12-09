import { describe, expect, it } from 'vitest';

import { loadOracleFixture } from '../../../test/fixtures';
import { canonicalJson } from '../../core/hash';
import { cmp, eq, fromString, ONE, toString, ZERO } from '../../core/rational';
import { distractors } from './questions';
import { TEMPLATES, TEMPLATE_IDS, templatesAtLevel, type TemplateId } from './templates';

type TemplateFixture = Record<
  TemplateId,
  { params: Record<string, number | string>; answer: string }[]
>;
const fx = loadOracleFixture<TemplateFixture>('probability_templates.json');

describe.each(TEMPLATE_IDS)('template %s', (id) => {
  const t = TEMPLATES[id];

  it('covers exactly the oracle parameter space, and every closed form equals the brute force', () => {
    const expected = new Map(fx[id].map((e) => [canonicalJson(e.params), e.answer]));
    expect(t.params.length).toBe(expected.size);
    for (const p of t.params) {
      const key = canonicalJson(p);
      expect(expected.has(key), `${id} ${key} missing from oracle`).toBe(true);
      expect(toString(t.answer(p)), `${id} ${key}`).toBe(expected.get(key));
    }
  });

  it('has a usable prompt, a solution that states the answer, and 3 valid distractors for every instance', () => {
    for (const p of t.params) {
      const a = t.answer(p);
      expect(t.prompt(p).length).toBeGreaterThan(20);
      const shown = a.d === 1n ? `${a.n}` : `${a.n}/${a.d}`;
      expect(t.solution(p).join(' ')).toContain(shown);
      if (t.isProbability) expect(cmp(a, ZERO) >= 0 && cmp(a, ONE) <= 0).toBe(true);
      const ds = distractors(a, t.isProbability, t.misconceptions(p));
      expect(ds).toHaveLength(3);
      for (const d of ds) {
        expect(eq(d.value, a)).toBe(false);
        if (t.isProbability) expect(cmp(d.value, ZERO) >= 0 && cmp(d.value, ONE) <= 0).toBe(true);
        else expect(cmp(d.value, ZERO) > 0).toBe(true);
      }
      expect(new Set(ds.map((d) => toString(d.value))).size).toBe(3);
    }
  });
});

describe('GDD 02 §4 worked examples', () => {
  const cases: [TemplateId, Record<string, number | string>, string][] = [
    ['T1', { s: 8 }, '5/36'],
    ['T2', { n: 4 }, '671/1296'],
    ['T3', { event: 'die_six' }, '6/1'],
    ['T4', { category: 'ace' }, '1/221'],
    ['T5', { prevalencePct: 1, sensitivityPct: 90, fprPct: 5 }, '2/13'],
    ['T6', { faces: 6 }, '161/36'],
    ['T7', { hand: 'one_pair' }, '1098240/1'],
    ['T8', { n: 6 }, '31031/7776'],
    ['T9', { red: 5, blue: 7, draw: 4, k: 2 }, '14/33'],
    ['T10', { faces: 6 }, '17/4'],
    ['T11', { n: 6 }, '147/10'],
    ['T12', { children: 2, condition: 'at_least_one_boy' }, '1/3'],
  ];
  it.each(cases)('%s %j = %s', (id, params, answer) => {
    expect(toString(TEMPLATES[id].answer(params))).toBe(answer);
  });

  it('uses the GDD misconceptions for T2, T4 and T5', () => {
    const tags = (id: TemplateId, p: Record<string, number | string>) =>
      Object.fromEntries(TEMPLATES[id].misconceptions(p).map((m) => [m.tag, toString(m.value)]));
    expect(tags('T2', { n: 4 })['add_probabilities']).toBe('2/3');
    expect(tags('T4', { category: 'ace' })['with_replacement']).toBe(toString(fromString('1/169')));
    expect(
      tags('T5', { prevalencePct: 1, sensitivityPct: 90, fprPct: 5 })['sensitivity_as_answer'],
    ).toBe('9/10');
  });

  it('maps templates to levels as in the GDD table', () => {
    expect(templatesAtLevel(1)).toEqual(['T1', 'T2', 'T3', 'T4']);
    expect(templatesAtLevel(2)).toEqual(['T5', 'T6', 'T9', 'T12']);
    expect(templatesAtLevel(3)).toEqual(['T7', 'T8', 'T10']);
    expect(templatesAtLevel(4)).toEqual(['T11']);
  });
});

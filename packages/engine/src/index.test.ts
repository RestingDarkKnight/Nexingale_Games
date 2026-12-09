import { describe, expect, it } from 'vitest';

import { ENGINE_VERSION, GAME_IDS, MVP_GAME_IDS, isGameId } from './index';

describe('engine package scaffold', () => {
  it('exposes a semver engine version', () => {
    expect(ENGINE_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('lists the three MVP games among all game ids', () => {
    expect(MVP_GAME_IDS).toHaveLength(3);
    for (const id of MVP_GAME_IDS) expect(GAME_IDS).toContain(id);
  });

  it('narrows known game ids and rejects unknown ones', () => {
    expect(isGameId('make_me_a_market')).toBe(true);
    expect(isGameId('poker')).toBe(false);
  });
});

describe('registry', () => {
  it('registers Probability Arena under its game id', async () => {
    const { GAMES, IMPLEMENTED_GAME_IDS, isImplemented } = await import('./index');
    expect(IMPLEMENTED_GAME_IDS).toContain('probability_arena');
    expect(GAMES.probability_arena.id).toBe('probability_arena');
    expect(isImplemented('probability_arena')).toBe(true);
    expect(GAMES.make_me_a_market.id).toBe('make_me_a_market');
    expect(isImplemented('not_a_game')).toBe(false);
  });
});

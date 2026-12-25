import { riverRail as rr } from '@trading-arena/engine';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { gameById } from '@/lib/games';
import { markGuideSeen } from '@/lib/onboarding';

import { RiverRailGame, type RiverRailSaved } from './river-rail-game';
import { RiverRailScreen } from './river-rail-screen';
import { loadGame } from './save';

const SEED = '5b'.repeat(32);
const cfg = rr.defaultRiverRailConfig('easy', 2);

const action = (name: string) =>
  within(screen.getByRole('group', { name: 'Actions' })).getByRole('button', { name });
const confirm = (name: string) => {
  const all = screen.getAllByRole('button', { name });
  const b = all.find((x) => x.dataset['variant'] === 'primary');
  if (!b) throw new Error(`no ${name} button`);
  fireEvent.click(b);
};

describe('RiverRailGame (web)', () => {
  beforeEach(() => {
    localStorage.clear();
    window.scrollTo = vi.fn();
  });

  it('takes a loan, undoes it, and plays a whole game to a result', () => {
    const onFinish = vi.fn();
    const onSave = vi.fn();
    render(
      <RiverRailGame
        config={cfg}
        seed={SEED}
        now={() => 1}
        stepMs={0}
        onSave={onSave}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
        onFinish={onFinish}
      />,
    );
    fireEvent.click(action('Loan'));
    expect(screen.getByTestId('preview')).toHaveTextContent('You get ₹30');
    confirm('Loan');
    expect(screen.getByTestId('status')).toHaveTextContent('₹47');
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByTestId('status')).toHaveTextContent('₹17');

    let eras = 0;
    for (let guard = 0; guard < 160 && onFinish.mock.calls.length === 0; guard++) {
      const end = screen.queryByRole('button', { name: 'End turn' });
      const rail = screen.queryByRole('button', { name: 'Start the railway era' });
      if (rail) {
        expect(screen.getByRole('list', { name: 'River era points' })).toBeInTheDocument();
        eras++;
        fireEvent.click(rail);
      } else if (end) fireEvent.click(end);
      else {
        fireEvent.click(action('Pass'));
        confirm('Pass');
      }
    }
    expect(eras).toBe(1);
    expect(onFinish).toHaveBeenCalledTimes(1);
    const result = onFinish.mock.calls[0]?.[0] as rr.RiverRailResult;
    expect(screen.getByTestId('points')).toHaveTextContent(String(result.points));
    expect(onSave).toHaveBeenLastCalledWith(null);
    // A whole game of clicks: give slow CI machines room.
  }, 20_000);

  it('builds in a highlighted town', () => {
    let last: RiverRailSaved | null = null;
    render(
      <RiverRailGame
        config={cfg}
        seed={SEED}
        now={() => 1}
        stepMs={0}
        onSave={(s) => {
          last = s;
        }}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
        onFinish={vi.fn()}
      />,
    );
    fireEvent.click(action('Build'));
    const [town] = screen.getAllByRole('button', { name: /can build/ });
    if (!town) throw new Error('nowhere to build');
    fireEvent.click(town);
    if (!screen.queryByTestId('preview')) {
      const offer = screen
        .getAllByRole('button', { name: /income/ })
        .find((b) => !b.hasAttribute('disabled'));
      if (offer) fireEvent.click(offer);
    }
    confirm('Build');
    const saved = last as RiverRailSaved | null;
    const tiles = Object.values(saved?.session.state.table.tiles ?? {});
    expect(tiles.filter((x) => x.owner === rr.YOU)).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'End turn' })).toBeInTheDocument();
  });

  it('offers to continue an unfinished game', () => {
    const game = gameById('river_rail');
    if (!game) throw new Error('missing game');
    markGuideSeen('river_rail', 3);
    render(
      <MemoryRouter>
        <RiverRailScreen game={game} sessionOptions={{ seed: SEED, now: () => 1 }} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Start game' }));
    const skip = screen.queryByRole('button', { name: 'Skip' });
    if (skip) fireEvent.click(skip);
    fireEvent.click(action('Loan'));
    confirm('Loan');
    expect(loadGame()?.saved.seed).toBe(SEED);
    fireEvent.click(screen.getByRole('button', { name: 'Quit game' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByTestId('status')).toHaveTextContent('₹47');
  });

  it('plays on the map you pick', () => {
    const game = gameById('river_rail');
    if (!game) throw new Error('missing game');
    render(
      <MemoryRouter>
        <RiverRailScreen game={game} sessionOptions={{ seed: SEED, now: () => 1 }} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('radio', { name: /^South: Tamil Nadu/ }));
    fireEvent.click(screen.getByRole('button', { name: /^(Start game|New game|Play now)$/ }));
    expect(screen.getByRole('group', { name: 'Map of Tamil Nadu & Andhra' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Chennai, market town/ })).toBeInTheDocument();
  });
});

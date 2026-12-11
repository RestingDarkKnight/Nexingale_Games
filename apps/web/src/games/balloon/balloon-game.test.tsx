import { balloon, ms, startSession } from '@trading-arena/engine';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { gameById } from '@/lib/games';
import { loadProgress } from '@/lib/progress';

import { BalloonGame } from './balloon-game';
import { BalloonScreen } from './balloon-screen';
import { loadBalloon } from './local-progress';
import { useRemoteBalloon, type BalloonView } from './use-balloon';

const SEED = '5a'.repeat(32);
const maybeGame = gameById('balloon_pop');
if (!maybeGame) throw new Error('balloon game missing');
const game = maybeGame;

function setup() {
  let t = 3_000_000;
  const clock = { now: () => t, advance: (d: number) => (t += d) };
  render(
    <MemoryRouter>
      <BalloonScreen game={game} sessionOptions={{ seed: SEED, now: clock.now }} />
    </MemoryRouter>,
  );
  return clock;
}

const click = (name: RegExp | string) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

describe('Balloon Risk (web)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens in Public Mode and locks the basic balloon count once started', () => {
    const clock = setup();
    expect(screen.getByRole('heading', { level: 1, name: 'Balloon Pop' })).toBeInTheDocument();
    expect(screen.getByText('Public Mode')).toBeInTheDocument();
    const counts = screen.getByRole('radiogroup', { name: 'Balloons' });
    for (const n of ['5', '10', '15', '20'])
      expect(within(counts).getByRole('radio', { name: n })).toBeInTheDocument();
    fireEvent.click(within(counts).getByRole('radio', { name: '5' }));
    click(/Start game/);
    expect(screen.getByTestId('balloon-status')).toHaveTextContent('Balloon 1 of 5');
    expect(screen.queryByRole('radiogroup', { name: 'Balloons' })).toBeNull();
    expect(screen.getByText(/Practice: not verified/)).toBeInTheDocument();
    clock.advance(500);
    const pops = startSession(
      balloon.balloonPop,
      balloon.presetConfig({ mode: 'basic', difficulty: 'normal', balloons: 5, timer: 'relaxed' }),
      SEED,
      ms(3_000_000),
    ).state.popPoints;
    // pump once if it survives, then bank
    click(/Pump/);
    clock.advance(500);
    if ((pops[0] ?? 0) > 1) {
      expect(screen.getByTestId('at-risk').textContent).toContain('10');
      click(/Bank 10/);
    }
    expect(screen.getByTestId('balloon-status')).toHaveTextContent('Balloon 2 of 5');
  });

  it('plays a full basic session to the results screen and records XP', () => {
    const clock = setup();
    fireEvent.click(
      within(screen.getByRole('radiogroup', { name: 'Balloons' })).getByRole('radio', {
        name: '5',
      }),
    );
    click(/Start game/);
    for (let i = 0; i < 5; i++) {
      clock.advance(300);
      click(/Bank 0/);
    }
    expect(screen.getByTestId('final-score')).toHaveTextContent('0');
    expect(screen.getByTestId('survived')).toHaveTextContent('5/5');
    expect(screen.getByTestId('banking-rate')).toHaveTextContent('100.0%');
    expect(screen.getByTestId('total-pumps')).toHaveTextContent('0');
    expect(screen.getByTestId('rewards')).toHaveTextContent('+5 XP'); // DQS 0 earns only the floor
    expect(loadProgress().games['balloon_pop']?.plays).toBe(1);
    expect(loadBalloon().sessionsByDay).not.toEqual({});
  });

  it("Trader's Balloon shows 01/18, the act card, and cannot change the count", () => {
    const clock = setup();
    click(/Switch to Trader Mode/);
    expect(screen.getByRole('heading', { level: 1, name: 'Trader Mode' })).toBeInTheDocument();
    expect(screen.getByText('18 balloons. Every decision counts.')).toBeInTheDocument();
    // Switching does not start a round.
    expect(screen.queryByTestId('balloon-status')).toBeNull();
    expect(screen.queryByRole('radiogroup', { name: 'Balloons' })).toBeNull();
    click(/Start Trader Challenge/);
    expect(screen.getByTestId('balloon-status')).toHaveTextContent('BALLOON 01/18 · ACT I');
    expect(screen.getByTestId('act-card')).toHaveTextContent('Memoryless');
    clock.advance(400);
    click(/Bank 0/);
    expect(screen.getByTestId('balloon-status')).toHaveTextContent('BALLOON 02/18');
  });

  it('a full trader session ends on the tear sheet with 18 balloons of reasoning', () => {
    const clock = setup();
    click(/Switch to Trader Mode/);
    click(/Start Trader Challenge/);
    for (let i = 0; i < 18; i++) {
      clock.advance(300);
      fireEvent.keyDown(window, { key: 'Enter' });
    }
    expect(screen.getByTestId('dqs')).toHaveTextContent('0.0%');
    expect(screen.getByTestId('risk-bias')).toHaveTextContent('Too cautious');
    expect(screen.getByTestId('waterfall')).toBeInTheDocument();
    expect(screen.getByText(/Show the reasoning/)).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(18);
  });

  it('switches back to Public Mode and keeps separate bests per mode', () => {
    localStorage.setItem(
      'ta.balloon.v1',
      JSON.stringify({ bests: { 'basic:normal:10': 140, 'trader:dqs': 0.625 } }),
    );
    setup();
    expect(screen.getByText('140')).toBeInTheDocument();
    click(/Switch to Trader Mode/);
    expect(screen.getByText('62.5%')).toBeInTheDocument();
    expect(screen.queryByText('140')).toBeNull();
    click(/Back to Public Mode/);
    expect(screen.getByRole('heading', { level: 1, name: 'Balloon Pop' })).toBeInTheDocument();
  });

  it('timed mode banks the balloon when the countdown runs out', () => {
    const clock = setup();
    fireEvent.click(
      within(screen.getByRole('radiogroup', { name: 'Timer' })).getByRole('radio', { name: '3s' }),
    );
    click(/Start game/);
    expect(screen.getByRole('timer')).toBeInTheDocument();
    act(() => {
      clock.advance(3_000 + 300 + 1_000 + 6_000 + 10);
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByTestId('balloon-status')).toHaveTextContent('Balloon 2 of');
    expect(screen.getByTestId('announce')).toHaveTextContent('Time up: banked 0 points');
  });

  it('coach mode shows the burst chance and EV, only in practice', () => {
    setup();
    click(/Switch to Trader Mode/);
    fireEvent.click(screen.getByRole('checkbox'));
    click(/Start Trader Challenge/);
    expect(screen.getByTestId('coach')).toHaveTextContent('10.0%');
  });
});

describe('remote referee client', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('plays through the API: server view, seq numbers, server-verified label', async () => {
    const cfg = balloon.presetConfig({
      mode: 'basic',
      difficulty: 'easy',
      balloons: 5,
      timer: 'relaxed',
    });
    const s0 = startSession(balloon.balloonPop, cfg, SEED, ms(1_000));
    const view0: BalloonView = balloon.balloonPop.view(cfg, s0.state);
    const calls: { url: string; body: unknown; player: string | null }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string, init: RequestInit) => {
        const body = init.body ? (JSON.parse(init.body as string) as unknown) : undefined;
        calls.push({
          url,
          body,
          player: (init.headers as Record<string, string>)['x-player-id'] ?? null,
        });
        const json = url.endsWith('/v1/balloon/sessions')
          ? { sessionId: 'abc', view: view0, serverTime: 1_000 }
          : { ok: true, view: { ...view0, j: 1 }, serverTime: 1_200 };
        return Promise.resolve(new Response(JSON.stringify(json), { status: 200 }));
      }),
    );
    function Harness() {
      const play = useRemoteBalloon(PRESET, 'https://api.example.test');
      return <BalloonGame play={play} award={null} onExit={vi.fn()} onPlayAgain={vi.fn()} />;
    }
    render(<Harness />);
    await waitFor(() => {
      expect(screen.getByTestId('balloon-status')).toHaveTextContent('Balloon 1 of 5');
    });
    expect(screen.getByText('Server-verified')).toBeInTheDocument();
    click(/Bank 0/);
    await waitFor(() => {
      expect(screen.getByTestId('balloon-status')).toHaveTextContent('Balloon 2 of 5');
    });
    expect(calls[0]?.body).toEqual({ preset: PRESET });
    expect(calls[1]?.url).toBe('https://api.example.test/v1/sessions/abc/actions');
    expect(calls[1]?.body).toEqual({ seq: 1, action: { type: 'bank', j: 0 } });
    expect(calls[1]?.player).toMatch(/^web_[0-9a-f]{24}$/);
  });
});

const PRESET = { mode: 'basic', difficulty: 'easy', balloons: 5, timer: 'relaxed' } as const;

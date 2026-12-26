/** Component sheet: every core component on one page, for design review (route /kit). */
import { Flame, Trophy, Zap } from 'lucide-react';
import { useState } from 'react';

import { GoalRing } from '@/components/fx/goal-ring';
import { SpotlightCard } from '@/components/fx/spotlight-card';
import { GamePreview } from '@/components/previews/previews';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eyebrow, Kbd, Panel, Stat } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';

export function KitPage() {
  const [side, setSide] = useState<'bid' | 'ask' | 'pass'>('bid');
  return (
    <div className="space-y-4 pt-6 pb-28">
      <div>
        <Eyebrow>Design system</Eyebrow>
        <h1 className="mt-1 text-2xl font-semibold">Core components</h1>
      </div>

      <Panel aria-label="Buttons">
        <Eyebrow>Buttons</Eyebrow>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="primary">Play now</Button>
          <Button>Rules</Button>
          <Button variant="ghost">Skip</Button>
        </div>
        <div className="mt-2 flex gap-2">
          <Button variant="bid" className="flex-1">
            Buy 34.0
          </Button>
          <Button variant="ask" className="flex-1">
            Sell 36.0
          </Button>
        </div>
      </Panel>

      <Panel aria-label="Inputs">
        <Eyebrow>Inputs</Eyebrow>
        <Segmented
          label="Side"
          className="mt-3"
          options={[
            { value: 'bid', label: 'Bid' },
            { value: 'ask', label: 'Ask' },
            { value: 'pass', label: 'Pass' },
          ]}
          value={side}
          onChange={setSide}
        />
        <div className="mt-3 flex gap-2">
          <Input aria-label="Answer" placeholder="5/36 or 13.9%" defaultValue="" />
          <Button variant="primary" size="lg">
            Submit
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted">
          Press <Kbd>Enter</Kbd> to submit
        </p>
      </Panel>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Streak">
          <span className="inline-flex items-center gap-1">
            <Flame className="h-4 w-4 text-warn" />4
          </span>
        </Stat>
        <Stat label="P&L" tone="bid">
          +12.5
        </Stat>
        <Stat label="Edge" tone="ask">
          -0.8
        </Stat>
      </div>

      <Panel aria-label="Rings" className="flex items-center gap-4">
        <div className="relative grid place-items-center">
          <GoalRing done={2} goal={3} size={72} />
          <span className="num absolute text-lg font-semibold">2/3</span>
        </div>
        <div>
          <Eyebrow>Today</Eyebrow>
          <p className="mt-1 font-medium">One more round keeps your streak.</p>
          <p className="mt-1 flex items-center gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-accent" /> 140 XP
            </span>
            <span className="inline-flex items-center gap-1">
              <Trophy className="h-3.5 w-3.5 text-warn" /> Lv 3
            </span>
          </p>
        </div>
      </Panel>

      <SpotlightCard aria-label="Game card" className="p-3">
        <div className="h-28 overflow-hidden rounded-xl border border-line">
          <GamePreview id="make_me_a_market" />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div>
            <p className="font-semibold">Make Me a Market</p>
            <p className="text-xs text-muted">Quote a bid and ask on a hidden sum.</p>
          </div>
          <Button variant="primary" size="sm">
            Play
          </Button>
        </div>
      </SpotlightCard>
    </div>
  );
}

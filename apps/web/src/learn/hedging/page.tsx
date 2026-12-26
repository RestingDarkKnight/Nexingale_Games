/** /learn/hedging */
import type { SceneLoader } from '@/journeys/scroll-story';

import { SubjectFrame } from '../subject-frame';
import { RiskDesk } from './desk';
import { DeepHedgeReplay } from './replay';
import { HEDGE_REST, type HedgeParams } from './space';
import { HEDGE_STAGES } from './stages';

const load: SceneLoader<HedgeParams> = async () => {
  const { HedgeScene } = await import('./scene');
  return (canvas, palette) => new HedgeScene(canvas, palette);
};

export function HedgingPage() {
  return (
    <SubjectFrame
      id="hedging"
      title={
        <>
          The art of <span className="text-accent">not losing</span>
        </>
      }
      lead="A hedge is a second bet that pays when your first one hurts. Twelve stages, from one worried owner to a hedge that teaches itself."
      stages={HEDGE_STAGES}
      rest={HEDGE_REST}
      load={load}
      desk={{
        title: 'Run the risky desk',
        lead: 'Now trades cost money and prices can jump. Set a plan, then ask for the world that breaks it.',
        sources: [
          { id: 'natenberg', at: 'ch. 8, 17, 23' },
          { id: 'hull', at: '19.10, 19.11' },
          { id: 'incomplete', at: 'section 1' },
        ],
        body: <RiskDesk />,
      }}
      replay={{
        title: 'Replay: Deep Hedging',
        lead: 'In 2018 four researchers let a neural network find its own hedge. Run a small version here and see when it beats the textbook.',
        sources: [
          { id: 'deep-hedging', at: 'sections 4, 5' },
          { id: 'hilpisch-rl', at: 'ch. 7' },
        ],
        body: <DeepHedgeReplay />,
      }}
    />
  );
}

/** /learn/volatility */
import type { SceneLoader } from '@/journeys/scroll-story';

import { SubjectFrame } from '../subject-frame';
import { RoughReplay } from './replay';
import { VOL_REST, type VolParams } from './space';
import { VOL_STAGES } from './stages';
import { SurfaceDesk } from './surface-desk';

const load: SceneLoader<VolParams> = async () => {
  const { VolScene } = await import('./scene');
  return (canvas, palette) => new VolScene(canvas, palette);
};

export function VolatilityPage() {
  return (
    <SubjectFrame
      id="volatility"
      title={
        <>
          How rough is <span className="text-accent">the ride</span>?
        </>
      }
      lead="Volatility is how much a price jumps around. Twelve stages, from two bumpy rides to a surface that leans with fear."
      stages={VOL_STAGES}
      rest={VOL_REST}
      load={load}
      desk={{
        title: 'Bend the surface',
        lead: 'Four controls, one model, and every option repriced as you move them.',
        sources: [
          { id: 'rough', at: '1.3' },
          { id: 'signatures', at: 'section 5' },
          { id: 'natenberg', at: 'ch. 24' },
        ],
        body: <SurfaceDesk />,
      }}
      replay={{
        title: 'Replay: Volatility is Rough',
        lead: 'In 2014 three researchers measured how jagged volatility really is. Repeat their test on a series you have never seen.',
        sources: [{ id: 'rough', at: 'sections 2, 5' }],
        body: <RoughReplay />,
      }}
    />
  );
}

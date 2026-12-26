/** /journeys/market-maker */
import { BrandRow } from '@/brands/brand-mark';

import { JourneyFrame } from '../journey-frame';
import type { SceneLoader } from '../scroll-story';
import { MakerDesk } from './desk';
import { MakerFirms } from './firms';
import { MAKER_REST, type MakerParams } from './space';
import { MAKER_CHECKS, MAKER_STAGES } from './stages';
import { MAKER_WORKINGS } from './working';

const load: SceneLoader<MakerParams> = async () => {
  const { MakerScene } = await import('./scene');
  return (canvas, palette) => new MakerScene(canvas, palette);
};

export function MakerJourneyPage() {
  return (
    <JourneyFrame
      id="market-maker"
      name="Inside a market maker"
      title={
        <>
          Inside a <span className="text-accent">market maker</span>
        </>
      }
      lead="Show two prices to strangers all day and live off the gap. Learn how wide to quote, what to do with the leftovers, and who you should be afraid of. Then set the quotes yourself."
      stages={MAKER_STAGES}
      rest={MAKER_REST}
      load={load}
      brands={
        <BrandRow
          label="Some of the firms that do this for a living"
          ids={['jane', 'citadel', 'optiver', 'imc', 'susquehanna', 'graviton']}
        />
      }
      real={{
        title: 'Who does this',
        lead: 'Real firms that quote two prices all day. They trade mostly with their own money.',
        body: <MakerFirms />,
      }}
      desk={{
        title: 'Run the stall',
        lead: 'Eight positions. Each time, read what you hold and choose how far to quote on each side.',
        body: <MakerDesk />,
      }}
      workings={MAKER_WORKINGS}
      checks={MAKER_CHECKS}
      next={[
        { to: '/play/make_me_a_market', label: 'Make Me a Market', kind: 'Game' },
        {
          to: '/prep/research/avellaneda-stoikov',
          label: 'High-frequency trading in a limit order book',
          kind: 'Paper',
        },
        { to: '/journeys/order-life', label: 'Life of an order', kind: 'Journey' },
      ]}
      note="Every number is computed on this page. The quoting rule and its settings are Avellaneda and Stoikov’s: a ₹100 share that usually moves ₹2 a day, one share a trade. Informed callers, fees and the crash are made up to show the idea. Not trading advice."
    />
  );
}

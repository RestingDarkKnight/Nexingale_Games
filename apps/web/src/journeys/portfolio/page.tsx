/** /journeys/portfolio */
import { BrandRow } from '@/brands/brand-mark';

import { JourneyFrame } from '../journey-frame';
import type { SceneLoader } from '../scroll-story';
import { FolioDesk } from './desk';
import { FolioInside } from './inside';
import { HOLDINGS } from './maths';
import { FOLIO_REST, type FolioParams } from './space';
import { FOLIO_CHECKS, FOLIO_STAGES } from './stages';
import { FOLIO_WORKINGS } from './working';

const load: SceneLoader<FolioParams> = async () => {
  const { FolioScene } = await import('./scene');
  return (canvas, palette) => new FolioScene(canvas, palette);
};

export function FolioJourneyPage() {
  return (
    <JourneyFrame
      id="portfolio"
      name="Building a portfolio"
      title={
        <>
          Building <span className="text-accent">a portfolio</span>
        </>
      }
      lead="Start with one holding and add friends that disagree with it. Find the best mix, learn why you should not trust it, and decide how much of your money belongs in it."
      stages={FOLIO_STAGES}
      rest={FOLIO_REST}
      load={load}
      brands={
        <BrandRow
          label="Names you could find inside a portfolio"
          ids={['hdfc', 'icici', 'airtel', 'ather', 'airbus', 'embassy']}
        />
      }
      real={{
        title: 'What is inside',
        lead: 'The six holdings are baskets. Here are real names of the kind you would find in each.',
        body: <FolioInside names={HOLDINGS.map((h) => h.name)} />,
      }}
      desk={{
        title: 'Put money down',
        lead: 'Eight bets. Some are good, some are not. Choose how much of your money each one deserves.',
        body: <FolioDesk />,
      }}
      workings={FOLIO_WORKINGS}
      checks={FOLIO_CHECKS}
      next={[
        { to: '/desk/puzzles/kelly-sixty', label: 'A coin that lands heads 60%', kind: 'Puzzle' },
        { to: '/journeys/option-price', label: 'Coin flip to option price', kind: 'Journey' },
        { to: '/journeys/market-maker', label: 'Inside a market maker', kind: 'Journey' },
      ]}
      note="Every number is computed on this page. The six holdings, their returns and their correlations are made up to look plausible. They are not forecasts, and the panic table is an example. This is not investment advice."
    />
  );
}

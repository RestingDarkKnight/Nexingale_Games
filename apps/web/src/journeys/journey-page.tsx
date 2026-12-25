/** /journeys/option-price: the first scroll story, then the hedging desk and five checks. */
import { ArrowDown, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';

import { CheckCard } from '@/pages/prep/research-page';

import { REST } from './blend';
import { OPTION_CHECKS_ID } from './catalog';
import { HedgeDesk } from './hedge-desk';
import { OPTION_CHECKS, STAGES } from './option-stages';
import { ScrollStory, StageIndex, type SceneLoader } from './scroll-story';
import type { SceneParams } from './blend';

const load: SceneLoader<SceneParams> = async () => {
  const { OptionScene } = await import('./scene');
  return (canvas, palette) => new OptionScene(canvas, palette);
};

export function OptionJourneyPage() {
  return (
    <article aria-label="Coin flip to option price">
      <header className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6 sm:pt-10 lg:px-10">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Dashboard
        </Link>
        <h1 className="display mt-5 max-w-3xl text-5xl sm:text-7xl">
          From coin flip to <span className="text-accent">option price</span>
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
          One option, {STAGES.length} stages, one 3D space. Scroll to move through it, then run the
          desk yourself.
        </p>
        <p className="mt-5 flex items-center gap-2 text-sm text-muted">
          <ArrowDown className="h-4 w-4 text-accent" aria-hidden /> Scroll
        </p>
      </header>

      <ScrollStory stages={STAGES} rest={REST} load={load}>
        {(goTo) => (
          <div className="relative border-t border-line">
            <div className="mx-auto max-w-6xl px-4 pt-14 pb-28 sm:px-6 md:pb-16 lg:px-10">
              <section id="stage-desk" aria-label="Hedging desk">
                <h2 className="display text-4xl sm:text-5xl">Run the desk</h2>
                <p className="mt-3 mb-6 max-w-xl text-[15px] leading-relaxed text-muted">
                  You sold 100 three-month calls. Hold the right number of shares and the risk
                  nearly disappears.
                </p>
                <HedgeDesk />
              </section>

              <section id="stage-checks" aria-label="Check yourself" className="mt-20">
                <h2 className="display text-4xl">Check yourself</h2>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {OPTION_CHECKS.map((c, n) => (
                    <CheckCard key={c.prompt} paperId={OPTION_CHECKS_ID} index={n} c={c} />
                  ))}
                </div>
              </section>

              <div className="mt-20">
                <StageIndex stages={STAGES} goTo={goTo} />
              </div>

              <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted">
                Every number is computed on this page from the formulas shown. These are teaching
                models: zero interest rates, no dividends, constant volatility unless you change it.
                Not trading advice.
              </p>
            </div>
          </div>
        )}
      </ScrollStory>
    </article>
  );
}

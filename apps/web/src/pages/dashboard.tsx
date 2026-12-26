/**
 * Home (Arcade redesign, 26 Dec 2026): the learning side of the app. One giant headline with the coin in
 * front, then lilac and night sections with ruled lists. Games have their own section at /games
 * (Pravir, 25 Dec); level and achievements live on the profile. Every number comes from this device.
 */
import { useState } from 'react';
import { Link } from 'react-router';

import coin from '@/assets/coin.webp';
import { buttonVariants } from '@/components/ui/button';
import { RuledList, RuledRow } from '@/components/ui/ruled-list';
import { pickGreeting } from '@/content/greetings';
import { CODE_PROBLEMS } from '@/desk/code-problems';
import { LESSONS } from '@/desk/lessons';
import { PUZZLES } from '@/desk/puzzles';
import { useDesk } from '@/desk/store';
import { JOURNEYS, JOURNEY_FACTS, OPTION_CHECKS_ID } from '@/journeys/catalog';
import { PlannedJourneys, QuestionLinks } from '@/journeys/journeys-hub';
import { BRAND } from '@/lib/brand';
import { useResearch } from '@/research/store';

export function DashboardPage() {
  return (
    <>
      <Hero />
      <PlannedJourneys />
      <Track />
      <QuestionLinks />
    </>
  );
}

function Hero() {
  // A new greeting each visit (Pravir, 11 Dec 2026); fixed for the life of the page.
  const [hello] = useState(() => pickGreeting(new Date()));
  const { research } = useResearch();
  const solved = research.solved[OPTION_CHECKS_ID]?.length ?? 0;
  const live = JOURNEYS[0];
  return (
    <section
      aria-label="Journeys"
      data-tour="journeys"
      className="relative flex min-h-[calc(100svh-7.5rem)] flex-col justify-between overflow-hidden px-4 pb-6 md:min-h-[max(calc(100svh-4.5rem),42vw)] md:px-[3.6%] md:pb-12"
    >
      <Beam />
      <div className="relative">
        <h1
          aria-label={BRAND.name}
          className="display text-[22.5vw] leading-[0.92] whitespace-nowrap md:text-[12.7vw]"
        >
          {BRAND.name.slice(0, 5)}
          <br className="md:hidden" />
          {BRAND.name.slice(5)}
        </h1>
        <div className="mt-6 hidden justify-between md:flex">
          <p className="text-lg">({hello})</p>
          <p className="num text-right text-[13px] leading-snug text-muted uppercase">
            Journey 01
            <br />
            {JOURNEY_FACTS.stages} stages, 1 game
            <br />
            {solved} of {JOURNEY_FACTS.checks} checks
          </p>
        </div>
      </div>
      <img
        src={coin}
        alt=""
        width={1100}
        height={1059}
        className="relative mx-auto -mt-[7vw] w-[min(82vw,44svh)] animate-[settle_900ms_var(--ease-out-soft)] md:absolute md:bottom-8 md:left-1/2 md:mt-0 md:-ml-[min(25vw,40svh)] md:w-[min(50vw,80svh)]"
      />
      {live?.to && (
        <div className="relative mt-5 flex flex-col gap-5 md:mt-0 md:flex-row md:items-end md:justify-between">
          <p className="text-xl leading-tight md:max-w-[24%] md:text-2xl">
            {live.name}. {live.blurb}
          </p>
          <Link
            to={live.to}
            aria-label={`Open journey: ${live.name}`}
            className={buttonVariants({
              variant: 'primary',
              size: 'lg',
              className: 'h-14 text-lg md:h-12 md:text-base',
            })}
          >
            Open journey
          </Link>
        </div>
      )}
    </section>
  );
}

/** Light falling across the floor behind the object. */
function Beam() {
  return (
    <div aria-hidden className="absolute inset-0 blur-[10px]">
      <div className="absolute inset-0 bg-[#25184d] [clip-path:polygon(56%_40%,100%_56%,100%_84%,30%_101%,8%_101%,56%_80%)]" />
    </div>
  );
}

/** The interview-prep track: the Desk ladder, counted together and by part. */
function Track() {
  const { desk } = useDesk();
  const solved = PUZZLES.filter((p) => desk.puzzles[p.id] === 'solved').length;
  const lessons = LESSONS.filter((l) => desk.lessons[l.id]).length;
  const code = CODE_PROBLEMS.filter((c) => desk.code[c.id]).length;
  const nextPuzzle = [...PUZZLES]
    .sort((a, b) => a.level - b.level)
    .find((p) => desk.puzzles[p.id] !== 'solved');
  const rows = [
    { label: 'Puzzles', n: solved, of: PUZZLES.length, to: '/desk/puzzles' },
    { label: 'Lessons', n: lessons, of: LESSONS.length, to: '/desk/learn' },
    { label: 'Code', n: code, of: CODE_PROBLEMS.length, to: '/desk/code' },
  ];
  const total = PUZZLES.length + LESSONS.length + CODE_PROBLEMS.length;
  return (
    <section
      aria-label="Your track"
      className="grid gap-10 px-4 py-12 md:min-h-[38rem] md:grid-cols-2 md:gap-14 md:px-[3.6%] md:py-14"
    >
      <div className="flex flex-col justify-between gap-8">
        <h2 className="text-xl md:text-2xl">Your interview prep track</h2>
        <p className="display text-[25vw] leading-[0.92] whitespace-nowrap md:text-[14vw]">
          {solved + lessons + code}/{total}
        </p>
      </div>
      <div className="flex flex-col justify-end gap-7">
        <RuledList>
          {rows.map((r, i) => (
            <RuledRow key={r.label} n={i + 1} to={r.to} meta={`${r.n}/${r.of}`}>
              {r.label}
            </RuledRow>
          ))}
        </RuledList>
        {nextPuzzle && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-lg text-muted">Next puzzle: {nextPuzzle.title}</p>
            <Link
              to={`/desk/puzzles/${nextPuzzle.id}`}
              aria-label={`Solve ${nextPuzzle.title}`}
              className={buttonVariants({ variant: 'primary', size: 'lg' })}
            >
              Solve it
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Platform tour copy. One stop per main section (keyed by the section ids in the nav registry, so
 * a new section is a type error until it has a stop) plus a few in-page anchors.
 * A stop the device has not seen is shown on the next visit to Home, so new sections get toured.
 */
import type { SectionId } from '@/components/shell/tab-bar';

export interface TourStop {
  readonly title: string;
  readonly text: string;
}

/** In-page anchors (`data-tour="…"`), toured before the sections. */
export const TOUR_ANCHORS = {
  journeys: { title: 'Journeys', text: 'Scroll through one idea in 3D.' },
  goal: { title: 'Streak', text: '3 rounds a day keeps it alive.' },
} as const satisfies Record<string, TourStop>;

export const TOUR_SECTIONS: Record<SectionId, TourStop> = {
  prep: { title: 'Prep', text: 'Interview drills, puzzles and code.' },
  play: { title: 'Games', text: 'Every game in one place.' },
  daily: { title: 'Daily', text: 'New puzzles every day.' },
  boards: { title: 'Boards', text: 'Your best scores.' },
  me: { title: 'Profile', text: 'Level, streak and bests.' },
};

export const TOUR_TEXT = {
  welcome: 'Quick tour',
  next: 'Next',
  back: 'Back',
  done: 'Got it',
  skip: 'Skip',
  newHere: 'New',
  replay: 'Replay tour',
} as const;

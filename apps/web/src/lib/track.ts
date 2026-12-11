import { useSearchParams } from 'react-router';

import type { Track } from './games';

export const TRACK_KEY = 'ta.track.v1';

export function savedTrack(): Track {
  try {
    return localStorage.getItem(TRACK_KEY) === 'prep' ? 'prep' : 'play';
  } catch {
    return 'play';
  }
}

/** The Play/Prep tab: from ?track= if given, else the last one used (Play for first visits). */
export function useTrack(): [Track, (t: Track) => void] {
  const [params, setParams] = useSearchParams();
  const q = params.get('track');
  const track: Track = q === 'play' || q === 'prep' ? q : savedTrack();
  const set = (t: Track) => {
    try {
      localStorage.setItem(TRACK_KEY, t);
    } catch {
      // Private mode: the tab still switches for this visit.
    }
    setParams({ track: t }, { replace: true });
  };
  return [track, set];
}

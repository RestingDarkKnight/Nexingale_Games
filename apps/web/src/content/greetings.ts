/**
 * Dashboard greetings (Pravir, 11 Dec 2026): a different one each visit, like a friend at the desk.
 * Copy rulebook: four words at most. Time-of-day lines join the general pool in their hours.
 */
const ANYTIME = [
  "What's brewing?",
  "What's up?",
  'Ready to play?',
  'Back for more?',
  'Feeling lucky?',
  'Sharpen up',
  'Your move',
  'Markets are open',
  'Odds look good',
  'Think in edges',
  "Let's find alpha",
  'Quote me a market',
  'Nice to see you',
  'Pick a game',
] as const;

const MORNING = [
  'Good morning',
  'Rise and trade',
  'Coffee and odds?',
  'Fresh day, fresh odds',
] as const;
const AFTERNOON = ['Good afternoon', 'Lunch break round?', 'Midday markets'] as const;
const EVENING = [
  'Good evening',
  'Evening session',
  'One more round?',
  'After-hours practice',
] as const;
const LATE = ['Burning midnight oil?', 'Night owl mode', 'Late-night quant?'] as const;

export function greetingsFor(hour: number): readonly string[] {
  const timed =
    hour < 5 ? LATE : hour < 12 ? MORNING : hour < 17 ? AFTERNOON : hour < 22 ? EVENING : LATE;
  return [...ANYTIME, ...timed];
}

const LAST_KEY = 'nexingale.greeting.last';

/** A random greeting for this hour, never the same as last visit's. */
export function pickGreeting(now: Date, rand: () => number = Math.random): string {
  const pool = greetingsFor(now.getHours());
  let last: string | null = null;
  try {
    last = localStorage.getItem(LAST_KEY);
  } catch {
    // storage blocked: any pick is fine
  }
  const choices = pool.filter((g) => g !== last);
  const pick = choices[Math.floor(rand() * choices.length)] ?? pool[0] ?? 'Hello';
  try {
    localStorage.setItem(LAST_KEY, pick);
  } catch {
    // storage blocked
  }
  return pick;
}

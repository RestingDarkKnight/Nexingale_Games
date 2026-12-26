/**
 * Per-question play log on this device, so difficulty can be tuned from real play later
 * (e.g. which Mental Math levels and types players get right, and how fast). Capped; oldest go first.
 * When accounts exist this is what gets uploaded.
 */
export const QUESTION_LOG_KEY = 'ta.qlog.v1';
export const QUESTION_LOG_CAP = 5000;

export interface QuestionLogEntry {
  readonly game: string;
  /** ISO time the round finished. */
  readonly at: string;
  /** Mode or level label of the round, e.g. "mix". */
  readonly mode: string;
  /** Question kind (e.g. "mul", "pct"). */
  readonly kind: string;
  readonly level: number;
  readonly outcome: 'correct' | 'wrong' | 'skip';
  readonly ms: number;
}

export function readQuestionLog(): QuestionLogEntry[] {
  try {
    const raw = localStorage.getItem(QUESTION_LOG_KEY);
    const xs: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(xs) ? (xs as QuestionLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function logQuestions(entries: readonly QuestionLogEntry[]) {
  if (entries.length === 0) return;
  const all = [...readQuestionLog(), ...entries].slice(-QUESTION_LOG_CAP);
  try {
    localStorage.setItem(QUESTION_LOG_KEY, JSON.stringify(all));
  } catch {
    // Storage full or private mode: the round still counts, the log just misses it.
  }
}

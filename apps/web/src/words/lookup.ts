/** Finding what a selected word means here: which entry, and which of its meanings fits the place. */
import { GLOSSARY, type Entry, type Topic } from './glossary';

export const MAX_LENGTH = 48;
const MAX_WORDS = 5;

/** Lower case, plain quotes and dashes, no punctuation at the ends. */
export function clean(raw: string): string {
  return raw
    .normalize('NFC')
    .toLowerCase()
    .replace(/[–—−]/g, '-')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
    .replace(/'s$/, '');
}

/** A selection worth explaining: a word or a short phrase, with a letter in it. */
export function isWordy(raw: string): boolean {
  const s = clean(raw);
  return (
    s.length > 0 &&
    raw.trim().length <= MAX_LENGTH &&
    s.split(' ').length <= MAX_WORDS &&
    /\p{L}/u.test(s)
  );
}

const FORMS = new Map<string, Entry>();
for (const e of GLOSSARY)
  for (const w of [e.word, ...(e.also ?? [])]) {
    const k = clean(w);
    if (!FORMS.has(k)) FORMS.set(k, e);
  }

/** The word itself, then its likely base forms: hedges, hedging, hedged, volatilities. */
function forms(w: string): string[] {
  const out = [w];
  if (w.endsWith('ies')) out.push(`${w.slice(0, -3)}y`);
  if (w.endsWith('es')) out.push(w.slice(0, -2));
  if (w.endsWith('s') && !w.endsWith('ss')) out.push(w.slice(0, -1));
  if (w.endsWith('ing')) out.push(w.slice(0, -3), `${w.slice(0, -3)}e`);
  if (w.endsWith('ed')) out.push(w.slice(0, -2), w.slice(0, -1));
  return out.filter((x) => x.length > 0);
}

function find(word: string): Entry | undefined {
  for (const f of forms(word)) {
    const e = FORMS.get(f);
    if (e) return e;
  }
  return undefined;
}

export interface Place {
  /** The sentence around the selection. */
  readonly sentence: string;
  /** Where in the sentence the selection starts. */
  readonly at: number;
  readonly topic?: Topic | undefined;
}

/**
 * The entry for a selection. A longer phrase in the sentence that contains the selected word wins:
 * selecting "implied" inside "implied volatility" explains the phrase.
 */
export function findEntry(raw: string, place: Place): Entry | undefined {
  const word = clean(raw);
  const text = place.sentence.toLowerCase().replace(/[–—−]/g, '-');
  const end = place.at + raw.length;
  let best: { entry: Entry; length: number } | undefined;
  for (const [form, entry] of FORMS) {
    if (!form.includes(' ') || form.length <= Math.max(word.length, best?.length ?? 0)) continue;
    for (let i = text.indexOf(form); i >= 0; i = text.indexOf(form, i + 1))
      if (i <= place.at && i + form.length >= end - 1) best = { entry, length: form.length };
  }
  return best?.entry ?? find(word);
}

/** The meaning that fits: nearby words count most, then the page. The general one if nothing fits. */
export function senseFor(entry: Entry, place: Place): string | undefined {
  const words = place.sentence.toLowerCase();
  let best: { text: string; score: number } | undefined;
  for (const s of entry.here ?? []) {
    const near = (s.near ?? []).filter((n) => {
      // The selected word itself is no clue about its own meaning.
      const own = words.slice(place.at, place.at + entry.word.length);
      return words.replace(own, ' ').includes(n);
    }).length;
    const onTopic = s.topic !== undefined && s.topic === place.topic;
    if (s.topic && !onTopic) continue;
    if (s.near && near === 0 && !onTopic) continue;
    if (s.near && s.topic && near === 0) continue;
    const score = near * 2 + (onTopic ? 1 : 0) + 0.1;
    if (!best || score > best.score) best = { text: s.text, score };
  }
  return best?.text;
}

export function topicOf(path: string): Topic | undefined {
  if (path.startsWith('/learn/hedging')) return 'hedging';
  if (path.startsWith('/learn/volatility')) return 'volatility';
  if (/^\/journeys\/(order-life|market-maker)/.test(path)) return 'market-making';
  if (path.startsWith('/journeys/portfolio')) return undefined;
  if (path.startsWith('/journeys/') || path.startsWith('/learn/black-scholes')) return 'options';
  if (/make_me_a_market|avellaneda|optimal-hf|market-maker/.test(path)) return 'market-making';
  if (/^\/(games|play|daily|leaderboard)/.test(path)) return 'games';
  return undefined;
}

/** The sentence of `text` that holds position `at`, and where the selection starts inside it. */
export function sentenceAt(text: string, at: number): { sentence: string; at: number } {
  let from = 0;
  let to = text.length;
  // A full stop inside a number, such as 0.94, does not end a sentence.
  const stop = /[.!?…](?=\s|$)/g;
  for (let m = stop.exec(text); m; m = stop.exec(text)) {
    if (m.index < at) from = m.index + 1;
    else {
      to = m.index + 1;
      break;
    }
  }
  const lead = /^\s*/.exec(text.slice(from, to))?.[0].length ?? 0;
  return { sentence: text.slice(from + lead, to).trimEnd(), at: Math.max(0, at - from - lead) };
}

/* ---------- everyday words ---------- */

export interface Definition {
  readonly part: string;
  readonly text: string;
}

const COMMON = new Set(
  'about after also because been before between both does from have here into more most only other over same some such than that their them then there these they this those through very were what when where which while will with without your'.split(
    ' ',
  ),
);
const tokens = (s: string) =>
  new Set((s.toLowerCase().match(/\p{L}{4,}/gu) ?? []).filter((w) => !COMMON.has(w)));

/** Puts the dictionary senses that share words with the sentence, or speak of money, first. */
export function rank(
  all: readonly Definition[],
  sentence: string,
  word: string,
): readonly Definition[] {
  const around = tokens(sentence);
  around.delete(word);
  const score = (d: Definition) => {
    let n = 0;
    for (const t of tokens(d.text)) if (around.has(t)) n += 2;
    if (/financ|trad(e|ing)|market|statistic|mathemat|probabilit/i.test(d.text)) n += 1;
    return n;
  };
  return all
    .map((d, i) => ({ d, s: score(d) - i * 0.05 }))
    .sort((a, b) => b.s - a.s)
    .map((x) => x.d);
}

/** Reads the answer of dictionaryapi.dev (entries from Wiktionary); anything unexpected is dropped. */
export function readDictionary(json: unknown): readonly Definition[] {
  if (!Array.isArray(json)) return [];
  const out: Definition[] = [];
  const list = (v: unknown, key: string): unknown[] => {
    const got = v && typeof v === 'object' ? (v as Record<string, unknown>)[key] : undefined;
    return Array.isArray(got) ? got : [];
  };
  for (const entry of json)
    for (const m of list(entry, 'meanings')) {
      const part = (m as Record<string, unknown>)['partOfSpeech'];
      for (const d of list(m, 'definitions')) {
        const text = (d as Record<string, unknown>)['definition'];
        if (typeof text === 'string')
          out.push({ part: typeof part === 'string' ? part : '', text });
      }
    }
  return out;
}

export async function define(word: string, signal?: AbortSignal): Promise<readonly Definition[]> {
  for (const f of forms(word)) {
    const r = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(f)}`,
      signal ? { signal } : {},
    );
    if (r.status === 404) continue;
    if (!r.ok) throw new Error(`dictionary: ${r.status}`);
    const got = readDictionary(await r.json());
    if (got.length) return got;
  }
  return [];
}

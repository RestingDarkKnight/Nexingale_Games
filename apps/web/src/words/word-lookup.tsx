/**
 * Select a word anywhere and a small "Meaning" button appears beside it (Pravir, 26 Dec 2026). It
 * opens the meaning, and what the word means in this very place. Our own words come from the
 * glossary. Everyday words are asked of an open dictionary, and only after the reader taps.
 */
import { BookA } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';

import { Sheet } from '@/learn/sheet';

import {
  clean,
  define,
  findEntry,
  isWordy,
  rank,
  senseFor,
  sentenceAt,
  topicOf,
  type Definition,
  type Place,
} from './lookup';

interface Picked {
  readonly text: string;
  readonly place: Omit<Place, 'topic'>;
  readonly x: number;
  readonly y: number;
}

const BLOCK = 'p,li,dd,dt,h1,h2,h3,h4,td,th,figcaption,blockquote,button,a,label,legend,div';
const SKIP = 'input,textarea,select,[contenteditable="true"],[role="dialog"],pre';

/** What is selected, its sentence, and where the button should go. Null when it is not a word. */
function read(): Picked | null {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
  const raw = sel.toString();
  const text = raw.trim();
  if (!isWordy(text)) return null;
  const range = sel.getRangeAt(0);
  const node = range.startContainer;
  const el = node instanceof Element ? node : node.parentElement;
  const block = el?.closest(BLOCK);
  if (!block || el?.closest(SKIP)) return null;
  const before = document.createRange();
  before.selectNodeContents(block);
  before.setEnd(range.startContainer, range.startOffset);
  const lead = raw.length - raw.trimStart().length;
  const all = block.textContent;
  const at = Math.min(before.toString().length + lead, all.length);
  const box = range.getBoundingClientRect();
  // Phones show their own menu above the selection, so the button goes below it.
  return {
    text,
    place: sentenceAt(all, at),
    x: Math.min(Math.max(box.left + box.width / 2, 60), window.innerWidth - 60),
    y: Math.min(box.bottom + 10, window.innerHeight - 56),
  };
}

export function WordLookup() {
  const { pathname } = useLocation();
  const [near, setNear] = useState<Picked | null>(null);
  const [open, setOpen] = useState<Picked | null>(null);

  useEffect(() => {
    let timer = 0;
    const look = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setNear(read());
      }, 180);
    };
    const hide = () => {
      setNear(null);
    };
    document.addEventListener('selectionchange', look);
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('resize', hide);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('selectionchange', look);
      window.removeEventListener('scroll', hide);
      window.removeEventListener('resize', hide);
    };
  }, []);

  return (
    <>
      {near && !open && (
        <button
          type="button"
          // Keeps the selection while the button is pressed.
          onPointerDown={(e) => {
            e.preventDefault();
          }}
          onClick={() => {
            setOpen(near);
            setNear(null);
          }}
          style={{ left: near.x, top: near.y }}
          className="fixed z-50 inline-flex h-10 -translate-x-1/2 items-center gap-2 rounded-full bg-fg px-4 text-sm font-medium text-card shadow-lg select-none hover:brightness-125"
        >
          <BookA className="h-4 w-4" aria-hidden />
          Meaning
        </button>
      )}
      {open && (
        <Sheet
          title={`Meaning of ${open.text}`}
          onClose={() => {
            setOpen(null);
          }}
        >
          <Meaning
            picked={open}
            path={pathname}
            onLeave={() => {
              setOpen(null);
            }}
          />
        </Sheet>
      )}
    </>
  );
}

function Meaning({ picked, path, onLeave }: { picked: Picked; path: string; onLeave: () => void }) {
  const place = useMemo(() => ({ ...picked.place, topic: topicOf(path) }), [picked, path]);
  const entry = useMemo(() => findEntry(picked.text, place), [picked, place]);
  const here = entry && senseFor(entry, place);
  return (
    <>
      <h2 className="display pr-10 text-3xl break-words">{entry?.word ?? picked.text}</h2>
      {entry ? (
        <>
          {here && (
            <div className="mt-4 rounded-xl bg-well px-4 py-3">
              <p className="text-xs font-medium text-accent">In this place</p>
              <p className="mt-1 text-[15px] leading-relaxed">{here}</p>
            </div>
          )}
          <p className="mt-4 text-[15px] leading-relaxed">
            {here && <span className="block text-xs font-medium text-muted">In general</span>}
            {entry.means}
          </p>
        </>
      ) : (
        <Everyday word={clean(picked.text)} sentence={place.sentence} />
      )}
      <Quote text={picked.text} place={place} />
      {entry?.to && (
        <Link
          to={entry.to}
          onClick={onLeave}
          className="mt-4 inline-block text-sm text-accent hover:underline"
        >
          See it in action
        </Link>
      )}
    </>
  );
}

/** The words around it, so the meaning can be read back into its place. */
function Quote({ text, place }: { text: string; place: Place }) {
  const { sentence, at } = place;
  if (sentence.length <= text.length + 2) return null;
  const from = Math.max(0, at - 110);
  const to = Math.min(sentence.length, at + text.length + 110);
  return (
    <p className="mt-4 border-l-2 border-line-strong pl-3 text-sm leading-relaxed text-muted">
      {from > 0 && '…'}
      {sentence.slice(from, at)}
      <mark className="bg-accent/15 text-fg">{sentence.slice(at, at + text.length)}</mark>
      {sentence.slice(at + text.length, to)}
      {to < sentence.length && '…'}
    </p>
  );
}

function Everyday({ word, sentence }: { word: string; sentence: string }) {
  const [state, setState] = useState<readonly Definition[] | 'busy' | 'failed'>('busy');
  useEffect(() => {
    const stop = new AbortController();
    define(word, stop.signal).then(
      (d) => {
        setState(rank(d, sentence, word));
      },
      () => {
        if (!stop.signal.aborted) setState('failed');
      },
    );
    return () => {
      stop.abort();
    };
  }, [word, sentence]);
  const page = `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}`;
  const link = (
    <a href={page} target="_blank" rel="noreferrer" className="text-accent hover:underline">
      Wiktionary
    </a>
  );
  if (state === 'busy') return <p className="mt-3 text-sm text-muted">Looking it up…</p>;
  if (state === 'failed' || state.length === 0)
    return (
      <p className="mt-3 text-[15px] leading-relaxed">
        {state === 'failed' ? 'The dictionary did not answer.' : 'The dictionary does not have it.'}{' '}
        Try {link}.
      </p>
    );
  const [first, ...rest] = state;
  return (
    <>
      <p className="mt-3 text-[15px] leading-relaxed">
        <span className="text-muted italic">{first?.part} </span>
        {first?.text}
      </p>
      {rest.length > 0 && (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-muted hover:text-fg">Other meanings</summary>
          <ul className="mt-2 space-y-2">
            {rest.slice(0, 5).map((d) => (
              <li key={d.text}>
                <span className="text-muted italic">{d.part} </span>
                {d.text}
              </li>
            ))}
          </ul>
        </details>
      )}
      <p className="mt-3 text-xs text-muted">
        From {link}, CC BY-SA. Our closest match for the sentence below; the dictionary has not read
        it.
      </p>
    </>
  );
}

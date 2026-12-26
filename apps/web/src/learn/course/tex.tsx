/** Maths typeset with KaTeX. `Rich` reads text with maths between dollar signs. */
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Fragment, useLayoutEffect, useRef } from 'react';

import { cn } from '@/lib/utils';

import type { Lines } from './types';

/** Shorthands used across the sections. */
const MACROS = {
  '\\E': '\\mathbb{E}',
  '\\P': '\\mathbb{P}',
  '\\Q': '\\mathbb{Q}',
  '\\d': '\\mathrm{d}',
  '\\pd': '\\frac{\\partial #1}{\\partial #2}',
  '\\pdd': '\\frac{\\partial^2 #1}{\\partial #2^2}',
};

/** Marks that must not start a line on their own. */
const CLOSERS = /^[.,;:?!)]+/;

const cache = new Map<string, string>();

export function texToHtml(tex: string, display: boolean): string {
  const key = `${display ? 'D' : 'I'}${tex}`;
  let html = cache.get(key);
  if (html === undefined) {
    html = katex.renderToString(tex, {
      displayMode: display,
      throwOnError: import.meta.env.MODE === 'test',
      macros: { ...MACROS },
    });
    cache.set(key, html);
  }
  return html;
}

export function Tex({ children }: { children: string }) {
  // KaTeX escapes its input, and every string here is written in this repository.
  return <span dangerouslySetInnerHTML={{ __html: texToHtml(children, false) }} />;
}

/**
 * Cuts a line of maths where a reader would turn the page: at wide gaps and before "so" arrows. Each
 * piece can then wrap on a phone.
 */
export function pieces(tex: string): readonly string[] {
  if (tex.includes('\\begin')) return [tex];
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < tex.length; i++) {
    const c = tex[i];
    if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '\\' && depth === 0) {
      const gap = /^\\q?quad(?![a-zA-Z])/.exec(tex.slice(i))?.[0];
      if (gap) {
        out.push(tex.slice(from, i));
        from = i + gap.length;
        i = from - 1;
      } else if (tex.startsWith('\\;\\Rightarrow\\;', i)) {
        out.push(tex.slice(from, i));
        from = i + 2;
        i += '\\;\\Rightarrow'.length - 1;
      }
    }
  }
  out.push(tex.slice(from));
  return out.map((s) => s.trim()).filter(Boolean);
}

/** The smallest a long line shrinks to before it scrolls sideways instead. */
const SMALLEST = 0.66;

/** A line of maths on its own. */
export function BlockTex({ children, className }: { children: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined' || !('fonts' in document)) return;
    let width = 0;
    const fit = () => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      el.style.fontSize = '';
      const need = Math.max(...[...el.children].map((c) => c.scrollWidth));
      if (width > 0 && need > width)
        el.style.fontSize = `${Math.max(SMALLEST, (width / need) * 0.98)}em`;
    };
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    // Widths change once when the maths fonts arrive.
    void document.fonts.ready.then(() => {
      width = 0;
      fit();
    });
    return () => {
      watch.disconnect();
    };
  }, [children]);
  return (
    <div
      ref={box}
      className={cn(
        'flex flex-wrap items-center gap-x-8 [justify-content:safe_center] gap-y-3 overflow-x-auto overflow-y-hidden py-1 [&_.katex-display]:my-0',
        className,
      )}
    >
      {pieces(children).map((p) => (
        <div key={p} dangerouslySetInnerHTML={{ __html: texToHtml(p, true) }} />
      ))}
    </div>
  );
}

export function Rich({ children }: { children: string }) {
  const parts = children.split('$');
  return parts.map((part, i) => {
    if (i % 2 === 0) {
      // Punctuation after maths has already been drawn beside it.
      const text = i ? part.replace(CLOSERS, '') : part;
      return text && <Fragment key={i}>{text}</Fragment>;
    }
    const closer = CLOSERS.exec(parts[i + 1] ?? '')?.[0];
    return closer ? (
      <span key={i} className={part.length < 24 ? 'whitespace-nowrap' : undefined}>
        <Tex>{part}</Tex>
        {closer}
      </span>
    ) : (
      <Tex key={i}>{part}</Tex>
    );
  });
}

export function LineList({ lines }: { lines: Lines }) {
  return (
    <div className="space-y-4">
      {lines.map((l, i) =>
        typeof l === 'string' ? (
          <p key={i}>
            <Rich>{l}</Rich>
          </p>
        ) : (
          <BlockTex key={i}>{l.tex}</BlockTex>
        ),
      )}
    </div>
  );
}

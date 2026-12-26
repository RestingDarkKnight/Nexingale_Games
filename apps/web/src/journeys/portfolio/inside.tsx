/** Real names behind the six made-up holdings, and how much of the Nifty 50 is five banks. */
import { BrandMark, TRADEMARKS } from '@/brands/brand-mark';
import { brandOf, type BrandId } from '@/brands/brands';

/** By position in HOLDINGS. */
export const EXAMPLES: readonly { readonly line: string; readonly ids: readonly BrandId[] }[] = [
  {
    line: 'The four heaviest names in the Nifty 50.',
    ids: ['hdfc', 'icici', 'reliance', 'airtel'],
  },
  {
    line: 'Four from the top ten of the Nifty Smallcap 100.',
    ids: ['sona', 'ather', 'delhivery', 'gland'],
  },
  {
    line: 'Listed in New York, Paris and Amsterdam.',
    ids: ['apple', 'microsoft', 'airbus', 'asml'],
  },
  { line: 'Loans to the Government of India. The law protects its emblem, so no logo.', ids: [] },
  { line: 'Bars, coins or a gold fund. There is no company behind it.', ids: [] },
  { line: 'Trusts that own offices and malls and pass on the rent.', ids: ['embassy', 'nexus'] },
];

/** Weight in the Nifty 50, percent, 30 November 2026. */
export const BANKS: readonly { readonly id: BrandId; readonly weight: number }[] = [
  { id: 'hdfc', weight: 11.09 },
  { id: 'icici', weight: 9.99 },
  { id: 'sbi', weight: 3.98 },
  { id: 'axis', weight: 3.31 },
  { id: 'kotak', weight: 3.12 },
];
const FACTSHEET = 'https://www.niftyindices.com/Factsheet/Ind_Nifty50.pdf';

export function FolioInside({ names }: { names: readonly string[] }) {
  const total = BANKS.reduce((s, b) => s + b.weight, 0);
  return (
    <div className="space-y-4">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {names.map((name, i) => (
          <li key={name} className="rounded-2xl border border-line bg-card p-4">
            <h3 className="font-medium">{name}</h3>
            <p className="mt-1 text-sm text-muted">{EXAMPLES[i]?.line}</p>
            {!!EXAMPLES[i]?.ids.length && (
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {EXAMPLES[i].ids.map((id) => (
                  <li key={id}>
                    <BrandMark id={id} />
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <section
        aria-label="Five banks"
        className="grid gap-5 rounded-2xl border border-line bg-card p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"
      >
        <div>
          <p className="display text-5xl">{total.toFixed(0)}%</p>
          <p className="mt-2 text-sm leading-relaxed">
            The Nifty 50 has fifty names, but these five banks are almost a third of it. They tend
            to rise and fall together. That is stage 4 in real life.
          </p>
          <a
            href={FACTSHEET}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-xs text-muted underline underline-offset-4 hover:text-fg"
          >
            Nifty 50 factsheet, 30 November 2026
          </a>
        </div>
        <ul className="space-y-2">
          {BANKS.map((b) => (
            <li key={b.id} className="flex items-center gap-3">
              <BrandMark id={b.id} className="h-11 w-32 shrink-0 py-2" />
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
                <span
                  className="block h-full rounded-full bg-accent"
                  style={{ width: `${(b.weight / 12) * 100}%` }}
                />
              </span>
              <span className="num w-14 text-right text-sm">
                <span className="sr-only">{brandOf(b.id).name} </span>
                {b.weight.toFixed(1)}%
              </span>
            </li>
          ))}
        </ul>
      </section>
      <p className="max-w-2xl text-xs leading-relaxed text-muted">
        These companies are examples, not advice. The returns and risks on this page are made up and
        belong to none of them. {TRADEMARKS}
      </p>
    </div>
  );
}

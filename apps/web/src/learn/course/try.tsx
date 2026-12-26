/** The frame for something to try inside a section, with its controls and the numbers it gives. */
import type { ReactNode } from 'react';

import { Row } from '@/journeys/controls';

export function Try({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section
      aria-label={title}
      data-slot="card"
      className="space-y-5 rounded-2xl border border-line bg-card p-5 text-base sm:p-7"
    >
      <h3 className="text-lg font-semibold">{title}</h3>
      {children}
    </section>
  );
}

export const Facts = ({ rows }: { rows: readonly (readonly [string, string])[] }) => (
  <dl className="divide-y divide-line border-y border-line text-sm">
    {rows.map(([label, value]) => (
      <Row key={label} label={label} value={value} />
    ))}
  </dl>
);

export const Controls = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{children}</div>
);

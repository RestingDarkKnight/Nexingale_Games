/** How River & Rail looks: seat colours and names, industry icons, short labels. */
import type { riverRail } from '@trading-arena/engine';
import { Anvil, Hammer, Leaf, Pickaxe, Shirt, Spool, type LucideIcon } from 'lucide-react';

export const SEATS = [
  { name: 'You', initial: 'Y', color: 'var(--color-accent)' },
  { name: 'Asha', initial: 'A', color: 'var(--color-info)' },
  { name: 'Bikram', initial: 'B', color: 'var(--color-warn)' },
  { name: 'Charu', initial: 'C', color: 'var(--color-bid)' },
] as const;
export const seat = (i: number) => SEATS[i] ?? SEATS[0];

export const KIND_ICON: Readonly<Record<riverRail.Kind, LucideIcon>> = {
  coal: Pickaxe,
  iron: Anvil,
  tea: Leaf,
  textile: Shirt,
  workshop: Hammer,
  silk: Spool,
};

export const ROMAN = ['', 'I', 'II', 'III', 'IV'];
export const signed = (n: number) => (n < 0 ? `−₹${-n}` : `₹${n}`);

export function bonusText(m: riverRail.Market): string {
  if (m.bonus === 'money') return `+₹${m.amount}`;
  return m.bonus === 'income' ? `+${m.amount} income` : `+${m.amount} pts`;
}

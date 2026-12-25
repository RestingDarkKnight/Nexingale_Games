/** How River & Rail looks: seat colours and names, industry icons, short labels. */
import { riverRail } from '@trading-arena/engine';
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

/** What a screen reader hears for a building. */
function tileText(t: riverRail.Tile): string {
  const what = `${seat(t.owner).name}: ${riverRail.KIND_NAME[t.kind]} level ${t.level}`;
  return t.flipped ? `${what}, scored` : t.left > 0 ? `${what}, ${t.left} left` : what;
}
export function townLabel(t: riverRail.Town, table: riverRail.Table, hot: boolean): string {
  const built = t.slots.flatMap((_, i) => {
    const tile = table.tiles[`${t.id}:${i}`];
    return tile ? [tileText(tile)] : [];
  });
  return [t.name, hot ? 'can build' : '', ...built].filter(Boolean).join('. ');
}
export function marketLabel(m: riverRail.Market, table: riverRail.Table): string {
  const wants = table.buyers
    .filter((b) => b.market === m.id)
    .map((b) =>
      b.wants.length === 0
        ? 'no buyer'
        : `buys ${b.wants.map((k) => riverRail.KIND_NAME[k].toLowerCase()).join(', ')}${b.tea ? ' and has tea' : ''}`,
    )
    .join('; ');
  return `${m.name}, market town. ${wants || 'no buyers in this game'}`;
}

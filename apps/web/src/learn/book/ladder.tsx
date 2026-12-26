/** An order book drawn as a ladder: sell orders on top, buy orders below, one row for each price. */
export interface Rung {
  readonly price: string;
  readonly buy: number;
  readonly sell: number;
  /** What of it is yours. */
  readonly mine?: number;
}

export function Ladder({ title, rungs }: { title: string; rungs: readonly Rung[] }) {
  const most = Math.max(1, ...rungs.map((r) => Math.max(r.buy, r.sell)));
  return (
    <figure className="min-w-0">
      <figcaption className="text-sm font-medium">{title}</figcaption>
      <table className="num mt-3 w-full text-sm">
        <thead className="text-xs text-muted">
          <tr>
            <th className="w-2/5 pb-1 text-right font-normal">Buyers</th>
            <th className="pb-1 text-center font-normal">Price</th>
            <th className="w-2/5 pb-1 text-left font-normal">Sellers</th>
          </tr>
        </thead>
        <tbody>
          {rungs.map((r) => (
            <tr key={r.price}>
              <td className="py-0.5">
                <Bar size={r.buy} most={most} side="buy" />
              </td>
              <td className="px-2 py-0.5 text-center whitespace-nowrap">
                {r.price}
                {r.mine ? <span className="text-accent"> · {r.mine}</span> : null}
              </td>
              <td className="py-0.5">
                <Bar size={r.sell} most={most} side="sell" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function Bar({ size, most, side }: { size: number; most: number; side: 'buy' | 'sell' }) {
  const buy = side === 'buy';
  return (
    <div className={`flex h-5 items-center gap-1.5 ${buy ? 'flex-row-reverse' : ''}`}>
      <div
        className={`h-full rounded-sm ${buy ? 'bg-bid' : 'bg-ask'}`}
        style={{ width: `${(70 * size) / most}%`, opacity: 0.7 }}
      />
      <span className="text-xs">{size || ''}</span>
    </div>
  );
}

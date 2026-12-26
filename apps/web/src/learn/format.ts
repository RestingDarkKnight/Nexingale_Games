/** Number formats shared by the learning pages. */
export const rs = (x: number, d = 2) =>
  `${x < 0 && Number(x.toFixed(d)) !== 0 ? '−' : ''}₹${Math.abs(x).toFixed(d)}`;
export const pc = (x: number, d = 0) =>
  `${x < 0 && Number((x * 100).toFixed(d)) !== 0 ? '−' : ''}${Math.abs(x * 100).toFixed(d)}%`;
export const curve = (a: number, b: number, f: (x: number) => number, n = 60) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return [x, f(x)] as const;
  });

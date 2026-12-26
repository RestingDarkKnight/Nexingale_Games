/**
 * Stage names of the journeys that load on demand, so Home and search can list them without pulling
 * in the stages themselves. The tests check them against the stages.
 */
export interface Outline {
  /** Stage id, short name, title. */
  readonly stages: readonly (readonly [string, string, string])[];
  readonly checks: number;
}

export const ORDER_OUTLINE: Outline = {
  stages: [
    ['click', 'The click', 'You want 1,000 shares'],
    ['wire', 'The trip', 'Late by design'],
    ['book', 'The order book', 'Two lines of promises'],
    ['market', 'Market order', 'Pay to be done'],
    ['queue', 'Limit order', 'Or wait in line'],
    ['race', 'The race', 'The thin side loses'],
    ['odds', 'Take or rest', 'Will you be served?'],
    ['regret', 'The bad fill', 'Why did you fill?'],
    ['impact', 'Market impact', 'Size moves the price'],
    ['slice', 'Slicing', 'Hurry costs, waiting scares'],
    ['receipt', 'The receipt', 'What it really cost'],
  ],
  checks: 6,
};

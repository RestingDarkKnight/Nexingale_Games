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

export const MAKER_OUTLINE: Outline = {
  stages: [
    ['stall', 'The stall', 'Buy here, sell there'],
    ['width', 'The gap', 'Too greedy, too empty'],
    ['inventory', 'Inventory', 'The leftovers pile up'],
    ['risk', 'Risk', 'Holding is betting'],
    ['fair', 'Your own price', 'Worth less to you'],
    ['lean', 'Leaning', 'Let the price rebalance'],
    ['results', '1,000 days', 'Same pay, calmer nights'],
    ['informed', 'The informed', 'Some callers know'],
    ['learn', 'Learning', 'Every trade teaches'],
    ['crash', 'The bad day', 'Rules for the worst'],
    ['books', 'The accounts', 'What the maker keeps'],
  ],
  checks: 6,
};

export const FOLIO_OUTLINE: Outline = {
  stages: [
    ['one', 'One holding', 'An average and a wobble'],
    ['pair', 'Correlation', 'Do they fall together?'],
    ['mix', 'Two holdings', 'Less than the average'],
    ['many', 'Many holdings', 'A floor you cannot pass'],
    ['bowl', 'The safest mix', 'Roll to the bottom'],
    ['frontier', 'The frontier', 'The edge of possible'],
    ['tangency', 'Adding cash', 'One mix for everyone'],
    ['guess', 'Guessing', 'The recipe needs the truth'],
    ['kelly', 'How much', 'Right bet, wrong size'],
    ['fall', 'Drawdown', 'Can you sit through it?'],
    ['crisis', 'Crisis', 'Together when it hurts'],
  ],
  checks: 6,
};

/**
 * Interview puzzles for the Desk. Every prompt is written fresh for Nexingale; `seenIn` names
 * well-known books where the same classic idea also appears, as credit for the theme only.
 * Answers are checked in desk/puzzles.test.ts (exact maths or simulation).
 */
export type Topic = 'probability' | 'expectation' | 'markets' | 'counting' | 'logic';

export const TOPICS: readonly { id: Topic; label: string }[] = [
  { id: 'probability', label: 'Odds' },
  { id: 'expectation', label: 'EV' },
  { id: 'markets', label: 'Markets' },
  { id: 'counting', label: 'Counting' },
  { id: 'logic', label: 'Logic' },
];

export interface Puzzle {
  readonly id: string;
  readonly title: string;
  readonly topic: Topic;
  /** 1 warm-up, 2 interview, 3 hard. */
  readonly level: 1 | 2 | 3;
  readonly prompt: string;
  readonly answer: number;
  /** How to show the answer, e.g. "11/36". */
  readonly shown: string;
  /** Allowed absolute error, for answers with a natural range. */
  readonly abs?: number;
  readonly unit?: string;
  readonly hint: string;
  readonly solution: readonly string[];
  readonly seenIn?: string;
}

const ZHOU = 'Zhou, A Practical Guide to Quantitative Finance Interviews';
const CRACK = 'Crack, Heard on the Street';
const JOSHI = 'Joshi et al., Quant Job Interview Questions and Answers';
const MOSTELLER = 'Mosteller, Fifty Challenging Problems in Probability';
const WINKLER = 'Winkler, Mathematical Puzzles';
const BS = 'Brainstellar (brainstellar.com)';

export const PUZZLES: readonly Puzzle[] = [
  {
    id: 'big-six',
    title: 'Big six',
    topic: 'probability',
    level: 1,
    prompt: 'Roll two dice. What is the chance that at least one shows a 6?',
    answer: 11 / 36,
    shown: '11/36',
    hint: 'Count the rolls with no 6 at all first.',
    solution: [
      'No 6 on either die: 5 × 5 = 25 of 36 rolls.',
      'So at least one 6: 1 − 25/36 = 11/36.',
    ],
    seenIn: MOSTELLER,
  },
  {
    id: 'wait-for-six',
    title: 'Wait for a six',
    topic: 'expectation',
    level: 1,
    prompt: 'You roll one die until a 6 shows. On average, how many rolls does that take?',
    answer: 6,
    shown: '6',
    hint: 'Each roll succeeds with chance 1/6, independent of the past.',
    solution: ['Rolls until the first success with chance p average 1/p.', '1 / (1/6) = 6.'],
  },
  {
    id: 'two-heads',
    title: 'Two heads running',
    topic: 'expectation',
    level: 2,
    prompt: 'Flip a fair coin until you get two heads in a row. Expected number of flips?',
    answer: 6,
    shown: '6',
    hint: 'Let E be the answer from scratch and F the answer when the last flip was a head.',
    solution: [
      'From scratch: E = 1 + ½F + ½E.',
      'After one head: F = 1 + ½·0 + ½E.',
      'Solving gives E = 6.',
    ],
    seenIn: ZHOU,
  },
  {
    id: 'head-then-tail',
    title: 'Head, then tail',
    topic: 'expectation',
    level: 2,
    prompt: 'Now you stop at the first head followed by a tail. Expected flips?',
    answer: 4,
    shown: '4',
    hint: 'Once a head shows, you only wait for a tail. Nothing can undo the head.',
    solution: ['Wait for a head: 2 flips on average.', 'Then wait for a tail: 2 more.', 'Total 4.'],
    seenIn: ZHOU,
  },
  {
    id: 'reroll-once',
    title: 'One re-roll',
    topic: 'expectation',
    level: 2,
    prompt:
      'Roll a die and get paid its face in rupees. You may roll once more, but then you must take the second roll. What is the game worth?',
    answer: 4.25,
    shown: '₹4.25',
    unit: '₹',
    hint: 'A fresh roll is worth 3.5. Keep anything better than that.',
    solution: [
      'Keep 4, 5 or 6; re-roll 1, 2 or 3.',
      'Value = ½ × 5 (average of 4, 5, 6) + ½ × 3.5 = 4.25.',
    ],
    seenIn: CRACK,
  },
  {
    id: 'reroll-twice',
    title: 'Two re-rolls',
    topic: 'expectation',
    level: 3,
    prompt: 'Same game, but you may re-roll up to two times. What is it worth now?',
    answer: 14 / 3,
    shown: '₹4.67 (14/3)',
    unit: '₹',
    hint: 'Work backwards: with one re-roll left the game is worth 4.25.',
    solution: [
      'On the first roll, keep only faces above 4.25: 5 or 6.',
      'Value = (5 + 6)/6 + (4/6) × 4.25 = 14/3 ≈ 4.67.',
    ],
    seenIn: CRACK,
  },
  {
    id: 'rare-test',
    title: 'Positive test',
    topic: 'probability',
    level: 2,
    prompt:
      '1% of people have a condition. A test catches 99% of them and wrongly flags 1% of healthy people. You test positive. Chance you have it?',
    answer: 0.5,
    shown: '50%',
    hint: 'Picture 10,000 people and count the positives.',
    solution: [
      '100 have it, 99 test positive.',
      '9,900 do not, 99 test positive.',
      'So 99 of 198 positives are real: 50%.',
    ],
    seenIn: JOSHI,
  },
  {
    id: 'one-is-a-boy',
    title: 'One is a boy',
    topic: 'probability',
    level: 1,
    prompt:
      'A family has two children, and you learn at least one is a boy. What is the chance both are boys?',
    answer: 1 / 3,
    shown: '1/3',
    hint: 'List the equally likely families: BB, BG, GB, GG.',
    solution: ['"At least one boy" leaves BB, BG, GB.', 'Only BB has two boys: 1/3.'],
    seenIn: WINKLER,
  },
  {
    id: 'snapped-stick',
    title: 'Snapped stick',
    topic: 'probability',
    level: 3,
    prompt:
      'Break a stick at two points chosen at random along it. What is the chance the three pieces form a triangle?',
    answer: 0.25,
    shown: '1/4',
    hint: 'A triangle needs every piece shorter than half the stick.',
    solution: [
      'Put the cut points (x, y) in the unit square.',
      'Each piece under ½ carves out two small triangles with total area ¼.',
    ],
    seenIn: ZHOU,
  },
  {
    id: 'shared-birthday',
    title: 'Shared birthday',
    topic: 'probability',
    level: 2,
    prompt:
      'How many people must be in a room before the chance that two share a birthday passes 50%? (365 days, all equally likely.)',
    answer: 23,
    shown: '23',
    unit: 'people',
    hint: 'Multiply the chances that each new person misses everyone before them.',
    solution: [
      'P(all different) = 365/365 × 364/365 × …',
      'It first drops below ½ at 23 people (≈ 0.493).',
    ],
    seenIn: MOSTELLER,
  },
  {
    id: 'all-six-faces',
    title: 'All six faces',
    topic: 'expectation',
    level: 2,
    prompt: 'Roll a die until every face has shown at least once. Expected number of rolls?',
    answer: 14.7,
    shown: '14.7',
    hint: 'Split the wait into stages: the 1st new face, the 2nd, and so on.',
    solution: [
      'With k faces seen, a new one shows with chance (6−k)/6.',
      'Sum of waits: 6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 14.7.',
    ],
    seenIn: MOSTELLER,
  },
  {
    id: 'ants-triangle',
    title: 'Three ants',
    topic: 'probability',
    level: 1,
    prompt:
      'Three ants sit on the corners of a triangle. Each walks along an edge, picking a direction at random. Chance no two meet?',
    answer: 0.25,
    shown: '1/4',
    hint: 'Only two of the eight direction choices avoid every crash.',
    solution: [
      'They avoid each other only if all go clockwise or all go anticlockwise.',
      '2 of 2³ = 8 cases: 1/4.',
    ],
    seenIn: JOSHI,
  },
  {
    id: 'two-aces',
    title: 'Two aces',
    topic: 'probability',
    level: 1,
    prompt: 'Deal two cards from a shuffled 52-card deck. Chance both are aces?',
    answer: 1 / 221,
    shown: '1/221',
    hint: 'First ace, then an ace from what is left.',
    solution: ['4/52 × 3/51 = 12/2652 = 1/221.'],
  },
  {
    id: 'reach-ten',
    title: 'Reach ten',
    topic: 'probability',
    level: 2,
    prompt:
      'You hold ₹3 and bet ₹1 on fair coin flips. You stop when you reach ₹10 or go broke. Chance you reach ₹10?',
    answer: 0.3,
    shown: '3/10',
    hint: 'A fair game keeps your expected money constant.',
    solution: ['Expected final money = ₹3.', 'p × 10 + (1 − p) × 0 = 3, so p = 0.3.'],
    seenIn: ZHOU,
  },
  {
    id: 'max-of-two',
    title: 'Higher die',
    topic: 'expectation',
    level: 2,
    prompt: 'Roll two dice and keep the higher one. What is its expected value?',
    answer: 161 / 36,
    shown: '161/36 ≈ 4.47',
    hint: 'P(max = k) = (k² − (k−1)²) / 36.',
    solution: ['P(max = k) = (2k − 1)/36.', 'Σ k(2k − 1)/36 = 161/36 ≈ 4.47.'],
    seenIn: JOSHI,
  },
  {
    id: 'grid-paths',
    title: 'City blocks',
    topic: 'counting',
    level: 1,
    prompt:
      'You walk 4 blocks east and 4 blocks north, one block at a time, never backtracking. How many different routes are there?',
    answer: 70,
    shown: '70',
    hint: 'A route is a word of 4 Es and 4 Ns.',
    solution: ['Choose which 4 of the 8 steps are east: C(8, 4) = 70.'],
  },
  {
    id: 'hundred-doors',
    title: 'Hundred doors',
    topic: 'logic',
    level: 2,
    prompt:
      '100 closed doors. Pass 1 toggles every door, pass 2 every 2nd door, pass 3 every 3rd, up to pass 100. How many doors end open?',
    answer: 10,
    shown: '10',
    unit: 'doors',
    hint: 'A door is toggled once per divisor of its number.',
    solution: [
      'Divisors come in pairs, except for perfect squares.',
      'So only square-numbered doors are toggled an odd number of times: 1, 4, …, 100. That is 10.',
    ],
    seenIn: WINKLER,
  },
  {
    id: 'fast-horses',
    title: 'Fastest three',
    topic: 'logic',
    level: 3,
    prompt:
      '25 horses, a track that races 5 at a time, no stopwatch. Fewest races to be sure of the fastest three?',
    answer: 7,
    shown: '7',
    unit: 'races',
    hint: 'Five heats, then a race of the heat winners. Who can still be in the top 3?',
    solution: [
      '5 heats, then race the 5 winners (race 6).',
      'Only 5 horses can still be 2nd or 3rd overall; race them (race 7).',
    ],
    seenIn: ZHOU,
  },
  {
    id: 'clock-hands',
    title: 'Clock hands',
    topic: 'logic',
    level: 1,
    prompt:
      'From noon up to (not including) midnight, how many times do the hour and minute hands line up?',
    answer: 11,
    shown: '11',
    hint: 'The minute hand laps the hour hand. How many laps in 12 hours?',
    solution: [
      'The minute hand goes round 12 times, the hour hand once.',
      'So it catches up 12 − 1 = 11 times.',
    ],
  },
  {
    id: 'down-up',
    title: 'Down 10, up 10',
    topic: 'markets',
    level: 1,
    prompt:
      'You buy 100 shares at ₹200. The price falls 10%, then rises 10%. What is your P&L in rupees?',
    answer: -200,
    shown: '−₹200',
    unit: '₹',
    hint: '0.9 × 1.1 is not 1.',
    solution: ['₹200 × 0.9 × 1.1 = ₹198.', 'Down ₹2 a share × 100 = −₹200.'],
  },
  {
    id: 'round-trip',
    title: 'Round trip',
    topic: 'markets',
    level: 1,
    prompt:
      'The market is 99 bid, 101 offered, 10 lots on each side. You buy 10 at market and sell them straight back. What does it cost you?',
    answer: 20,
    shown: '₹20',
    unit: '₹',
    hint: 'You pay the offer and receive the bid.',
    solution: [
      'Buy at 101, sell at 99: lose 2 a lot.',
      '10 lots × 2 = 20. That is the spread you paid.',
    ],
  },
  {
    id: 'kelly-sixty',
    title: 'How much to bet',
    topic: 'markets',
    level: 2,
    prompt:
      'A bet pays even money and you win 60% of the time. To grow your bankroll fastest over many bets, what fraction should you stake each time?',
    answer: 0.2,
    shown: '20%',
    hint: 'Kelly: edge divided by odds.',
    solution: [
      'Kelly fraction = p − q / b = 0.6 − 0.4 / 1 = 0.2.',
      'Stake 20% of the bankroll each bet.',
    ],
    seenIn: ZHOU,
  },
  {
    id: 'ace-ticket',
    title: 'Ace ticket',
    topic: 'markets',
    level: 1,
    prompt:
      'A ticket pays ₹1,000 if a card drawn from a shuffled deck is an ace, and nothing otherwise. What is a fair price for it?',
    answer: 1000 / 13,
    shown: '≈ ₹76.92',
    unit: '₹',
    abs: 0.5,
    hint: '4 aces in 52 cards.',
    solution: ['Fair price = expected payout = 1000 × 4/52 = 1000/13 ≈ ₹76.92.'],
  },
  {
    id: 'wrong-envelopes',
    title: 'Wrong envelopes',
    topic: 'expectation',
    level: 2,
    prompt:
      'Ten letters are stuffed into ten addressed envelopes completely at random. On average, how many land in the right envelope?',
    answer: 1,
    shown: '1',
    hint: 'Linearity of expectation: add up each letter on its own.',
    solution: [
      'Each letter is right with chance 1/10.',
      'Ten letters × 1/10 = 1, however they depend on each other.',
    ],
    seenIn: MOSTELLER,
  },
  {
    id: 'factorial-zeros',
    title: 'Zeros of 100!',
    topic: 'counting',
    level: 2,
    prompt: 'How many zeros are at the end of 100! (100 × 99 × … × 1)?',
    answer: 24,
    shown: '24',
    hint: 'Each trailing zero needs a 5 (there are always enough 2s).',
    solution: [
      'Multiples of 5 up to 100: 20.',
      'Multiples of 25 give one extra 5 each: 4.',
      '20 + 4 = 24.',
    ],
  },
  {
    id: 'four-doors',
    title: 'Four doors',
    topic: 'probability',
    level: 3,
    prompt:
      'A prize is behind one of 4 doors. You pick one. The host, who knows, opens a different empty door, then lets you switch to one of the two other closed doors. If you switch, what is your chance of winning?',
    answer: 3 / 8,
    shown: '3/8',
    hint: 'Your first door keeps its 1/4. The rest is shared by the two other closed doors.',
    solution: ['The other closed doors share 3/4.', 'Switching picks one of two: 3/4 × 1/2 = 3/8.'],
    seenIn: WINKLER,
  },
  // From Pravir's Brainstellar set (10 Dec 2026), rewritten in our own words with our own hints.
  {
    id: 'spin-or-not',
    title: 'Spin or not',
    topic: 'probability',
    level: 1,
    prompt:
      'A toy revolver has 6 chambers. Two caps sit in neighbouring chambers. You pull once: click, nothing. If you pull again without spinning, what is the chance it fires?',
    answer: 0.25,
    shown: '1/4 (spinning gives 1/3)',
    hint: 'The empty chamber you just hit is one of four empties. Which of them sit just before a cap?',
    solution: [
      'Four empty chambers, all equally likely to be the one that clicked.',
      'Only one of them is followed by a cap: 1/4.',
      'Spinning resets to 2/6 = 1/3, so do not spin.',
    ],
    seenIn: BS,
  },
  {
    id: 'one-trip',
    title: 'One trip',
    topic: 'logic',
    level: 1,
    prompt:
      'Three switches outside a closed room, one bulb inside. You can flip switches as you like, but how few times must you enter the room to know which switch works the bulb?',
    answer: 1,
    shown: '1',
    unit: 'trip',
    hint: 'A bulb gives off more than light.',
    solution: [
      'Turn switch A on for ten minutes, then off. Turn B on. Walk in.',
      'Lit: B. Off but warm: A. Off and cold: C.',
    ],
    seenIn: BS,
  },
  {
    id: 'two-jars',
    title: 'Two jars',
    topic: 'probability',
    level: 2,
    prompt:
      '50 sweet and 50 sour toffees go into two jars however you like. A friend picks a jar at random, then a toffee from it. What is the best chance of a sweet one you can set up?',
    answer: 0.5 + 0.5 * (49 / 99),
    shown: '≈ 0.747',
    hint: 'One jar can be a sure thing.',
    solution: [
      'Put a single sweet toffee alone in jar 1.',
      'Jar 2 holds 49 sweet and 50 sour.',
      '½ × 1 + ½ × 49/99 ≈ 0.747.',
    ],
    seenIn: BS,
  },
  {
    id: 'half-hour',
    title: 'Half an hour',
    topic: 'probability',
    level: 2,
    prompt:
      'On a stretch of highway the chance of at least one accident in an hour is 3/4. Assuming a steady rate, what is the chance of at least one in half an hour?',
    answer: 0.5,
    shown: '1/2',
    hint: 'A quiet hour is two quiet half hours in a row.',
    solution: [
      'P(quiet hour) = 1/4 = P(quiet half hour)².',
      'So P(quiet half hour) = 1/2, and an accident has 1/2.',
    ],
    seenIn: BS,
  },
  {
    id: 'two-phones',
    title: 'Two phones',
    topic: 'logic',
    level: 3,
    prompt:
      'You have two identical phones and a 100-floor tower. A phone breaks when dropped from some floor or above. Fewest drops that guarantee you find that floor?',
    answer: 14,
    shown: '14',
    unit: 'drops',
    hint: "After the first phone breaks, the second must climb one floor at a time. Shrink the first phone's jumps.",
    solution: [
      'Drop the first phone from 14, then 27, 39, … (jumps of 14, 13, 12, …).',
      'Whenever it breaks, the second walks up the gap, so every path costs at most 14.',
      '1 + 2 + … + 14 = 105 ≥ 100, but 13 would only cover 91.',
    ],
    seenIn: BS,
  },
  {
    id: 'last-standing',
    title: 'Last one standing',
    topic: 'logic',
    level: 2,
    prompt:
      '1024 players stand in a circle. Player 1 knocks out 2, 3 knocks out 4, and so on round and round until one is left. Which position survives?',
    answer: 1,
    shown: 'Position 1',
    hint: 'Try 2, 4 and 8 players. Each full lap halves the circle.',
    solution: [
      'Each lap removes every second player and the lap starts again at 1.',
      'With a power of 2 this repeats down to one player: position 1.',
    ],
    seenIn: BS,
  },
  {
    id: 'snow-claim',
    title: 'Snow claim',
    topic: 'probability',
    level: 2,
    prompt:
      'It snows on 1 night in 8 here. Your uncle says it snowed last night, but he tells the truth only 1 time in 6. Chance it really snowed?',
    answer: 1 / 36,
    shown: '1/36',
    hint: 'Compare "snowed and he is honest" with "did not snow and he is lying".',
    solution: [
      'Snowed and honest: 1/8 × 1/6 = 1/48.',
      'Dry and lying: 7/8 × 5/6 = 35/48.',
      '1 / (1 + 35) = 1/36.',
    ],
    seenIn: BS,
  },
  {
    id: 'chai-meet',
    title: 'Chai meet',
    topic: 'probability',
    level: 2,
    prompt:
      'Two friends each reach a chai stall at a random time between 5 and 6 pm and stay exactly 30 minutes. Chance they overlap?',
    answer: 0.75,
    shown: '3/4',
    hint: 'Plot both arrival times on a unit square. They miss when the gap is over half.',
    solution: [
      'They miss if |x − y| > ½: two corner triangles, each of area 1/8.',
      '1 − 1/4 = 3/4.',
    ],
    seenIn: BS,
  },
  {
    id: 'lost-boarding-pass',
    title: 'Lost boarding pass',
    topic: 'probability',
    level: 3,
    prompt:
      '100 passengers board in seat order. The first sits in a random seat. Everyone after takes their own seat if free, else a random free one. Chance the last passenger gets their own seat?',
    answer: 0.5,
    shown: '1/2',
    hint: 'The last passenger can only end up in seat 1 or seat 100.',
    solution: [
      'Every random choice is between seat 1 and seat 100 on equal terms, or it defers the choice.',
      'Whichever of the two is taken first decides it: 1/2.',
    ],
    seenIn: BS,
  },
  {
    id: 'guess-the-other',
    title: 'Guess the other',
    topic: 'markets',
    level: 3,
    prompt:
      "You and a teammate, in separate rooms, each flip a coin and guess the other's flip. You win ₹3 only if both guesses are right; it costs ₹1 to play. With the best plan agreed in advance, what is your chance of winning?",
    answer: 0.5,
    shown: '1/2 (so play: EV ₹1.50 for ₹1)',
    hint: 'Guessing at random wins 1/4. Can the two guesses be made to succeed or fail together?',
    solution: [
      'Plan: each guesses that the other got the same as their own flip.',
      'Both right exactly when the flips match: 1/2.',
      'EV = ½ × 3 = ₹1.50 > ₹1. Play.',
    ],
    seenIn: BS,
  },
  {
    id: 'ratio-window',
    title: 'Ratio window',
    topic: 'probability',
    level: 2,
    prompt: 'Pick p and q at random between 0 and 1. Chance that p/q is between 1 and 2?',
    answer: 0.25,
    shown: '1/4',
    hint: 'Shade q < p < 2q on the unit square.',
    solution: [
      'The region between the lines p = q and p = 2q inside the square is a triangle.',
      'Its corners (0,0), (1,1), (1,½): area 1/4.',
    ],
    seenIn: BS,
  },
  {
    id: 'banana-die',
    title: 'Banana die',
    topic: 'expectation',
    level: 2,
    prompt:
      'A monkey rolls a die and eats that many bananas, 1 to 5. A 6 means it eats 5 and rolls again, as often as 6s come. Expected bananas?',
    answer: 4,
    shown: '4',
    hint: 'After a 6, the future looks exactly like the start.',
    solution: ['E = (1+2+3+4+5)/6 + (1/6)(5 + E).', '5E/6 = 20/6, so E = 4.'],
    seenIn: BS,
  },
  {
    id: 'top-two-final',
    title: 'Top two meet',
    topic: 'probability',
    level: 3,
    prompt:
      '16 players, a knockout draw made at random, and the stronger player always wins. Chance that the two best players meet in the final?',
    answer: 8 / 15,
    shown: '8/15',
    hint: 'They meet in the final exactly when they start in different halves of the draw.',
    solution: [
      'Place the best player anywhere.',
      'Of the other 15 slots, 8 are in the other half: 8/15.',
    ],
    seenIn: BS,
  },
  {
    id: 'count-hh',
    title: 'Count the HH',
    topic: 'expectation',
    level: 2,
    prompt: 'Toss a coin 10 times. Expected number of HH pairs, counting overlaps (HHH has two)?',
    answer: 2.25,
    shown: '2.25',
    hint: 'Look at each of the 9 neighbouring pairs on its own.',
    solution: ['Each of the 9 adjacent pairs is HH with chance 1/4.', '9 × 1/4 = 2.25.'],
    seenIn: BS,
  },
  {
    id: 'bus-wait',
    title: 'Bus stop wait',
    topic: 'expectation',
    level: 3,
    prompt:
      'Buses come at random (a Poisson stream) on average every 10 minutes. You walk up to the stop. Expected wait in minutes?',
    answer: 10,
    shown: '10 minutes',
    unit: 'min',
    hint: 'Random arrivals have no memory of the last bus.',
    solution: [
      'Exponential gaps are memoryless: the wait from any moment averages 10.',
      'You also tend to land in a long gap, which is why it is not 5.',
    ],
    seenIn: BS,
  },
  {
    id: 'cube-ant',
    title: 'Ant on a cube',
    topic: 'expectation',
    level: 3,
    prompt:
      'An ant walks the edges of a cube, choosing a random edge at each corner. Expected edges walked to reach the opposite corner?',
    answer: 10,
    shown: '10',
    unit: 'edges',
    hint: 'Group corners by distance 3, 2, 1, 0 from the goal.',
    solution: [
      'E3 = 1 + E2; E2 = 1 + ⅓E3 + ⅔E1; E1 = 1 + ⅓·0 + ⅔E2.',
      'Solving: E1 = 7, E2 = 9, E3 = 10.',
    ],
    seenIn: BS,
  },
  {
    id: 'middle-piece',
    title: 'Middle piece',
    topic: 'expectation',
    level: 2,
    prompt: 'Cut a 1 m ribbon at two random points. Expected length of the middle piece?',
    answer: 1 / 3,
    shown: '1/3 m',
    hint: 'By symmetry, all three pieces have the same expected length.',
    solution: ['The three lengths always add to 1 and are exchangeable.', 'So each averages 1/3.'],
    seenIn: BS,
  },
  {
    id: 'distinct-draws',
    title: 'Distinct draws',
    topic: 'expectation',
    level: 3,
    prompt:
      'Draw 10 times, with replacement, from the numbers 1 to 10. Expected number of different values you see?',
    answer: 10 * (1 - 0.9 ** 10),
    shown: '≈ 6.51',
    hint: 'For each value, what is the chance it never comes up?',
    solution: [
      'Each value is missed with chance (9/10)¹⁰ ≈ 0.349.',
      'Expected distinct = 10 × (1 − 0.349) ≈ 6.51.',
    ],
    seenIn: BS,
  },
  {
    id: 'first-ace',
    title: 'First ace',
    topic: 'expectation',
    level: 3,
    prompt:
      'Turn cards from a shuffled deck one at a time. Expected number of cards turned up to and including the first ace?',
    answer: 53 / 5,
    shown: '10.6',
    hint: 'The 4 aces cut the 48 other cards into 5 groups of equal expected size.',
    solution: [
      'Each group averages 48/5 = 9.6 cards.',
      'Turn the first group plus the ace: 9.6 + 1 = 10.6.',
    ],
    seenIn: BS,
  },
  {
    id: 'past-one',
    title: 'Past one',
    topic: 'expectation',
    level: 3,
    prompt:
      'Keep adding random numbers between 0 and 1 until the total passes 1. Expected count of numbers? (Two decimals.)',
    answer: Math.E,
    shown: 'e ≈ 2.72',
    hint: 'P(the first n numbers sum below 1) = 1/n!.',
    solution: [
      'You need more than n numbers with chance 1/n!.',
      'E = Σ 1/n! over n ≥ 0 = e ≈ 2.718.',
    ],
    seenIn: BS,
  },
  {
    id: 'reds-first',
    title: 'Reds run out first',
    topic: 'probability',
    level: 3,
    prompt:
      'A jar holds 10 red, 20 blue and 30 green sweets. You take them out at random, one by one. Chance that when the last red comes out, at least one blue and one green are still in the jar?',
    answer: 7 / 12,
    shown: '7/12',
    hint: 'Look at which colour is last in the whole sequence, then which is last of the other two.',
    solution: [
      'Last sweet green (1/2), then among red and blue the last is blue (2/3): 1/3.',
      'Last sweet blue (1/3), then among red and green the last is green (3/4): 1/4.',
      '1/3 + 1/4 = 7/12.',
    ],
    seenIn: BS,
  },
];

export function puzzleById(id: string | undefined): Puzzle | undefined {
  return PUZZLES.find((p) => p.id === id);
}

/** Ladder points: 10 per level; a hint halves them; a revealed answer scores nothing. */
export function puzzlePoints(
  level: 1 | 2 | 3,
  mark: 'solved' | 'hinted' | 'revealed' | undefined,
): number {
  if (mark === 'solved') return level * 10;
  if (mark === 'hinted') return level * 5;
  return 0;
}

export const RUNGS = [
  { level: 1, label: 'Warm-up' },
  { level: 2, label: 'Interview' },
  { level: 3, label: 'Hard' },
] as const;

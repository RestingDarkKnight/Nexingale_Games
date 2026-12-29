/** From Idea to Execution: A Complete Trade, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'mixed/idea': {
    intro:
      'A company reports results in ten days and its options are expensive. This lesson extracts the expected move from option prices, states the trading idea, and writes down what would prove it wrong.',
    heads: {
      'How large a night do the prices expect?': 'The implied earnings move',
      'Example: write the idea down': 'Example: stating the trade idea',
      'Example: against whom?': 'Example: a view needs a price',
      'Passing is a trade as well': 'When not to trade',
    },
    summary: [
      'Variances of separate days add, so the implied event move can be separated from the quiet days.',
      'A straddle is a call plus a put at the same strike. It is a position on the size of the move.',
      'A trade idea states what the price implies, what you believe, why others differ, and what would refute you.',
      'If later steps consume the edge, do not trade.',
    ],
    checks: [
      q(
        t`Total variance to expiry is $0.0100$ and the quiet days contribute $0.0036$. What move does the market imply for the event?`,
        ['8%', '6%', '10%', '0.64%'],
        t`$\sqrt{0.0100-0.0036}=0.08$.`,
      ),
      q(
        t`You sell a straddle at strike $1000$ for ₹80. The share ends at $1050$. What do you earn?`,
        ['₹30', '₹80', '−₹50', '₹130'],
        t`You received $80$ and pay the distance of $50$.`,
      ),
      q(
        'You believe that a share will move a lot, and the option price already implies the same move. What is your edge?',
        ['None', 'Large, because the move is large', 'It depends on the direction'],
        'An edge is the difference between your belief and the price.',
      ),
    ],
  },
  'mixed/evidence': {
    intro:
      'The trade idea is tested on 24 past earnings events. This lesson estimates the typical move with its error, combines it with prior knowledge, and asks what a sample without extreme events can say.',
    heads: {
      'The size of a night, with its error': 'Estimating the event move',
      'Example: 24 nights, and a verdict': 'Example: is the gap significant?',
      'Example: mix two opinions': 'Example: a Bayesian estimate',
      'The night that is not in the data': 'Rare events missing from the sample',
      'Example: how a machine would fool you': 'Example: data leakage',
      'Same company, new story': 'Changes over time',
    },
    swaps: [
      [
        'it would be even less, topic 18.8.',
        'it would be even less (see “The Sharpe Ratio and Backtest Overfitting”).',
      ],
    ],
    summary: [
      t`The error of an estimated event size falls only with $1/\sqrt n$.`,
      t`With 24 events, the gap between $7.5\%$ and $5.9\%$ is only about one standard error.`,
      t`A prior from other companies and the sample are weighted by $1/\text{error}^2$.`,
      t`Rule of three: an event never seen in $n$ trials may still have probability up to about $3/n$.`,
    ],
    checks: [
      q(
        t`No extreme move occurred in $60$ events. Up to about which probability is still plausible at the 95% level?`,
        ['5%', '0%', '1.7%', '60%'],
        t`$3/60$.`,
      ),
      q(
        t`The implied move is $8\%$ and your estimate is $6\%$ with a standard error of $2\%$. How strong is the evidence?`,
        [
          'One standard error, which is weak',
          'Two standard errors, which is significant',
          'It is proof',
        ],
        t`$(8-6)/2=1$.`,
      ),
      q(
        t`A prior of $6$ with error $1$ meets a sample estimate of $8$ with error $1$. What is the combined estimate?`,
        ['7', '6', '8', '14'],
        'Equal errors give equal weights.',
      ),
    ],
  },
  'mixed/value': {
    intro:
      'This lesson values the straddle under your own beliefs and compares it with the market price. It includes a rare extreme move in the valuation and finds how often it must happen for the edge to vanish.',
    heads: {
      'A straddle in your head': 'A quick straddle formula',
      'Example: your price': 'Example: valuing with your beliefs',
      'A night with two faces': 'A mixture of normal and extreme moves',
      'Example: how wrong must you be?': 'Example: the break-even probability',
      'Example: which option is too dear?': 'Example: comparing strikes',
      'The price is right for the hedge, not for you': 'Price and expected value',
    },
    swaps: [
      ['formula of topic 10.4 says', 'formula says'],
      ['to copy an option, topic 10.4.', 'to copy an option.'],
    ],
    summary: [
      t`A straddle at the money is worth about $0.8\,S\sqrt w$, where $w$ is the total variance to expiry.`,
      'The edge is the market price minus the value under your beliefs.',
      'With uncertain event size, the value is the probability-weighted mean over the cases.',
      'The break-even probability shows how wrong your beliefs must be before the edge is gone.',
    ],
    checks: [
      q(
        t`A share is at $1000$ and total variance to expiry is $0.0025$. About what is the straddle worth?`,
        ['₹40', '₹50', '₹20', '₹80'],
        t`$0.8\times1000\times0.05$.`,
      ),
      q(
        t`The straddle is worth ₹60 in a normal case and ₹110 in an extreme case with probability $10\%$. What is its value?`,
        ['₹65', '₹60', '₹85', '₹110'],
        t`$0.9\times60+0.1\times110$.`,
      ),
      q(
        'The market price is ₹75 in the same setting. At which probability of the extreme case is it fair?',
        ['30%', '10%', '15%', '50%'],
        t`$60+50p=75$.`,
      ),
    ],
  },
  'mixed/size': {
    intro:
      'A favourable trade can still ruin its owner if it is too large. This lesson compares a sold straddle with an iron butterfly, applies the Kelly criterion, and sets limits by the worst case and the margin.',
    heads: {
      'Kelly with a bell curve, and why it kills you': 'Kelly sizing with fat tails',
      'Example: the limits come first': 'Example: sizing by the worst case',
      'Bet half of what you think is best': 'Half Kelly',
      'Example: the broker has a say': 'Example: a margin call',
      'It is one bet': 'Correlated positions',
    },
    swaps: [
      [t`Which $n$ is best, topic 14.12?`, t`Which $n$ is best (see “The Kelly Criterion”)?`],
    ],
    summary: [
      'A sold straddle has no maximum loss. Bought wings turn it into an iron butterfly with a fixed one.',
      t`The normal approximation $n^*=\mu/s^2\times W$ ignores extreme losses and gives too large a size.`,
      'Fix the loss you accept in a very bad case, and derive the size from it.',
      'Leave spare cash for higher margins after a bad move.',
    ],
    checks: [
      q(
        'An iron butterfly brings ₹50 and its wings are ₹120 away. What is the largest loss per share?',
        ['₹70', '₹120', '₹50', '₹170'],
        'Distance to the wing less the premium received.',
      ),
      q(
        t`You have ₹10 lakh and accept a loss of $5\%$ in the bad case. One lot loses ₹12,500 then. How many lots may you sell?`,
        ['4', '8', '2', '40'],
        '₹50,000 divided by ₹12,500.',
      ),
      q(
        'You sell straddles on ten banks. Why is this not ten independent bets?',
        [
          'In a crisis they all lose together',
          'The premiums are different',
          'The strikes are different',
        ],
        'Extreme moves are correlated, so the limit should treat them as one position.',
      ),
    ],
  },
  'mixed/entry': {
    intro:
      'Part of the edge is lost when entering the position. This lesson measures the bid–ask spread in rupees and in volatility, compares market and limit orders, and splits the implementation shortfall into its parts.',
    heads: {
      'Example: the spread in the only unit that counts':
        'Example: the spread as a share of the edge',
      'The same spread in volatility': 'The spread in volatility points',
      'Wait at the middle, or take?': 'Limit order or market order',
      'Example: too big for the book': 'Example: market impact of a large order',
      'Example: on the desk, the shortfall': 'Example: implementation shortfall',
      'Who takes the other side?': 'Adverse selection',
    },
    swaps: [
      ['Topic 18.3 again.', 'This is adverse selection again.'],
      ['Root law, topic 18.4:', 'Square-root law (see “Market Impact and the Square-Root Law”):'],
      [
        'spread exists, topic 18.1.',
        'spread exists (see “The Bid–Ask Spread: Glosten–Milgrom and Roll”).',
      ],
      ['volume is high, topic 17.3.', 'volume is high.'],
    ],
    summary: [
      'Each option traded at the market costs half of its spread. More legs cost more.',
      t`An at-the-money option changes by about $0.4\,S\sqrt T/100$ for one volatility point.`,
      t`A limit order at the middle is better if the fill probability exceeds $d/(h+d)$.`,
      'The shortfall is the gap between the price at the decision and the average price achieved.',
    ],
    checks: [
      q(
        'Four options are each quoted ₹2 wide. What does it cost to enter at market prices?',
        ['₹4', '₹8', '₹2', '₹1'],
        'Four half spreads of ₹1.',
      ),
      q(
        'The half spread is ₹1, and an unfilled order costs ₹0.50 because the price moves away. Above which fill probability is waiting better?',
        ['One third', 'One half', 'Two thirds', '100%'],
        t`$0.5/(1+0.5)$.`,
      ),
      q(
        'You decide to sell at ₹80 and sell at ₹77.50 on average. What is the shortfall?',
        ['₹2.50', '₹77.50', '₹1.25', 'Zero'],
        'It is measured from the price at the time of the decision.',
      ),
    ],
  },
  'mixed/hedge': {
    intro:
      'Before the event the share price moves, and the position picks up unwanted directional risk. This lesson derives the daily result of a hedged seller, compares hedging schedules, and shows what a hedge cannot remove.',
    heads: {
      'What a hedged seller earns in a day': 'Daily profit of a hedged option seller',
      'Example: the evening before': 'Example: the delta before the event',
      'How often? A square root and a third root': 'The optimal hedging frequency',
      'Example: a machine as hedger': 'Example: a trained hedger',
      'A stop order is not a hedge': 'Stop orders and price gaps',
    },
    swaps: [
      ['Taylor, topic 8.4:', 'Expand with Taylor:'],
      ['together, topic 11.1:', 'together:'],
      ['a typical move, topic 11.4.', 'a typical move.'],
      ['with costs, topic 11.4.', 'with costs (see “Transaction Costs and Gap Risk”).'],
      ['a jump, topic 11.5.', 'a jump.'],
      ['on nights, topic 18.6.', 'on nights (see “Pairs Trading and Statistical Arbitrage”).'],
    ],
    summary: [
      'A hedged seller earns the difference between implied and realised variance, weighted by gamma.',
      'Daily hedging removes the risk of the quiet days, but not the jump at the event.',
      t`The best number of hedges grows with the $2/3$ power of risk aversion over cost.`,
      'A stop order cannot protect against a gap, since no trade happens in between.',
    ],
    checks: [
      q(
        'A hedged option seller sees a day with a smaller move than implied. What is the result?',
        ['A profit', 'A loss', 'Zero'],
        'Time decay received exceeds the loss from gamma.',
      ),
      q(
        t`Your short straddle has a delta of $+0.30$ per share. How do you neutralise it?`,
        ['Sell 0.30 shares', 'Buy 0.30 shares', 'Buy another straddle'],
        'A short share position offsets positive delta.',
      ),
      q(
        t`The daily hedging error has standard deviation $40$ with one hedge. About what is it with $16$ hedges?`,
        ['10', '2.5', '40', '20'],
        t`The variance falls like $1/n$, so the error falls like $1/\sqrt n$.`,
      ),
    ],
  },
  'mixed/night': {
    intro:
      'After the announcement, implied volatility collapses and the share price jumps. This lesson explains the volatility crush, shows how to act on the next morning, and attributes the profit to its sources.',
    heads: {
      'Where do thirty-five rupees come from if nothing moves?': 'The volatility crush',
      'Example: stay or go?': 'Example: hold or close the position?',
      'Example: the bad morning': 'Example: managing a large loss',
      'Explain every rupee': 'Profit and loss attribution',
      'The plan was made by someone calmer': 'Follow the written plan',
    },
    swaps: [
      ['Ask the question of topic 14.11:', 'Ask one question:'],
      [
        'disasters of topic 14.13',
        'disasters in the lesson “Case Studies: Barings, LTCM and Others”',
      ],
    ],
    summary: [
      'The event’s variance leaves the option price at the announcement. This drop is the volatility crush.',
      'The seller gains the crush and loses from the size of the move.',
      'After the event the original idea is finished. Decide on the remaining position as if it were new.',
      'Attribution splits the result into time, move, volatility and costs.',
    ],
    checks: [
      q(
        'A straddle is worth ₹70 before the event and would be worth ₹35 after it with an unchanged share price. How large is the crush?',
        ['₹35', '₹70', '₹105', 'Zero'],
        'It is the change in value with the share price held fixed.',
      ),
      q(
        'Your sold straddle gains ₹35 from the crush and loses ₹20 from the move, and costs are ₹3. What is the result?',
        ['₹12', '₹15', '₹35', '₹58'],
        t`$35-20-3$.`,
      ),
      q(
        'The event is over and a small edge remains, with a large unhedged swing. What should you ask?',
        [
          'Would I open this position today?',
          'How much have I won so far?',
          'What was my entry price?',
        ],
        'Past gains and the entry price do not affect future results.',
      ),
    ],
  },
  'mixed/verdict': {
    intro:
      'One result says little about the quality of a decision. This lesson reveals the true odds of the example, repeats the trade many times, and ranks which choices mattered most.',
    heads: {
      'How many trades until you know?': 'Trades needed to detect an edge',
      'Example: two traders after a year': 'Example: comparing two traders',
      'Which choice mattered?': 'Ranking the decisions',
      'Example: the diary': 'Example: a trading journal',
      'What this market hides': 'Limits of the simulation',
    },
    swaps: [
      ['as the size chapter showed:', 'as the lesson “Position Sizing” showed:'],
      ['Which chapter of this trade did they skip?', 'Which step of this trade did they skip?'],
      [
        'by luck as well, topic 18.8.',
        'by luck as well (see “The Sharpe Ratio and Backtest Overfitting”).',
      ],
    ],
    summary: [
      'Judge a decision by the odds at the time, not by one outcome.',
      t`About $(2s/\mu)^2$ trades are needed to detect an edge $\mu$ with swing $s$ at two standard errors.`,
      'Hedging lowers the swing, so the edge shows up in fewer trades.',
      'Side and size matter most. Entry and exit matter least in this example.',
    ],
    checks: [
      q(
        'A strategy earns ₹10 per trade with a standard deviation of ₹50. How many trades are needed to see the edge at two standard errors?',
        ['100', '25', '10', '50'],
        t`$(2\times50/10)^2$.`,
      ),
      q(
        'A hedge halves the swing and leaves the edge unchanged. How does the number of trades needed change?',
        ['It falls to a quarter', 'It halves', 'It stays the same'],
        t`The number grows with the square of $s$.`,
      ),
      q(
        t`Your friend shows the best of $50$ simulated plans. What is the problem?`,
        ['The best result is partly luck', 'Fifty plans are too few', 'The plans are correlated'],
        'Test the chosen plan on new simulations before trusting it.',
      ),
    ],
  },
};

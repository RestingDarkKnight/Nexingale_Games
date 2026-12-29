/** Market Microstructure, Market Making and Execution, finished: see types.ts. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'book/organised': {
    intro:
      'A market brings buyers and sellers together, and its design decides who waits and who pays. This lesson compares the three main designs, which are the call auction, the dealer market and the order book. It then finds the price at which an auction clears.',
    heads: {
      'Call auction': 'Call auction',
      'Why one price is a good idea': 'Why a single clearing price maximises total gains',
      'Example: ring the bell': 'Example: finding the auction price',
      'Example: what is it worth not to wait?': 'Example: the price of immediacy',
      'Example: on the desk, liquid means three things': 'Example: tightness, depth and resilience',
      'Trading is not free, and is not a game against nobody': 'Every trade has a counterparty',
    },
    swaps: [
      [
        'These are inventory risk and adverse selection, topics 18.1 to 18.3.',
        'These are inventory risk and adverse selection, the subject of the section “Market Making”.',
      ],
      [
        'Part 18 answers this from their side of the table.',
        'The section “Market Making” answers this from their side.',
      ],
    ],
    summary: [
      'A call auction makes traders wait, a dealer charges a spread, and an order book lets you choose between the two.',
      'The auction price is the one at which most shares change hands. All trades happen at that price.',
      'The spread is the price of immediacy: someone else carries the risk of waiting.',
      'Liquidity has three parts: tightness, depth and resilience.',
    ],
    checks: [
      q(
        'Buyers want 10 shares at up to ₹52 and 6 more at up to ₹51. Sellers offer 8 from ₹50 and 5 more from ₹51. How many shares trade at ₹51?',
        ['13', '16', '10', '8'],
        t`At ₹51 buyers want $16$ and sellers offer $13$. The smaller number trades.`,
      ),
      q(
        'What does a dealer sell to a client who wants to trade at once?',
        ['Immediacy', 'Information', 'A guaranteed profit'],
        'The dealer trades now and carries the price risk until the other side arrives. The spread pays for it.',
      ),
      q(
        'A share has a spread of one tick, but only a few shares wait at each price. How should you describe it?',
        ['Tight but not deep', 'Deep but not tight', 'Liquid for every order size'],
        'A small order trades cheaply. A large one eats through many prices.',
      ),
    ],
  },
  'book/orders': {
    intro:
      'The limit order book is the list of all waiting orders, sorted by price and then by time. This lesson defines limit orders, market orders and cancellations, shows how a market order moves through the book, and works out when it is better to wait than to trade at once.',
    heads: {
      'Example: walk the book': 'Example: a market order that uses several price levels',
      'Should you post or take?': 'Limit order or market order: the break-even fill probability',
      'Example: on the desk, a place in the queue': 'Example: the value of queue position',
      'What you see is not what you can get': 'Displayed and available liquidity',
    },
    summary: [
      'A limit order names its worst price and may wait. A market order trades at once at the prices available.',
      t`Bid $b$, ask $a$, spread $s=a-b$, mid price $\tfrac{a+b}2$.`,
      'Priority goes by price, then on most share markets by time.',
      t`Posting beats taking if the fill probability is above $p^*=\dfrac d{d+2h}$.`,
    ],
    checks: [
      q(
        'The ask shows 100 shares at ₹20.00 and 300 at ₹20.10. You buy 200 at market. What is your average price?',
        ['₹20.05', '₹20.00', '₹20.10', '₹20.07'],
        t`$100$ at $20.00$ and $100$ at $20.10$.`,
      ),
      q(
        'The bid is ₹99.90 and the ask ₹100.10. What are the spread and the mid price?',
        ['₹0.20 and ₹100.00', '₹0.10 and ₹100.00', '₹0.20 and ₹99.90'],
        t`$100.10-99.90=0.20$, and the mid is half way.`,
      ),
      q(
        t`The half spread is $h=1$ paisa. If your order is not filled, the price runs away by $d=2$ paise. Above which fill probability is posting better?`,
        ['50%', '67%', '33%', '25%'],
        t`$\tfrac d{d+2h}=\tfrac24$.`,
      ),
    ],
  },
  'book/real-books': {
    intro:
      'Trade prices jump between the bid and the ask even when nothing has happened, and this inflates any volatility measured over short intervals. This lesson derives Roll’s estimate of the spread from trade prices and shows how to measure volatility correctly.',
    heads: {
      'Find the spread without seeing the book': 'Derivation of Roll’s spread estimator',
      'Example: read the spread from trades': 'Example: estimating the spread from trades',
      'How the jumping spoils volatility': 'The effect of the bounce on measured variance',
      'Example: on the desk, a volatility that is too high': 'Example: an overstated volatility',
      'A reversal that nobody can earn': 'The bounce is not a trading signal',
    },
    swaps: [
      [
        'and part 18 shows how much of it is left',
        'and the lesson “Market Making Profit and Loss” shows how much of it is left',
      ],
    ],
    summary: [
      'Large-tick shares have long queues and a spread of one tick. Small-tick shares have short queues and a spread that varies.',
      t`Roll: $s=2\sqrt{-\operatorname{Cov}(\Delta p_t,\Delta p_{t+1})}$.`,
      t`Measured over $k$ trades, the variance per trade is $\sigma^2+\dfrac{s^2}{2k}$.`,
      'Use mid prices or longer intervals to measure volatility.',
    ],
    checks: [
      q(
        t`Neighbouring trade price changes have covariance $-0.0004$. What is Roll’s spread?`,
        ['0.04', '0.02', '0.0008', '0.08'],
        t`$2\sqrt{0.0004}=0.04$.`,
      ),
      q(
        'You measure variance per trade over 1 trade and then over 100 trades. What does the bid–ask bounce do?',
        [
          'It inflates the first far more',
          'It inflates both by the same amount',
          'It inflates the second far more',
        ],
        t`The extra term is $\tfrac{s^2}{2k}$, which falls with $k$.`,
      ),
      q(
        'A back-test buys at the bid and sells at the ask at once, with every order filled. What is it earning?',
        [
          'The spread, which it could not collect so easily',
          'A true reversal of the price',
          'The trend',
        ],
        'Real orders wait in a queue and are often filled just when the price moves against them.',
      ),
    ],
  },
  'book/queues': {
    intro:
      'At the best prices, orders join and leave two queues, and the price moves when one of them empties. This lesson models the queues as Markov chains. It derives the probability that the price rises next and the probability that your order is filled.',
    heads: {
      'The queue model': 'The birth–death queue model',
      'How long does one queue live?': 'Expected time until a queue is empty',
      'The race': 'The probability that the price moves up',
      'Example: check it against Tokyo': 'Example: comparison with data from Tokyo',
      'The micro-price': 'The micro-price',
      'Example: on the desk, will I be filled?': 'Example: fill probability by queue position',
      'Everyone sees the same queues': 'Limits of the queue signal',
    },
    swaps: [['of topic 6.1', 'of the lesson “The Gambler’s Ruin Problem”']],
    summary: [
      t`A queue of length $n$ grows at rate $\lambda$ and shrinks at rate $\mu+\theta n$.`,
      'The next price move is a race: the side whose queue empties first gives way.',
      t`Micro-price: $\dfrac{b\cdot\text{ask}+a\cdot\text{bid}}{a+b}$, for sizes $b$ at the bid and $a$ at the ask.`,
      'An order near the front of the queue has a much better chance to be filled.',
    ],
    checks: [
      q(
        'Bid ₹10.00 with 300 shares, ask ₹10.10 with 100 shares. What is the micro-price?',
        ['₹10.075', '₹10.025', '₹10.05', '₹10.10'],
        t`$\tfrac{300\cdot10.10+100\cdot10.00}{400}=10.075$. The long bid queue pulls it towards the ask.`,
      ),
      q(
        t`Without cancellations, $\mu=5$ and $\lambda=3$ per second. How long does a queue of $10$ last on average?`,
        ['5 seconds', '2 seconds', '10 seconds', '1.25 seconds'],
        t`$\tfrac n{\mu-\lambda}=\tfrac{10}2$.`,
      ),
      q(
        'The bid queue is short and the ask queue is long. Where will the price probably move next?',
        ['Down', 'Up', 'The queues say nothing about it'],
        'The short queue is more likely to empty first. When the bid empties, the price falls.',
      ),
    ],
  },
  'book/order-flow': {
    intro:
      'Trades arrive in clusters, and a buy is often followed by more buys. This lesson models the clusters with a Hawkes process, in which each event raises the rate of the next ones. It then explains the long memory of trade signs by large orders that are split into many small ones.',
    heads: {
      'Hawkes process': 'The Hawkes process',
      'How much is echo?': 'Branching ratio and mean rate',
      'Example: how feverish is this share?': 'Example: estimating the branching ratio',
      'The elephant in small steps': 'Order splitting and long memory',
      'Example: what is the next order?': 'Example: predicting the sign of a later order',
      'Example: on the desk, why split at all?': 'Example: why large orders are split',
      'If orders can be foretold, why not the price?':
        'Predictable order signs, unpredictable returns',
    },
    summary: [
      t`Hawkes process: every event adds $g$ further events on average, with $g<1$.`,
      t`Mean rate $\dfrac{\phi_0}{1-g}$. Over long windows, variance over mean is $\dfrac1{(1-g)^2}$.`,
      t`Trade signs have long memory: their correlation falls like $\ell^{-\gamma}$ with $\gamma<1$.`,
      t`Splitting orders whose sizes follow a power law $\zeta$ gives $\gamma=\zeta-1$.`,
      'Expected orders move the price less than surprising ones.',
    ],
    checks: [
      q(
        t`The branching ratio is $g=0.8$ and the mean rate is $10$ trades a second. How many are not triggered by other trades?`,
        ['2 a second', '8 a second', '50 a second', '5 a second'],
        t`$\phi_0=(1-g)\bar\phi=0.2\cdot10$.`,
      ),
      q(
        'Over long windows the variance of the count is 4 times the mean. What is the branching ratio?',
        ['0.5', '0.75', '0.25', '4'],
        t`$\tfrac1{(1-g)^2}=4$, so $1-g=\tfrac12$.`,
      ),
      q(
        'Why do trade signs stay correlated for so long?',
        [
          'Large orders are split into many small ones',
          'Prices are easy to predict',
          'Exchanges process orders slowly',
        ],
        'All the pieces of one large order have the same sign, and working it can take days.',
      ),
    ],
  },
  'book/limit': {
    intro:
      'With thousands of orders in a few seconds, single orders stop mattering and the queues behave like Brownian motion. This lesson derives the probability of the next price move in that limit. It then finds the average shape of the book, which leads to a square-root law of price impact.',
    heads: {
      'The race as an angle': 'The probability of a rise in the diffusion limit',
      'Example: three hundred against nine hundred': 'Example: queues of 300 and 900',
      'How long until the price moves?': 'The time until the next price move',
      'The book as a curve': 'The average shape of the order book',
      'Example: on the desk, which picture for which clock?':
        'Example: choosing a model for a time scale',
      'What blurs away': 'What the diffusion limit leaves out',
    },
    swaps: [
      ['of topic 8.2', 'of the lesson “Hitting Times and the Running Maximum”'],

      [
        'the price alone, part 8.',
        'the price alone, as in “Measure Theory and Stochastic Calculus”.',
      ],
    ],
    summary: [
      t`For independent queues, the price rises next with probability $\tfrac2\pi\arctan\tfrac ba$.`,
      t`The probability that the price has not moved by time $t$ falls like $\tfrac1t$, so long waits are common.`,
      t`Near the price the average book grows linearly, so the volume within distance $x$ grows like $x^2$.`,
      t`Buying $Q$ therefore moves the price in proportion to $\sqrt Q$.`,
    ],
    checks: [
      q(
        'The two queues are independent and of equal size. What is the probability that the price rises next?',
        ['0.5', '0.25', t`$\tfrac2\pi$`, '0.79'],
        t`$\tfrac2\pi\arctan1=\tfrac2\pi\cdot\tfrac\pi4$.`,
      ),
      q(
        'In the linear book, you buy four times as much. How much further does the price move?',
        ['2 times as far', '4 times as far', '16 times as far'],
        t`The volume within a distance grows like $x^2$, so $x$ grows like $\sqrt Q$.`,
      ),
      q(
        'You decide on trades over milliseconds. Which model fits?',
        ['Single orders and queues', 'The price alone, as a diffusion', 'The smooth average book'],
        'Queue position matters at that scale, and the smooth models have no queue position.',
      ),
    ],
  },
  'book/simulate': {
    intro:
      'In a zero-intelligence model, orders arrive, trade and are cancelled at random. This lesson simulates such a market and compares it with real data. The rules of the order book alone explain the spread and the depth, but not fat tails, clustering or reactions to other traders.',
    heads: {
      'How many orders wait?': 'Derivation of the average depth',
      'The simulation in four lines': 'The simulation algorithm',
      'Example: turn one knob at a time': 'Example: how each rate changes the spread',
      'Example: where the monkeys fail': 'Example: volatility at short and long horizons',
      'Example: on the desk, is it fast enough?': 'Example: simulation speed for training',
      'Test the engine like a bank tests its vault': 'Testing a matching engine',
    },
    swaps: [
      [
        'The gap between the monkeys and the market is the work of the thinkers.',
        'The gap between the model and the market is the work of traders who react.',
      ],
    ],
    summary: [
      t`In balance the average number of waiting orders is $N=\dfrac{2(K\lambda-\mu)}\nu$.`,
      'To simulate exactly: add all rates, draw an exponential time, then pick an event in proportion to its rate.',
      'Random order flow gives a realistic spread and depth.',
      'It does not give fat tails, clustering or other traders who react to you.',
    ],
    checks: [
      q(
        t`$K=10$, $\lambda=1$, $\mu=4$ and $\nu=0.1$. How many orders wait on average?`,
        ['120', '60', '200', '12'],
        t`$\tfrac{2(10-4)}{0.1}=120$.`,
      ),
      q(
        'Market orders become more frequent and nothing else changes. What happens to the spread?',
        ['It widens', 'It narrows', 'It does not change'],
        'More of the orders near the best prices are taken before new ones arrive.',
      ),
      q(
        'A strategy earns well against a zero-intelligence market. What does that show?',
        [
          'Little, because nobody there reacts to it',
          'That it will earn in a real market',
          'That the simulator has a bug',
        ],
        'Random traders leave price patterns that real traders have already removed.',
      ),
    ],
  },
  'execution/spread': {
    intro:
      'The bid–ask spread pays for three things: costs, inventory risk and adverse selection, which is trading with someone who knows more. This lesson derives the spread from adverse selection alone in the Glosten–Milgrom model, then finds how an informed trader hides in the order flow in Kyle’s model.',
    heads: {
      'Three parts of the spread': 'Components of the spread',
      'The price of not knowing': 'The Glosten–Milgrom model',
      'Example: two quotes': 'Example: quotes before and after a trade',
      'How hard should the one who knows trade?': 'Kyle’s model of informed trading',
      'Example: on the desk, what is a secret worth?': 'Example: the value of private information',
      'You are the other people': 'Who pays for the spread',
    },
    summary: [
      'The spread covers costs, inventory risk and adverse selection.',
      t`Glosten–Milgrom: with values $H$ and $L$ equally likely and a share $\pi$ of informed traders, the first spread is $\pi(H-L)$.`,
      t`Kyle: the price moves by $\lambda=\dfrac{\sigma_v}{2\sigma_u}$ per share of net order flow.`,
      'Every trade carries information, so quotes move after it.',
    ],
    checks: [
      q(
        'A share is worth ₹100 or ₹140 with equal chance, and 10% of traders know which. What is the first spread?',
        ['₹4', '₹40', '₹10', '₹2'],
        t`$\pi(H-L)=0.1\cdot40$.`,
      ),
      q(
        'Ordinary trading volume in Kyle’s model rises. What happens to the price impact of one share?',
        ['It falls', 'It rises', 'It does not change'],
        t`$\lambda=\tfrac{\sigma_v}{2\sigma_u}$. More ordinary flow hides the informed orders better.`,
      ),
      q(
        'Why does a market maker raise the quotes after a buy?',
        ['The buyer may be informed', 'The maker’s costs went up', 'The exchange requires it'],
        'A buy is more likely when the value is high, so the expected value rises.',
      ),
    ],
  },
  'execution/quoting': {
    intro:
      'A market maker earns the spread but collects inventory whose value can fall. The Avellaneda–Stoikov model gives the best bid and ask as a function of inventory, volatility and time left. This lesson derives it in two steps, the reservation price and then the optimal spread.',
    heads: {
      'Step one: what is it worth to you?': 'Derivation of the reservation price',
      'Step two: how far away do you stand?': 'Derivation of the optimal spread',
      'Example: three shares too many': 'Example: quotes with a long inventory',
      'Example: what does leaning cost?': 'Example: inventory-based and symmetric quotes',
      'What the formula does not know': 'Limits of the model',
    },
    summary: [
      t`Reservation price: $r=s-q\,\gamma\,\sigma^2\tau$. A long inventory lowers both quotes.`,
      t`Optimal spread: $\gamma\sigma^2\tau+\dfrac2\gamma\ln\left(1+\dfrac\gamma k\right)$.`,
      'Adjusting quotes to inventory gives up a little income and removes most of the risk.',
      'The model ignores adverse selection, ticks and queues.',
    ],
    checks: [
      q(
        t`$s=200$, $q=4$, $\gamma=0.1$, $\sigma=2$ and $\tau=1$. What is the reservation price?`,
        ['198.40', '201.60', '199.60', '200.00'],
        t`$200-4\cdot0.1\cdot4=198.40$.`,
      ),
      q(
        'You are short. Where do you place your quotes, compared with a flat position?',
        ['Higher', 'Lower', 'At the same level'],
        'You want to buy back, so you bid higher and make it less attractive to buy from you.',
      ),
      q(
        t`The close comes nearer, so $\tau$ falls. What happens to the inventory adjustment?`,
        ['It shrinks', 'It grows', 'It stays the same'],
        t`The adjustment is $q\gamma\sigma^2\tau$. In this model less time means less risk from the shares you hold.`,
      ),
    ],
  },
  'execution/account': {
    intro:
      'A market maker’s gross income is the spread, and the main cost is the price move that follows each trade. This lesson defines the response function and the realised spread, derives the profit per share, and shows how thin the margin is.',
    heads: {
      'Response and realised spread': 'Response function and realised spread',
      'Profit per share': 'Derivation of the profit per share',
      'Example: one trader in five': 'Example: break-even share of informed trades',
      'Being filled is bad news': 'Adverse selection in a large-tick share',
      'Example: on the desk, a year of accounts': 'Example: a year of market making',
      'A calm chart is not a safe one': 'Tail risk and position limits',
    },
    swaps: [[', topic 14.6.', ' (see “Credit Default Swaps and CDOs”).']],
    summary: [
      t`Response $R(\ell)$: the average move of the mid in the direction of a trade, $\ell$ trades later.`,
      t`Profit per share before fees: $\dfrac s2-R(\ell)$.`,
      'Competition pushes the half spread close to the response, so margins are thin.',
      'Many small gains and rare large losses: limits on position and loss are essential.',
    ],
    checks: [
      q(
        'The half spread is 3 paise, the response 2.4 paise and the fees 0.2 paise. What is the profit per share?',
        ['0.4 paise', '0.6 paise', '2.8 paise', '−0.4 paise'],
        t`$3-2.4-0.2$.`,
      ),
      q(
        'The half spread is 4 paise, and a share of trades is followed by a move of 20 paise against you. Which share makes you break even?',
        ['20%', '5%', '25%', '80%'],
        t`$4=x\cdot20$.`,
      ),
      q(
        'You post at the bid. In which case are you most likely to be filled?',
        [
          'When the price is about to fall',
          'When the price is about to rise',
          'It does not matter',
        ],
        'If the price falls through your level, everyone there is filled. If it rises, only the front of the queue is.',
      ),
    ],
  },
  'execution/impact': {
    intro:
      'A large order moves the price against itself. The size of the move follows a square-root law that holds across many markets. This lesson uses the law to estimate trading costs, derives how impact decays, and finds how much capital a trading idea can carry.',
    heads: {
      'The square root law': 'The square-root law of price impact',
      'Example: one percent is not little': 'Example: the impact of 1% of daily volume',
      'What do you pay on average?': 'Derivation of the average cost',
      'Impact must fade, and we can say how fast': 'The decay of impact',
      'Example: watch the track fade': 'Example: the price after the order ends',
      'Example: on the desk, can the idea carry the size?': 'Example: the capacity of a strategy',
      'Your cost is hidden in noise': 'Measuring impact in noisy data',
    },
    summary: [
      t`$I(Q)=Y\sigma\sqrt{\dfrac QV}$, with $Y$ near $1$.`,
      t`The average cost over the order is $\tfrac23I(Q)$, so the cost in rupees grows like $Q^{3/2}$.`,
      t`Impact fades like $\ell^{-\beta}$ with $\beta=\tfrac{1-\gamma}2$, which keeps returns unpredictable.`,
      'Every strategy has a capacity, beyond which costs take the whole gain.',
    ],
    checks: [
      q(
        t`Daily volatility is $1\%$ and you buy $4\%$ of the daily volume. What is the impact, with $Y=1$?`,
        ['0.2%', '0.04%', '1%', '0.4%'],
        t`$1\%\cdot\sqrt{0.04}$.`,
      ),
      q(
        'You trade 9 times the size on the same day. By what factor does the cost in rupees grow?',
        ['27', '9', '3', '81'],
        t`$9^{3/2}=27$.`,
      ),
      q(
        'You split an order between two brokers who trade on the same day. Does the impact fall?',
        ['No, the market sees the same total', 'Yes, by half', 'Yes, by the square root of two'],
        'The law depends on the total size traded, not on who sends the pieces.',
      ),
    ],
  },
  'execution/optimal-execution': {
    intro:
      'Selling a large position quickly is expensive, and selling it slowly is risky. The Almgren–Chriss model balances market impact against price risk. This lesson solves it by hand and obtains the optimal trading schedule.',
    heads: {
      'First, no fear: just minimise cost': 'The minimum-cost schedule: TWAP and VWAP',
      'Now with fear': 'Derivation of the optimal schedule with risk',
      'Example: on the desk, ₹50 crore by the evening': 'Example: selling ₹50 crore in one day',
      'The price of calm': 'The efficient frontier of execution',
      'Example: should you use limit orders?': 'Example: limit orders within a schedule',
      'Which question did the client ask?': 'Choosing the benchmark',
    },
    summary: [
      'Implementation shortfall: the value at the decision price, less what you received.',
      'Without risk aversion, trade at an even pace (TWAP), or in proportion to volume (VWAP).',
      t`With risk aversion: $x(t)=X\,\dfrac{\sinh\kappa(T-t)}{\sinh\kappa T}$, with $\kappa=\sigma\sqrt{\lambda/\eta}$.`,
      'Near TWAP, a little more speed removes risk at almost no extra cost.',
    ],
    checks: [
      q(
        'You decide to sell 1,000 shares at ₹50.00 and receive ₹49.80 on average. What is the implementation shortfall?',
        ['₹200', '₹20', '₹49,800', '₹1,000'],
        t`$1000\cdot0.20$.`,
      ),
      q(
        'You become more risk averse. How does the optimal schedule change?',
        ['You sell more at the start', 'You sell more at the end', 'You sell at an even pace'],
        t`$\kappa$ rises with $\lambda$, and the unsold amount falls faster at first.`,
      ),
      q(
        t`Impact is linear and you do not mind risk. The day has two equal halves. How do you sell $X$ shares?`,
        [
          t`$\tfrac X2$ in each half`,
          t`All of $X$ in the first half`,
          t`$\tfrac{2X}3$, then $\tfrac X3$`,
        ],
        t`The cost $v_1^2+v_2^2$ with $v_1+v_2=X$ is smallest when both are equal.`,
      ),
    ],
  },
  'execution/stat-arb': {
    intro:
      'A pairs trade bets that the gap between two related shares returns to its average. This lesson derives the Sharpe ratio of a mean-reverting gap, sets entry thresholds after costs, and shows how the trade fails when the relation breaks.',
    heads: {
      'What can a gap earn?': 'Derivation of the Sharpe ratio',
      'Example: when to open': 'Example: entry thresholds and costs',
      'Example: a trade on an event': 'Example: merger arbitrage',
      'Example: on the desk, the lead breaks': 'Example: when the relation breaks',
      'The word arbitrage is a lie here': 'Statistical arbitrage is not arbitrage',
    },
    swaps: [
      [
        'The news says why the lead has broken: the two are no longer alike.',
        'The news explains why the relation has broken: the two are no longer alike.',
      ],
      [
        'had a gap that always came home within three deviations',
        'had a gap that always returned within three deviations',
      ],
      ['just before it comes home', 'just before it returns'],
    ],
    summary: [
      t`The gap follows $dx=-\kappa x\,dt+\sigma\,dW$, with half-life $\tfrac{\ln2}\kappa$.`,
      t`Holding $-x$ units gives a Sharpe ratio of $\sqrt{\kappa/2}$ before costs. Fast reversion is worth more.`,
      'Higher costs call for wider entry thresholds and fewer trades.',
      'Close the trade when the gap passes a limit or lasts too long. The relation may have broken.',
    ],
    checks: [
      q(
        t`A gap has $\kappa=0.0693$ per day. What is its half-life?`,
        ['10 days', '14.4 days', '6.9 days', '1 day'],
        t`$\tfrac{0.693}{0.0693}=10$.`,
      ),
      q(
        t`The speed of reversion $\kappa$ is four times as large. What happens to the Sharpe ratio before costs?`,
        ['It doubles', 'It is four times as large', 'It does not change'],
        t`It is $\sqrt{\kappa/2}$.`,
      ),
      q(
        'A cash bid of ₹300 is made for a share that stood at ₹200. It now trades at ₹270. If a failed deal takes it back to ₹200, what probability does the price imply?',
        ['70%', '90%', '30%', '50%'],
        t`$\tfrac{270-200}{300-200}$.`,
      ),
    ],
  },
  'execution/fast-options': {
    intro:
      'An options market maker keeps hundreds of quotes in line with one moving share price. This lesson works out how long a quote stays safe, tests put–call parity against real bids and asks, and adjusts volatility quotes to the inventory of vega.',
    heads: {
      'How long is a quote good?': 'Derivation of the lifetime of a quote',
      'Example: four seconds': 'Example: a quote that is safe for four seconds',
      'Parity with real quotes': 'Put–call parity with bids and asks',
      'Example: is it there?': 'Example: testing for arbitrage',
      'Example: on the desk, the pile is a surface': 'Example: adjusting quotes to vega inventory',
      'Example: how much evidence is a month?': 'Example: the error of a one-month Sharpe ratio',
      'Fast is a business, not a skill to copy': 'What applies to a private trader',
    },
    swaps: [
      ['The 2024 paper on this reading list tests', 'A 2024 paper tests'],
      ['the methods of part 14', 'the methods of portfolio theory'],
    ],
    summary: [
      t`A quote with half spread $h$ and delta $\Delta$ is safe while the share moves less than $\tfrac h{|\Delta|}$.`,
      t`That takes a time of about $\left(\tfrac h{\sigma\Delta}\right)^2$.`,
      'Test parity with the prices you can trade at. Most apparent arbitrage disappears inside the spreads.',
      'The maker hedges delta at once and controls vega by shifting the volatility quotes.',
    ],
    checks: [
      q(
        'An option quote has a half spread of 20 paise and a delta of 0.4. How far may the share move before the quote can be exploited?',
        ['50 paise', '8 paise', '20 paise', '80 paise'],
        t`$\tfrac{20}{0.4}$.`,
      ),
      q(
        'The half spread doubles. How much longer is the quote safe?',
        ['4 times as long', '2 times as long', 'Just as long'],
        t`The time grows with $h^2$.`,
      ),
      q(
        'You hold too much vega. How do you quote?',
        [
          'Lower your volatility for all options',
          'Raise your volatility for all options',
          'Change only the option you last traded',
        ],
        'Lower quotes attract buyers and discourage sellers across the whole surface, so your vega falls.',
      ),
    ],
  },
  'execution/system': {
    intro:
      'Most trading ideas fail an honest test, and most disasters come from operations. This lesson measures how good a worthless strategy can look after many trials, lists the common errors of back-tests, and sets the limits that a live system needs.',
    heads: {
      'How good does nothing look?': 'The best of N worthless strategies',
      'Example: three lies and a coin': 'Example: three back-test errors on random data',
      'One loop for test and life': 'Event-driven design: one code path',
      'Example: on the desk, the red button': 'Example: limits and the kill switch',
      'Check it before you need it': 'Testing the safeguards',
    },
    summary: [
      t`The best of $N$ worthless rules over $T$ years shows a Sharpe ratio of about $\sqrt{\tfrac{2\ln N}T}$.`,
      'Common errors: look-ahead, missing costs, survivorship and picking the best of many trials.',
      'Run the same event-driven code in the test and in live trading.',
      'Set limits on order rate, position and loss, and test them before you need them.',
    ],
    checks: [
      q(
        'Someone tests 50 worthless rules on 2 years of data. About how large is the best Sharpe ratio by luck alone?',
        ['2.0', '0.7', '0.2', '5.6'],
        t`$\sqrt{\tfrac{2\ln50}2}=\sqrt{3.91}\approx1.98$.`,
      ),
      q(
        'A back-test uses today’s closing price to decide on a trade at that same close. Which error is this?',
        ['Look-ahead', 'Survivorship', 'Missing costs'],
        'The closing price is known only when the close is over.',
      ),
      q(
        'A back-test uses the companies in the index today for the last 15 years. Which error is this?',
        ['Survivorship bias', 'Look-ahead in the closing price', 'Overtrading'],
        'Companies that failed or were removed are missing, so past results look too good.',
      ),
    ],
  },
  'execution/fair': {
    intro:
      'On 6 May 2010, American share prices fell by about nine percent and recovered within half an hour, without any major news. This case study models how volatility and liquidity can feed on each other, compares the rules meant to prevent it, and separates legal trading from manipulation.',
    heads: {
      'Two volatilities, or none': 'A feedback model of volatility and liquidity',
      'Example: a small step too far': 'Example: approaching the critical point',
      'Example: what a pause can do': 'Example: the effect of a trading halt',
      'Example: on the desk, is this allowed?':
        'Example: spoofing, front running and order cancellation',
      'The end of the road, and what it was for': 'Responsibility in markets',
    },
    swaps: [
      [
        'are in part 16 as an example',
        'are examples in the course “Market Efficiency and Behavioural Finance”',
      ],

      [
        'And the first rule of all of this stays the one from part 0. If you cannot derive it, do not bet on it.',
        'And one rule stays first: if you cannot derive it, do not bet on it.',
      ],
    ],
    summary: [
      t`Feedback: $x=n+mx^2$ has a calm solution only if $4mn\le1$.`,
      t`Just before the edge, volatility is twice its news level: $x\to2n$.`,
      'A trading halt interrupts the feedback. It does not remove bad news.',
      'Spoofing and front running are illegal because they deceive someone or break a trust.',
    ],
    checks: [
      q(
        t`$n=2$ in the feedback model. What is the largest $m$ with a calm solution?`,
        ['0.125', '0.25', '0.5', '1'],
        t`$4mn\le1$ gives $m\le\tfrac18$.`,
      ),
      q(
        'A trader posts large bids and means to cancel them, to make others buy. What is this called?',
        ['Spoofing', 'Front running', 'Market making'],
        'The orders give false information about demand. This is illegal in India and in most other markets.',
      ),
      q(
        'Prices fall because of real bad news. What does a trading halt do?',
        ['It delays the fall', 'It prevents the fall', 'It makes the fall larger in every case'],
        'It gives people time to think, but the value has still changed.',
      ),
    ],
  },
};

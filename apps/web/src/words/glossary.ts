/**
 * The words of the platform in plain English. `means` is the general meaning. `here` holds meanings
 * for particular places: one is picked by the page the reader is on and the words around the one
 * they selected (see lookup.ts). Written by hand; nothing is guessed.
 */
export type Topic = 'hedging' | 'volatility' | 'options' | 'market-making' | 'games' | 'learning';

export interface Sense {
  /** Pages it belongs to. */
  readonly topic?: Topic;
  /** Words nearby that point to it. */
  readonly near?: readonly string[];
  readonly text: string;
}

export interface Entry {
  readonly word: string;
  /** Other forms. Simple plurals and -ing/-ed endings are found without listing them. */
  readonly also?: readonly string[];
  readonly means: string;
  readonly here?: readonly Sense[];
  /** Where to see it move. */
  readonly to?: string;
}

const hedge = (stage: string) => `/learn/hedging?stage=${stage}`;
const vol = (stage: string) => `/learn/volatility?stage=${stage}`;
const order = (stage: string) => `/journeys/order-life?stage=${stage}`;
const folio = (stage: string) => `/journeys/portfolio?stage=${stage}`;
const maker = (stage: string) => `/journeys/market-maker?stage=${stage}`;
const option = (stage: string) => `/journeys/option-price?stage=${stage}`;

export const GLOSSARY: readonly Entry[] = [
  {
    word: 'Nexingale',
    means:
      'The name of this platform. It sounds like “martingale”, the maths word for a fair game: one where your best guess for tomorrow is simply where you stand today.',
    here: [
      {
        topic: 'games',
        text: 'Here it is the place you play: games that train the instincts traders use, with no real money.',
      },
      {
        topic: 'hedging',
        text: 'Here it is who wrote this page. In a fair game nobody has an edge, and a perfect hedge gets you exactly there: tomorrow’s expected gain is zero.',
      },
      {
        topic: 'volatility',
        text: 'Here it is who wrote this page. In a fair game the next step has no direction, only a size, and that size is volatility.',
      },
      {
        text: 'Here it is the site you are on: stories, games and problems about markets and chance.',
      },
    ],
  },
  {
    word: 'martingale',
    means:
      'A fair game in maths: whatever has happened so far, your best guess of the next value is the present one. Also an old betting system of doubling after every loss, which ruins people.',
    here: [
      {
        topic: 'hedging',
        text: 'Here: a price with no built-in direction. Option prices are worked out as if the share were one.',
      },
      {
        near: ['doubl', 'bet', 'loss'],
        text: 'Here: the doubling system. It wins small and often, then loses everything once.',
      },
    ],
  },
  {
    word: 'hedge',
    also: ['hedger', 'hedged', 'unhedged', 'hedging'],
    means: 'A second position that gains when your first one loses, so the total moves less.',
    here: [
      {
        near: ['shares', 'call', 'delta', 'option'],
        text: 'Here: the shares held against an option you sold, so that a move in the price nearly cancels out.',
      },
      {
        near: ['forward', 'fuel', 'crop', 'farmer', 'wheat'],
        text: 'Here: agreeing a sale price early, so a later fall no longer hurts.',
      },
      {
        topic: 'learning',
        text: 'Here: the trades the network chooses to cancel the risk of the option it sold.',
      },
    ],
    to: hedge('lock'),
  },
  {
    word: 'dynamic hedging',
    means: 'Keeping a hedge right by trading again and again as the price moves.',
    to: hedge('rebalance'),
  },
  {
    word: 'static hedge',
    also: ['static hedging'],
    means: 'A hedge you set up once and then leave alone.',
    to: hedge('static'),
  },
  {
    word: 'delta',
    also: ['Δ'],
    means: 'How much an option’s price moves when the share moves ₹1.',
    here: [
      {
        near: ['shares', 'hold', 'hedge', 'match'],
        text: 'Here: the number of shares to hold for each call you sold.',
      },
      {
        near: ['time', 'gap', 'days', 'lag'],
        topic: 'volatility',
        text: 'Here Δ is a gap in time: how many days apart two measurements are.',
      },
    ],
    to: hedge('delta'),
  },
  {
    word: 'gamma',
    also: ['Γ'],
    means:
      'How fast delta itself changes as the share moves. It is the bend in the option’s price.',
    here: [
      {
        topic: 'market-making',
        text: 'Here γ stands for how much the market maker dislikes risk.',
      },
      {
        topic: 'hedging',
        text: 'Here: the reason big moves cost you even after you matched delta.',
      },
    ],
    to: hedge('gamma'),
  },
  {
    word: 'theta',
    also: ['Θ'],
    means: 'How much value an option loses as one day passes with nothing else changing.',
    here: [
      {
        topic: 'hedging',
        text: 'Here you sold the option, so this daily loss is your daily income.',
      },
    ],
    to: hedge('gamma'),
  },
  {
    word: 'vega',
    means: 'How much an option’s price moves when implied volatility changes by one point.',
    to: vol('implied'),
  },
  {
    word: 'the Greeks',
    also: ['greeks', 'greek letters'],
    means:
      'Names for how an option’s price reacts to things: delta, gamma, theta, vega and others.',
    to: option('delta'),
  },
  {
    word: 'volatility',
    also: ['volatile', 'vol', 'σ', 'sigma'],
    means:
      'How much a price jumps around, usually quoted per year. It says nothing about direction.',
    here: [
      {
        near: ['implied', 'option', 'strike', 'price'],
        text: 'Here: the amount of movement that option prices are charging for.',
      },
      {
        near: ['rough', 'jagged', 'zoom', 'smooth'],
        text: 'Here volatility is itself a moving line, and the question is how jagged that line is.',
      },
      {
        topic: 'hedging',
        text: 'Here: how wildly the share moves while you try to hedge. More of it means a hedge that costs more.',
      },
    ],
    to: vol('ride'),
  },
  {
    word: 'implied volatility',
    also: ['implied vol', 'implies', 'implied', 'iv'],
    means: 'The volatility that makes the option formula agree with the price people actually pay.',
    here: [
      {
        near: ['strike', 'smile', 'lean', 'surface'],
        text: 'Here: one such number per strike and expiry. Together they form the surface.',
      },
    ],
    to: vol('implied'),
  },
  {
    word: 'realised volatility',
    also: ['realized volatility', 'realised', 'realized'],
    means: 'How much a price really moved, measured afterwards.',
    to: vol('sixteen'),
  },
  {
    word: 'volatility surface',
    also: ['surface', 'implied volatility surface'],
    means:
      'Implied volatility drawn as a landscape, with strike one way and time to expiry the other.',
    here: [
      {
        topic: 'options',
        text: 'Here: the sheet of fair option prices, one for every share price and date.',
      },
      {
        topic: 'hedging',
        text: 'Here: a sheet showing your profit for every price and every hedge size.',
      },
    ],
    to: vol('sheet'),
  },
  {
    word: 'smile',
    also: ['volatility smile'],
    means: 'The curve you get when options with different strikes imply different volatilities.',
    to: vol('smile'),
  },
  {
    word: 'skew',
    also: ['lean', 'leans', 'skewed'],
    means: 'A tilt: one side of the curve is higher than the other.',
    here: [
      {
        topic: 'volatility',
        text: 'Here: low strikes imply more volatility than high ones, because people pay up for crash protection.',
      },
    ],
    to: vol('smile'),
  },
  {
    word: 'rough',
    also: ['roughness', 'rough volatility', 'rougher'],
    means: 'Uneven, not smooth.',
    here: [
      {
        topic: 'volatility',
        text: 'Here: a line that stays jagged however closely you zoom in. Its measure, H, is below one half.',
      },
    ],
    to: vol('zoom'),
  },
  {
    word: 'H',
    also: ['Hurst', 'Hurst parameter', 'Hurst exponent'],
    means:
      'A number from 0 to 1 for how jagged a random line is. One half is an ordinary random walk; lower is rougher.',
    to: vol('one-number'),
  },
  {
    word: 'fractional Brownian path',
    also: ['fractional Brownian motion', 'fbm', 'fractional'],
    means: 'A random line whose roughness you can choose. At H = ½ it is the ordinary random walk.',
    to: vol('zoom'),
  },
  {
    word: 'Brownian motion',
    also: ['brownian', 'brownian path'],
    means: 'The purest random walk: endless tiny steps, each independent of the last.',
    to: option('random-walk'),
  },
  {
    word: 'random walk',
    means: 'A path made of steps nobody can predict from the earlier ones.',
    to: option('random-walk'),
  },
  {
    word: 'signature',
    also: ['signatures', 'path signature'],
    means: 'Someone’s name in their own hand.',
    here: [
      {
        topic: 'volatility',
        text: 'Here: a list of numbers that describes a path: how far it went, the area it swept, and so on. Enough of them pin the path down.',
      },
    ],
    to: vol('path'),
  },
  {
    word: 'regime',
    also: ['regime switch', 'mood', 'moods', 'regime switching'],
    means: 'A stretch of time in which the same rules hold.',
    here: [
      {
        topic: 'volatility',
        text: 'Here: the market’s hidden state, calm or stormy, which flips at random.',
      },
    ],
    to: vol('moods'),
  },
  {
    word: 'Markov chain',
    also: ['markov', 'markov-switching'],
    means: 'A process whose next step depends only on where it is now, not on how it got there.',
    to: vol('moods'),
  },
  {
    word: 'GARCH',
    means:
      'A model in which today’s volatility depends on yesterday’s volatility and yesterday’s move, with a pull towards the usual level.',
    to: vol('memory'),
  },
  {
    word: 'lambda',
    also: ['λ'],
    means: 'A Greek letter used for many things.',
    here: [
      { topic: 'volatility', text: 'Here: the share of yesterday’s estimate you keep today.' },
      { topic: 'market-making', text: 'Here: how often orders arrive.' },
    ],
  },
  {
    word: 'clustering',
    also: ['cluster', 'clumps', 'volatility clustering'],
    means: 'Coming in groups.',
    here: [
      {
        topic: 'volatility',
        text: 'Here: wild days tend to follow wild days, and calm ones follow calm ones.',
      },
    ],
    to: vol('clumps'),
  },
  {
    word: 'mean reversion',
    also: ['mean reverting', 'reverts'],
    means: 'The habit of drifting back towards a usual level after straying from it.',
  },
  {
    word: 'rule of sixteen',
    means:
      'Divide yearly volatility by 16 to get a normal day’s move, because a year has about 252 trading days and √252 is about 16.',
    to: vol('sixteen'),
  },
  { word: 'at the money', also: ['atm'], means: 'An option whose strike is at today’s price.' },
  {
    word: 'in the money',
    also: ['itm'],
    means: 'An option that would pay something if it ended now.',
  },
  {
    word: 'out of the money',
    also: ['otm'],
    means: 'An option that would pay nothing if it ended now.',
  },
  {
    word: 'option',
    means:
      'The right, but not the duty, to buy or sell something at a fixed price on or before a date.',
    here: [
      {
        near: ['sold', 'sell', 'seller'],
        text: 'Here you are on the other side: you sold that right, so the buyer’s gain is your loss.',
      },
      {
        near: ['strike', 'hedge once', 'legs', 'bends'],
        topic: 'hedging',
        text: 'Here: something with a bend in it, useful because shares alone are straight lines.',
      },
    ],
    to: option('promise'),
  },
  {
    word: 'call',
    also: ['call option'],
    means: 'An option to buy at a fixed price. It pays when the price ends higher.',
    here: [
      {
        near: ['sold', 'sell', 'short', 'owe'],
        text: 'Here you are the seller: if the price climbs, the buyer gains and you pay.',
      },
    ],
    to: option('promise'),
  },
  {
    word: 'put',
    also: ['put option'],
    means: 'An option to sell at a fixed price. It pays when the price ends lower.',
    here: [
      {
        near: ['strike', 'low', 'crash', 'buyers', 'protection', 'delta'],
        text: 'Here: insurance against a fall.',
      },
    ],
  },
  {
    word: 'strike',
    also: ['strike price'],
    means: 'The fixed price written into an option.',
    to: option('promise'),
  },
  {
    word: 'expiry',
    also: ['expiration', 'expire', 'maturity'],
    means: 'The day an option ends.',
    here: [
      {
        topic: 'hedging',
        text: 'Here: the last day of the option you sold. Close to it, small moves change the right hedge a lot.',
      },
    ],
  },
  {
    word: 'premium',
    means: 'The price paid for an option.',
    here: [
      {
        topic: 'hedging',
        text: 'Here: the money you took in for selling the option. It has to cover the cost of hedging it.',
      },
    ],
  },
  {
    word: 'payoff',
    also: ['pays off', 'payout'],
    means: 'What a contract is worth at the end, before counting what you paid for it.',
    to: option('promise'),
  },
  {
    word: 'forward',
    also: ['sell forward', 'sold forward', 'forward contract'],
    means: 'A deal today to buy or sell later at a price fixed now.',
    to: hedge('lock'),
  },
  {
    word: 'future',
    also: ['futures', 'futures contract', 'futures market'],
    means: 'A forward deal traded on an exchange, with gains and losses settled every day.',
    here: [
      {
        near: [
          '400',
          '300',
          '1,500',
          'simulated',
          'practise',
          'across',
          'one of those',
          'random',
          'plan',
        ],
        text: 'Here “futures” means possible things to come: each one is a made-up run of prices.',
      },
      {
        near: ['sell', 'contract', 'airline', 'correlation', 'spread', 'units'],
        text: 'Here: the exchange-traded contract used as the hedge.',
      },
    ],
    to: hedge('lock'),
  },
  {
    word: 'basis risk',
    also: ['basis'],
    means: 'The risk that the thing you hedge with stops moving in step with the thing you own.',
    to: hedge('cross'),
  },
  {
    word: 'cross hedge',
    also: ['cross hedging', 'cousin'],
    means: 'Hedging one thing with another that is similar but not the same.',
    here: [
      {
        near: ['hedge', 'cousin'],
        text: 'Here: the related asset you can trade when yours has no market.',
      },
    ],
    to: hedge('cross'),
  },
  {
    word: 'hedge ratio',
    also: ['hedge per unit'],
    means: 'How much of the hedge you hold for each unit of what you own.',
    to: hedge('cross'),
  },
  {
    word: 'correlation',
    also: ['correlated', 'ρ', 'rho'],
    means:
      'How closely two things move together, from −1 (opposite) through 0 (no link) to 1 (in step).',
    here: [
      {
        near: ['min', 'bad', 'networks', 'outcomes'],
        topic: 'hedging',
        text: 'In the learning stage ρ is different: it is the measure of how bad the bad outcomes are.',
      },
      { topic: 'volatility', text: 'Here: whether volatility tends to jump when the price falls.' },
    ],
    to: hedge('cross'),
  },
  {
    word: 'rebalance',
    also: ['rebalancing', 'adjusting'],
    means: 'To trade back to the holding you want after prices have moved.',
    to: hedge('rebalance'),
  },
  {
    word: 'transaction cost',
    also: ['trading cost', 'transaction costs', 'costs money'],
    means:
      'What you lose each time you trade: fees, taxes and the gap between buying and selling prices.',
    to: hedge('cost'),
  },
  {
    word: 'gap',
    also: ['jump', 'jumps', 'overnight jump'],
    means: 'A price move with no trading in between.',
    here: [
      {
        topic: 'hedging',
        text: 'Here: the share opens far from where it closed, so you had no chance to adjust the hedge.',
      },
      {
        near: ['time', 'days', 'lag'],
        topic: 'volatility',
        text: 'Here: the number of days between two measurements.',
      },
    ],
    to: hedge('gap'),
  },
  {
    word: 'worst case',
    also: ['worst-case', 'min-max', 'minmax', 'robust'],
    means: 'The most harmful thing that could happen, among those you considered.',
    here: [
      {
        topic: 'hedging',
        text: 'Here: the gap and volatility, out of all on the map, where your plan loses most. A min-max hedge makes that loss as small as it can.',
      },
    ],
    to: hedge('worst'),
  },
  {
    word: 'expected shortfall',
    also: ['cvar', 'average value at risk', 'shortfall', 'conditional value at risk'],
    means: 'The average loss in the worst few percent of cases.',
    here: [
      {
        topic: 'hedging',
        text: 'Here: what the network tries to shrink. Pick “worst 1 in 20” and it only learns from the bad tail.',
      },
    ],
    to: hedge('replay'),
  },
  {
    word: 'value at risk',
    also: ['var'],
    means:
      'The loss you expect to stay within on all but a few percent of days. It does not say how bad those few days get.',
  },
  {
    word: 'tail',
    also: ['tails', 'fat tails', 'fat tail'],
    means: 'The far ends of a spread of outcomes, where the rare extremes live.',
    here: [
      { topic: 'hedging', text: 'Here: the rare, very bad results on the left of the chart.' },
    ],
  },
  {
    word: 'incomplete market',
    also: ['incomplete markets', 'incomplete'],
    means: 'A market in which some risks cannot be traded away, whatever you buy.',
  },
  {
    word: 'neural network',
    also: ['network', 'networks', 'neural net'],
    means: 'A program made of many simple sums whose settings are tuned by practice.',
    here: [
      {
        topic: 'hedging',
        text: 'Here: it looks at the price, the days left and what you hold, and answers with how many shares to hold next.',
      },
    ],
    to: hedge('replay'),
  },
  {
    word: 'reinforcement learning',
    also: ['q-learning'],
    means: 'Learning by trial and reward: act, see what happens, do more of what worked.',
  },
  {
    word: 'train',
    also: ['training', 'trained', 'practise', 'practises'],
    means: 'To improve by repeated practice.',
    here: [
      {
        topic: 'hedging',
        text: 'Here: the network hedges thousands of made-up futures and adjusts itself after each batch.',
      },
    ],
  },
  {
    word: 'overfit',
    also: ['overfitting'],
    means: 'To learn the examples by heart, including their accidents, and then fail on new ones.',
  },
  {
    word: 'backtest',
    also: ['backtesting', 'backtests'],
    means: 'Trying a trading rule on past or simulated prices to see how it would have done.',
    to: hedge('cost'),
  },
  {
    word: 'Monte Carlo',
    also: ['simulate', 'simulated', 'simulation'],
    means:
      'Working something out by playing a random process many times and averaging. Named after the casino.',
    to: option('average'),
  },
  {
    word: 'Black–Scholes',
    also: ['black-scholes', 'black scholes', 'bs', 'black–scholes–merton'],
    means:
      'The best-known formula for the price of an option. It assumes volatility never changes and prices never jump.',
    to: option('surface'),
  },
  {
    word: 'Heston model',
    also: ['heston'],
    means:
      'An option model in which volatility moves at random but is pulled back to a usual level.',
  },
  {
    word: 'Bergomi',
    also: ['rough bergomi'],
    means:
      'A family of volatility models named after Lorenzo Bergomi. The rough version drives volatility with a jagged path.',
    to: vol('desk'),
  },
  {
    word: 'standard deviation',
    also: ['spread'],
    means: 'The typical distance of a set of numbers from their average.',
    here: [
      {
        topic: 'market-making',
        text: 'Here “spread” is the gap between the price you buy at and the price you sell at.',
      },
      {
        near: ['bid', 'ask', 'quote'],
        text: 'Here “spread” is the gap between the bid and the ask.',
      },
    ],
  },
  {
    word: 'variance',
    means:
      'The average squared distance from the average. Its square root is the standard deviation.',
  },
  {
    word: 'log',
    also: ['logarithm', 'log scale', 'log scales', 'log volatility'],
    means: 'A way of measuring in multiples: equal steps mean equal percentage changes.',
  },
  { word: 'distribution', means: 'A picture of how likely each outcome is.' },
  { word: 'outcome', also: ['outcomes'], means: 'One way things could turn out.' },
  {
    word: 'long',
    means: 'Owning something, so you gain when it rises.',
    here: [
      {
        near: ['short', 'puts', 'calls', 'shares', 'position'],
        text: 'Here: you own it, and a rise helps you.',
      },
      {
        near: ['run', 'days', 'time', 'year'],
        text: 'Here it is just the everyday word: lasting a while.',
      },
    ],
  },
  {
    word: 'short',
    means: 'Having sold something you owe, so you gain when it falls.',
    here: [
      {
        near: ['calls', 'puts', 'option', 'position'],
        text: 'Here: you sold it, so a rise in its price costs you.',
      },
      {
        near: ['expir', 'days', 'dated', 'time'],
        text: 'Here it is just the everyday word: not lasting long.',
      },
    ],
  },
  { word: 'position', means: 'Everything you own and owe in one market, added together.' },
  {
    word: 'exposure',
    also: ['exposed'],
    means: 'How much you stand to gain or lose if something moves.',
    to: hedge('exposure'),
  },
  {
    word: 'risk',
    also: ['risky'],
    means: 'The chance that things turn out differently from what you planned.',
    here: [{ topic: 'hedging', text: 'Here: how much your profit swings when the price moves.' }],
    to: hedge('exposure'),
  },
  {
    word: 'edge',
    means: 'A small advantage that adds up when repeated.',
    here: [
      {
        near: ['front', 'surface', 'near', 'steep'],
        topic: 'volatility',
        text: 'Here: the front rim of the surface, where options are about to end.',
      },
      {
        near: ['trade', 'only to', 'band'],
        topic: 'hedging',
        text: 'Here: the border of the zone where you leave the hedge alone.',
      },
    ],
  },
  {
    word: 'desk',
    means: 'A group of traders with one job and one shared book of trades.',
    here: [
      {
        topic: 'hedging',
        text: 'Here: you. You sold 100 options and must live with them for a quarter.',
      },
    ],
  },
  {
    word: 'book',
    means: 'All the trades a desk is holding.',
    here: [
      {
        near: ['order', 'bid', 'ask', 'depth'],
        text: 'Here: the order book, the list of prices at which people are waiting to buy and sell.',
      },
      { near: ['author', 'paper', 'chapter', 'shelf'], text: 'Here: an actual book.' },
    ],
  },
  {
    word: 'order book',
    also: ['limit order book'],
    means: 'The live list of prices and amounts at which people are waiting to buy and sell.',
  },
  { word: 'bid', means: 'The highest price someone is ready to pay right now.' },
  {
    word: 'ask',
    also: ['offer'],
    means: 'The lowest price someone is ready to sell at right now.',
    here: [
      { near: ['price', 'bid', 'quote', 'spread'], text: 'Here: the selling price in a quote.' },
      { topic: 'volatility', text: 'Here it is just the everyday word: to put a question.' },
      { topic: 'hedging', text: 'Here it is just the everyday word: to put a question.' },
    ],
  },
  {
    word: 'market maker',
    also: ['market making', 'market makers'],
    means:
      'Someone who always offers both a buying and a selling price, and lives off the gap between them.',
    to: '/play/make_me_a_market',
  },
  {
    word: 'liquidity',
    also: ['liquid'],
    means: 'How easily you can trade a lot without moving the price.',
  },
  {
    word: 'inventory',
    means: 'What a market maker is holding after other people have traded with them.',
  },
  {
    word: 'expected value',
    also: ['expectation', 'ev'],
    means: 'The average result if you could repeat the same bet many times.',
  },
  {
    word: 'Kelly',
    also: ['kelly criterion'],
    means:
      'A rule for how much of your money to bet so that it grows fastest over time without going broke.',
    to: '/desk/puzzles/kelly-sixty',
  },
  {
    word: 'drawdown',
    means: 'How far you have fallen from your highest point.',
    to: folio('fall'),
  },
  {
    word: 'leverage',
    means: 'Trading with more money than you have, by borrowing. It multiplies gains and losses.',
  },
  {
    word: 'arbitrage',
    means: 'A profit with no risk, from two prices that contradict each other.',
    here: [
      {
        topic: 'volatility',
        text: 'Here: what others could take from you if the surface you drew contradicts itself.',
      },
    ],
  },
  {
    word: 'risk-neutral',
    also: ['risk neutral'],
    means:
      'Pricing as if nobody asked for a reward for risk. It gives the right price for anything you can hedge.',
    to: option('coin-flip'),
  },
  {
    word: 'power law',
    also: ['power-law'],
    means:
      'A rule where one thing grows as another raised to a fixed power, so it looks the same at every scale.',
  },
  { word: 'proportional', means: 'Growing at the same rate as something else.' },
  {
    word: 'square root of time',
    means: 'Random moves partly cancel, so four times as long gives only twice the typical move.',
    to: option('random-walk'),
  },
  { word: 'crash', means: 'A sudden, very large fall in prices.' },
  { word: 'counterparty', means: 'Whoever is on the other side of your trade.' },
  {
    word: 'quant',
    also: ['quantitative finance', 'quants'],
    means: 'Someone who uses maths and code to price, trade or manage risk.',
  },
  {
    word: 'forecast',
    also: ['forecasts', 'forecasting'],
    means: 'A best guess about the future, ideally with how wrong it could be.',
  },
  {
    word: 'streak',
    means: 'Days in a row on which you met your goal.',
    here: [
      {
        topic: 'games',
        text: 'Here: three rounds a day keeps it alive. One missed day a week is forgiven.',
      },
    ],
  },
  {
    word: 'rung',
    also: ['ladder', 'rungs'],
    means: 'One step of a ladder.',
    here: [
      {
        near: ['question', 'points', 'climb', 'boss', 'five'],
        text: 'Here: a set of five questions. Four right opens the next, harder one.',
      },
    ],
  },
  {
    word: 'mid',
    also: ['mid price', 'mid-price', 'arrival price'],
    means:
      'The price halfway between the best bid and the best ask. The usual guess at “the price right now”, though nobody trades exactly there.',
    to: order('click'),
  },
  {
    word: 'spread',
    also: ['bid-ask spread'],
    means:
      'The gap between the best buying price and the best selling price. Whoever is in a hurry pays it, and whoever waits earns it.',
    to: order('book'),
  },
  {
    word: 'tick',
    also: ['tick size'],
    means:
      'The smallest step a price is allowed to move. For an NSE share near ₹500 it is 5 paise.',
    to: order('book'),
  },
  {
    word: 'market order',
    means:
      'An order to trade right now at whatever prices are on offer. It is sure to fill, but not at a price you chose.',
    to: order('market'),
  },
  {
    word: 'limit order',
    also: ['resting order'],
    means:
      'An order that names its worst price and waits if nobody will trade there. The price is sure, the fill is not.',
    to: order('queue'),
  },
  {
    word: 'slippage',
    means: 'How much worse your average price was than the price you saw when you sent the order.',
    to: order('market'),
  },
  {
    word: 'depth',
    means: 'How many shares are waiting in the book near the current price.',
    to: order('book'),
  },
  {
    word: 'priority',
    means:
      'The rule for who trades first: the best price, and at the same price whoever came earliest.',
    to: order('book'),
  },
  {
    word: 'imbalance',
    means:
      'How lopsided the two sides of the book are. More buyers than sellers waiting makes a step up more likely.',
    to: order('race'),
  },
  {
    word: 'adverse selection',
    means:
      'Trading most easily with the people you should avoid. Your offer gets taken just when it was a bad offer for you.',
    to: order('regret'),
  },
  {
    word: 'markout',
    means:
      'How far the price has moved some seconds or minutes after your trade. It shows whether your fills were good ones.',
    to: order('regret'),
  },
  {
    word: 'market impact',
    also: ['impact', 'price impact'],
    means:
      'The push your own trading gives the price. It grows with about the square root of the size.',
    to: order('impact'),
  },
  {
    word: 'metaorder',
    means: 'A big order that has been cut into many small ones and traded over hours or days.',
    to: order('impact'),
  },
  {
    word: 'TWAP',
    means:
      'Time-weighted average price: buying the same number of shares in every minute of the day.',
    to: order('slice'),
  },
  {
    word: 'implementation shortfall',
    also: ['shortfall'],
    means:
      'What you paid, with every cost included, compared with the price when you decided to trade.',
    to: order('receipt'),
  },
  {
    word: 'clearing house',
    also: ['clearing corporation'],
    means:
      'The company that steps between buyer and seller after a trade, so each one deals with it and not with a stranger who might not pay.',
    to: order('receipt'),
  },
  {
    word: 'matching engine',
    means: 'The computer at the exchange that keeps the order book and pairs buyers with sellers.',
    to: order('wire'),
  },
  {
    word: 'reservation price',
    means:
      'What a share is worth to you, given what you already hold. If you hold too many, it is below the market price.',
    to: maker('fair'),
  },
  {
    word: 'lean',
    also: ['leaning', 'leans', 'skew the quotes'],
    means:
      'Moving both your quotes the same way, so that the trade you need becomes the attractive one.',
    to: maker('lean'),
  },
  {
    word: 'informed',
    also: ['informed trader', 'informed traders', 'informed callers'],
    means:
      'Trading with better knowledge of where the price is going. A market maker loses to these traders on average.',
    to: maker('informed'),
  },
  {
    word: 'kill switch',
    means:
      'A control that cancels every order and stops the trading program at once, usually run by a separate system.',
    to: maker('crash'),
  },
  {
    word: 'odds',
    means:
      'The chance that something happens divided by the chance that it does not. A chance of 75% is odds of 3.',
    to: maker('learn'),
  },
  {
    word: 'diversification',
    also: ['diversify'],
    means:
      'Spreading money over things that do not move together, so that one bad result hurts less.',
    to: folio('many'),
  },
  {
    word: 'covariance',
    means:
      'How two things move together, in their own units. Divide it by both standard deviations and you get the correlation.',
    to: folio('pair'),
  },
  {
    word: 'efficient frontier',
    also: ['frontier'],
    means:
      'The mixes that give the highest average return for each level of risk. Everything else is worse on one count or both.',
    to: folio('frontier'),
  },
  {
    word: 'Sharpe ratio',
    also: ['sharpe'],
    means:
      'Average return above cash, divided by the standard deviation. It says how much each unit of risk pays.',
    to: folio('tangency'),
  },
  {
    word: 'excess return',
    means: 'What an investment earns above cash in the bank.',
    to: folio('tangency'),
  },
  {
    word: 'estimation error',
    means: 'The gap between a number you worked out from past data and the true one.',
    to: folio('guess'),
  },
];

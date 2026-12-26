/** 9.7 Options from zero, 9.8 limits on option prices and 9.9 strategies. */
import type { Section } from '../../course/types';

const t = String.raw;

const basics: Section = {
  id: 'options-from-zero',
  title: 'The right, not the duty',
  plain:
    'A forward binds you. An option lets you walk away. That freedom has a price, and the whole of this course is about finding it.',
  sources: [
    { id: 'hull', at: 'ch. 10' },
    { id: 'natenberg', at: 'ch. 3, 4' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Call and put',
      lines: [
        t`A call is the right to buy the asset at the strike $K$. A put is the right to sell it at $K$. European options can be used only at expiry $T$, American ones at any time before. At expiry they are worth`,
        { tex: t`\text{call: }(S_T-K)^+,\qquad\text{put: }(K-S_T)^+` },
        t`where $x^+=\max(x,0)$. The buyer pays the premium at the start. The seller, or writer, receives it and must do what the buyer decides.`,
      ],
    },
    { kind: 'widget', id: 'payoff' },
    {
      kind: 'text',
      lines: [
        t`An option is in the money if using it now would pay, at the money if $S\approx K$, and out of the money otherwise. Its price splits in two parts: the intrinsic value, what it would pay now, and the time value, the rest. Time value is highest at the money, where you know least about the end, and melts to zero at expiry.`,
        t`In India index and stock options on the exchange are European. Index options are settled in cash, and stock options in shares: if you hold one that ends in the money, you must have the money or the shares ready.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: profit is not payoff',
      ask: [
        t`A share is at $100$. A three-month call with strike $105$ costs $2.48$. The share ends at $107$. How did you do?`,
      ],
      work: [
        t`The payoff is $2$, the profit $2-2.48=-0.48$. You were right about the direction and lost. The break-even point is $K+\text{premium}=107.48$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: leverage cuts both ways',
      ask: [
        t`Compare ₹10,000 in shares at $100$ with ₹10,000 in calls with strike $105$ at $2.48$, for an end price of $115$, $105$ and $95$.`,
      ],
      work: [
        t`Shares: $+15\%$, $+5\%$, $-5\%$. Calls: $\tfrac{10}{2.48}-1=+303\%$, then $-100\%$, $-100\%$. A small rise of the share is a total loss for the option. This is the usual fate of cheap options bought by beginners: most often zero, sometimes a lot.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, the seller’s side',
      ask: [t`You sell $100$ puts with strike $90$ at $0.55$. What can happen?`],
      work: [
        t`You keep $55$ if the share stays above $90$. At a price of $60$ you lose $100\times(30-0.55)=2945$, more than fifty times the premium. The exchange therefore asks for margin that covers a large move, and raises it when markets move, which is just when you can pay least.`,
      ],
    },
    {
      kind: 'result',
      title: 'What moves the price',
      lines: [
        t`A call gets dearer when $S$, $\sigma$, $r$ or $T$ rises, and cheaper with $K$ and dividends. A put gets dearer with $K$, $\sigma$ and dividends, and cheaper with $S$ and $r$. Volatility helps both: the holder takes part in the large moves on one side only. For European options more time does not always help, because of dividends (calls) and interest (puts).`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Give payoff and profit of a put with strike $95$, bought at $1.53$, if the share ends at $90$ and at $97$.`,
      ],
      work: [t`$5$ and $3.47$, then $0$ and $-1.53$.`],
    },
    {
      ask: [t`The share is at $100$. A call with strike $90$ costs $11.67$. Split its price.`],
      work: [t`Intrinsic $10$, time value $1.67$. Part of that is interest on the strike, $1.12$.`],
    },
    {
      ask: [
        t`Who can lose without limit: the buyer of a call, its seller, the buyer of a put, or its seller?`,
      ],
      work: [
        t`Only the seller of the call. The seller of a put can lose at most $K$ less the premium.`,
      ],
    },
    {
      ask: [t`Write a forward with delivery price $K$ as options.`],
      work: [t`Long a call and short a put, both with strike $K$: $(S-K)^+-(K-S)^+=S-K$.`],
    },
    {
      ask: [
        t`A share splits two for one. What should happen to a call with strike $3000$ on one share?`,
      ],
      work: [
        t`It becomes two calls with strike $1500$. The exchange adjusts for splits, but not for normal dividends.`,
      ],
    },
  ],
};

const limits: Section = {
  id: 'option-limits',
  title: 'What must be true without any model',
  plain:
    'Before you choose a model, some prices are already impossible. If you see one, there is money on the table. If your model gives one, the model is broken.',
  sources: [
    { id: 'hull', at: 'ch. 11' },
    { id: 'natenberg', at: 'ch. 15' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'parity',
      title: 'Put–call parity, with dividends',
      steps: [
        {
          say: t`Hold a European call and the cash $Ke^{-rT}$. At expiry you have`,
          tex: t`(S_T-K)^++K=\max(S_T,K)`,
        },
        {
          say: t`Hold a European put and the share, less the present value $I$ of the dividends it will pay. At expiry you have`,
          tex: t`(K-S_T)^++S_T=\max(S_T,K)`,
          ask: {
            prompt: 'So what must hold today?',
            options: [
              { tex: t`C+Ke^{-rT}=P+S_0-I` },
              {
                tex: t`C+K=P+S_0`,
                no: t`$K$ is needed only at $T$, so less cash is enough today.`,
              },
              { tex: t`C=P`, no: t`Only if $S_0-I=Ke^{-rT}$, the strike at the forward.` },
            ],
          },
        },
        {
          say: 'Equal at the end in every case, so equal today.',
          tex: t`C-P=S_0-I-Ke^{-rT}`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Rules for one option, and for a row of strikes',
      lines: [
        t`$(S_0-I-Ke^{-rT})^+\le C\le S_0$ and $(Ke^{-rT}-S_0+I)^+\le P\le Ke^{-rT}$.`,
        t`For $K_1<K_2$: calls get cheaper, but not by more than the strikes differ, $0\le C_1-C_2\le(K_2-K_1)e^{-rT}$.`,
        t`Convexity: for equally spaced strikes $C_1-2C_2+C_3\ge0$.`,
        t`Without dividends a longer call is never cheaper than a shorter one.`,
      ],
    },
    { kind: 'widget', id: 'checker' },
    {
      kind: 'example',
      title: 'Example: a quote that breaks a rule',
      ask: [
        t`The share is at $100$, $r=5\%$, three months. A put with strike $100$ costs $3.00$ and the call $4.80$. Find the trade.`,
      ],
      work: [
        t`Parity asks for $C-P=100-100e^{-0.0125}=1.24$. The market says $1.80$. Sell the call, buy the put, buy the share, borrow $98.76$. You receive $4.80-3.00-100+98.76=0.56$ today, and at expiry everything cancels: you deliver the share for $100$ and pay back $100$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'american-call',
      title: 'Never exercise an American call early (without dividends)',
      steps: [
        {
          say: t`At a time with $\tau$ left, compare: exercise and get $S-K$, or sell the option. By the lower bound`,
          tex: t`C\ge S-Ke^{-r\tau}`,
        },
        {
          say: t`With $r>0$ this is more than the exercise value.`,
          tex: t`S-Ke^{-r\tau}>S-K`,
          ask: {
            prompt: 'What do you throw away if you exercise early?',
            options: [
              { tex: t`\text{Interest, and your choice}` },
              { tex: t`\text{Nothing}`, no: 'You pay the strike sooner than you must.' },
              { tex: t`\text{The share}`, no: 'You receive the share.' },
            ],
          },
        },
        {
          say: 'So the American call is worth as much as the European one. If a dividend comes, exercising just before it can pay.',
          tex: t`C_{\text{Am}}=C_{\text{Eu}}\quad\text{without dividends}`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: but a put, yes',
      ask: [
        t`A share has fallen to almost zero. You hold an American put with strike $100$, one year left, $r=5\%$. Wait or exercise?`,
      ],
      work: [
        t`Now you get $100$. If you wait, you cannot get more than $100$, and only later, worth $95.12$ today. Exercise. So an American put is worth more than a European one, and somewhere below $K$ there is a border price at which you should act. Topic 10.6 finds it.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, reading the dividend from options',
      ask: [
        t`A share is at $1000$, $r=6\%$. The six-month $1000$ call costs $68$, the put $54$. What dividend does the market expect?`,
      ],
      work: [
        t`$I=S_0-Ke^{-rT}-(C-P)=1000-970.45-14=15.55$. Desks read implied dividends, and the cost to borrow a share, in this way all day.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$S=100$, $K=110$, $T=1$, $r=5\%$. A European put costs $4$. Is that possible?`],
      work: [
        t`No. The lower bound is $110e^{-0.05}-100=4.64$. Borrow $104$, buy put and share: at expiry you have at least $110$ and owe $109.33$.`,
      ],
    },
    {
      ask: [t`Calls with strikes $100$, $105$, $110$ cost $4.6$, $3.0$, $1.2$. What is wrong?`],
      work: [
        t`$4.6-6.0+1.2=-0.2<0$. Buy one $100$ and one $110$, sell two $105$: you get $0.2$ now and never lose later.`,
      ],
    },
    {
      ask: [
        t`Show that the at-the-money call is worth more than the put if $r>0$ and there are no dividends.`,
      ],
      work: [t`$C-P=S(1-e^{-rT})>0$.`],
    },
    {
      ask: [t`Give the parity bounds for American options without dividends.`],
      work: [
        t`$S-K\le C-P\le S-Ke^{-rT}$. The call equals the European one, and the put is worth between the European put and that plus the interest on $K$.`,
      ],
    },
    {
      ask: [
        t`Two calls with strikes $100$ and $105$ expire in a year and cost $10$ and $4.9$, with $r=5\%$. Free money?`,
      ],
      work: [
        t`$5.1>5e^{-0.05}=4.76$. Sell the $100$, buy the $105$, invest $5.1$: at expiry you owe at most $5$ and have $5.36$.`,
      ],
    },
  ],
};

const strategies: Section = {
  id: 'strategies',
  title: 'Building any payoff you like',
  plain:
    'Calls and puts are bricks. Put them together and you can bet on a rise, on quiet, on a storm, or on a price landing in one place. The names are many, the idea is one.',
  sources: [
    { id: 'hull', at: 'ch. 12' },
    { id: 'natenberg', at: 'ch. 10 to 14' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`All prices here are for a share at $100$, three months, $r=5\%$, $\sigma=20\%$. Calls with strikes $90,95,100,105,110$ cost $11.67$, $7.71$, $4.61$, $2.48$, $1.19$. Puts cost $0.55$, $1.53$, $3.37$, $6.17$, $9.82$.`,
      ],
    },
    { kind: 'widget', id: 'builder' },
    {
      kind: 'example',
      title: 'Example: with the share',
      ask: ['Describe the covered call and the protective put.'],
      work: [
        t`Covered call: own the share, sell the $105$ call for $2.48$. You keep the premium and give up everything above $105$. By parity this is the same as selling a put with strike $105$: a full loss on the way down. “Income” is the wrong word for it.`,
        t`Protective put: own the share, buy the $95$ put for $1.53$. You can lose at most $6.53$. By parity: a call plus cash. Do both, and you have a collar: here you even receive $0.95$, and your result is locked between $95$ and $105$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: spreads',
      ask: [t`Buy the $100$ call, sell the $110$ call. Cost, best and worst case?`],
      work: [
        t`$4.61-1.19=3.42$. Best $10-3.42=6.58$ above $110$, worst $-3.42$ below $100$, break-even at $103.42$. This is a bull spread. You sell the part of the rise that you do not believe in. With puts of the same strikes it is the same position, up to a loan.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, betting on movement',
      ask: [
        t`Buy the $100$ call and the $100$ put. When do you win? What does the price say about the expected move?`,
      ],
      work: [
        t`The straddle costs $7.98$. You win at expiry if the share ends below $92.02$ or above $107.98$. A straddle at the forward costs $\approx0.8\,S\sigma\sqrt T$, the mean size of the move under the pricing odds. So the price of the straddle is the move the market expects. Before results announcements this is how traders read it. If you buy, you need a larger move than that, not just a move.`,
      ],
    },
    {
      kind: 'derive',
      id: 'any-payoff',
      title: 'Every payoff is a sum of calls',
      steps: [
        {
          say: t`Take a smooth payoff $g(S)$. Its bend at $K$ is $g''(K)$. A call with strike $K$ has a bend of one unit, exactly at $K$.`,
          tex: t`\frac{d^2}{dS^2}(S-K)^+=\text{a unit spike at }K`,
        },
        {
          say: t`So start with a value, a slope, and add $g''(K)\,dK$ calls at each strike.`,
          tex: t`g(S)=g(0)+g'(0)\,S+\int_0^\infty g''(K)\,(S-K)^+\,dK`,
          ask: {
            prompt: t`Check with $g=S^2$. What does the integral give?`,
            options: [
              { tex: t`\int_0^S2(S-K)\,dK=S^2` },
              { tex: t`2S`, no: 'That is the slope of g.' },
              { tex: t`\infty`, no: t`Calls with $K>S$ pay nothing.` },
            ],
          },
        },
        {
          say: 'Take prices on both sides. Cash, shares and calls are enough to price every payoff at T.',
          tex: t`V=e^{-rT}g(0)+g'(0)\,S_0+\int_0^\infty g''(K)\,C(K)\,dK`,
          why: t`No model is needed. A butterfly, long the calls at $K\pm h$ and short two at $K$, is one brick of this. Topic 12.5 prices variance with it.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a lottery ticket on one price',
      ask: [t`Buy the $90$ and the $110$ call, sell two $100$ calls. Cost and best case?`],
      work: [
        t`$11.67-2(4.61)+1.19=3.64$. It pays $10$ if the share ends exactly at $100$ and nothing outside $90$ to $110$. Best profit $6.36$. A butterfly is a bet on quiet with a small, known loss.`,
      ],
    },
    {
      kind: 'care',
      title: 'Costs, and early exercise',
      lines: [
        t`Every leg pays a spread and a fee. A position with four legs can lose its edge on entry. And with American options a short leg can be exercised against you early. A box (bull spread with calls, bear spread with puts) pays a fixed $K_2-K_1$, so it is a loan. With American options it is not. In 2019 a small trader found that out at a loss of more than $50{,}000$ dollars.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Find cost and break-even points of the strangle: long the $95$ put and the $105$ call.`,
      ],
      work: [
        t`$1.53+2.48=4.01$. Break-even at $90.99$ and $109.01$. Cheaper than the straddle, and it needs a larger move.`,
      ],
    },
    {
      ask: [
        t`What should the box with strikes $90$ and $110$ cost? Check it with the prices above.`,
      ],
      work: [
        t`$20e^{-0.0125}=19.75$. Calls: $11.67-1.19=10.48$. Puts: $9.82-0.55=9.27$. Sum $19.75$.`,
      ],
    },
    {
      ask: [t`Which position has the payoff $|S_T-100|$ capped at $10$?`],
      work: [
        t`Long the straddle at $100$, short the $90$ put and the $110$ call. The reverse is called an iron butterfly.`,
      ],
    },
    {
      ask: [
        t`You think that the share will hardly move for a month and move a lot after. Which spread fits?`,
      ],
      work: [
        t`A calendar spread: sell the one-month option, buy the three-month one at the same strike. The short one melts faster.`,
      ],
    },
    {
      ask: [
        t`A “guaranteed” product returns ₹100 after five years, plus half of the rise of an index. Rates are $7\%$. What does it consist of, and how much can the bank spend on options?`,
      ],
      work: [
        t`A zero bond, $100e^{-0.35}=70.47$, plus half a call. The bank has $29.53$ for half a call and its own fee. You give up the dividends and five years of interest.`,
      ],
    },
  ],
};

export const BASICS: readonly Section[] = [basics];
export const LIMITS: readonly Section[] = [limits];
export const STRATEGIES: readonly Section[] = [strategies];

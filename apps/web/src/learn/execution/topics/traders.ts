/** 18.5 Optimal execution, 18.6 statistical arbitrage, 18.7 options, 18.8 the system, 18.9 fair and stable markets. */
import type { Section } from '../../course/types';

const t = String.raw;

const execution: Section = {
  id: 'optimal-execution',
  title: 'Fast is dear, slow is dangerous',
  plain:
    'You must sell ₹50 crore of a share today. Sell it all now and you crash through the book. Spread it over the day and the price may fall while you wait. Somewhere in between is the best plan, and it can be found with a pencil. In part 15 we promised to solve this by hand before giving it to a machine. Here it is.',
  sources: [
    { id: 'almgren-chriss', at: 'sections 1 and 2' },
    { id: 'trades-quotes', at: 'ch. 21' },
    { id: 'hilpisch-rl', at: 'ch. 9' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Implementation shortfall',
      lines: [
        t`The value of your shares at the price when you decided, less what you really got for them. It holds everything: spread, impact, and the drift of the price while you waited. André Perold proposed it in 1988. It has a mean, which is cost, and a spread around it, which is risk.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Let $x(t)$ be what is still unsold, from $X$ at the start to $0$ at time $T$. You sell at speed $v=-x'$. We use the simplest cost: selling at speed $v$ pushes the price by an amount in proportion to $v$, and only while you sell. So the cost per unit of time is $\eta v^2$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'vwap',
      title: 'First, no fear: just minimise cost',
      steps: [
        {
          say: t`Cut the day into $n$ pieces and sell $v_i$ in piece $i$. The cost is $\eta\sum v_i^2$ and the sum of the $v_i$ is $X$. Which plan is cheapest?`,
          tex: t`v_i=\frac Xn`,
          ask: {
            prompt:
              'Move a little from a large piece to a small one. What happens to the sum of squares?',
            options: [
              { tex: t`v_i=\tfrac Xn` },
              { tex: t`v_1=X`, no: 'Squares punish large pieces.' },
              { tex: t`v_i\text{ at random}`, no: 'Evening them out always saves something.' },
            ],
          },
          why: t`Equal pieces in time. Traders call it TWAP, the time-weighted average price.`,
        },
        {
          say: t`But the market is busier at the open and the close. If volume at time $i$ is $V_i$, the push depends on your part of it, and the cost is $\eta\sum v_i^2/V_i$. Move one share from $i$ to $j$: at the best plan nothing is gained, so`,
          tex: t`\frac{v_i}{V_i}=\text{the same for all }i`,
          why: t`Always be the same share of the volume. That is VWAP, the volume-weighted average price. It is nothing but TWAP on the clock of the market.`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'almgren',
      title: 'Now with fear',
      steps: [
        {
          say: t`While you hold $x$, a day has risk. The variance of the shortfall is $\sigma^2\int x^2dt$. Let $\lambda$ be the price that you put on variance. Minimise`,
          tex: t`\int_0^T\big(\eta\,x'^2+\lambda\sigma^2x^2\big)\,dt`,
        },
        {
          say: t`In steps of length $h$ the terms with $x_i$ are $\tfrac\eta h\big[(x_{i-1}-x_i)^2+(x_i-x_{i+1})^2\big]+\lambda\sigma^2x_i^2h$. Set the derivative to zero.`,
          tex: t`\frac{x_{i+1}-2x_i+x_{i-1}}{h^2}=\frac{\lambda\sigma^2}\eta\,x_i`,
        },
        {
          say: t`For small $h$ the left side is the second derivative of $x$. Call the constant $\kappa^2$.`,
          tex: t`x''=\kappa^2x,\qquad\kappa=\sigma\sqrt{\frac\lambda\eta}`,
          ask: {
            prompt: 'Which functions are their own second derivative, up to a factor?',
            options: [
              { tex: t`e^{\kappa t}\text{ and }e^{-\kappa t}` },
              { tex: t`\sin\kappa t`, no: 'Its second derivative has a minus sign.' },
              { tex: t`t^2`, no: 'Its second derivative is a constant.' },
            ],
          },
        },
        {
          say: t`Mix the two so that $x(0)=X$ and $x(T)=0$.`,
          tex: t`x(t)=X\,\frac{\sinh\kappa(T-t)}{\sinh\kappa T}`,
          why: t`Robert Almgren and Neil Chriss, 2000. One number rules it all: the urgency $\kappa T$. At $0$ it is a straight line, TWAP. At $5$ most is gone in the first hour. Note what is not in it: the price. In this model you never need to look at the screen.`,
        },
      ],
    },
    { kind: 'widget', id: 'schedule' },
    {
      kind: 'example',
      title: 'Example: on the desk, ₹50 crore by the evening',
      ask: [
        t`The share trades ₹500 crore a day with $2\%$ volatility. Selling at a pace of $10\%$ of the volume costs $0.3\%$, and the cost grows with the pace. Compare TWAP with an urgency of $2$.`,
      ],
      work: [
        t`TWAP costs $0.3\%$ of ₹50 crore: ₹15 lakh. Its risk is $\sigma X/\sqrt3$ = ₹58 lakh. With $\kappa T=2$ the cost is ₹18 lakh and the risk ₹47 lakh. In the first sixth of the day, about an hour, you sell $30\%$ in place of $17\%$. You pay ₹3 lakh for ₹11 lakh less risk. With $\kappa T=5$ it is ₹38 lakh for ₹32 lakh of risk: too nervous for most.`,
      ],
    },
    {
      kind: 'result',
      title: 'The price of calm',
      lines: [
        t`Draw cost against risk for every urgency and you get a curve like the frontier of topic 14.2. Near TWAP it is flat: the first bit of safety is nearly free. So hardly anybody should trade at exactly even speed. Selling a little faster at the start costs almost nothing.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: should you use limit orders?',
      ask: [
        t`A tenth of your order can be posted at each moment. Posting saves the half spread but may fail, as in topic 17.2. How do real programs use it?`,
      ],
      work: [
        t`They follow the curve as a target, with a band around it. Inside the band they post and wait. If they fall behind the lower edge, they take. So the slow plan comes from this topic, the fast choice from queues, topic 17.4. Some leave the fast choice to a learned policy, topic 15.9.`,
      ],
    },
    {
      kind: 'care',
      title: 'Which question did the client ask?',
      lines: [
        t`Someone who is judged against VWAP should follow the volume, even if that is the wrong thing for the money. Someone who sells because of news should hurry, since the price will drift. And if the plan is always the same, others learn it and trade ahead. Real programs add some chance to size and timing.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A third of the day’s volume comes in the last hour. You follow VWAP with ₹30 crore. How much do you sell then?`,
      ],
      work: [
        t`₹10 crore. Watch out: if the last hour is thin today, a fixed plan becomes a large push.`,
      ],
    },
    {
      ask: [t`Show that for TWAP the variance is $\tfrac13\sigma^2X^2T$.`],
      work: [t`$x=X(1-\tfrac tT)$ and $\int_0^T(1-\tfrac tT)^2dt=\tfrac T3$.`],
    },
    {
      ask: [t`With no deadline, $T\to\infty$, what is the best plan? When is half sold?`],
      work: [
        t`$x=Xe^{-\kappa t}$, half after $\tfrac{\ln2}\kappa$. The time is set by the balance of cost and fear alone, and does not depend on $X$. With the root law of topic 18.4 it would.`,
      ],
    },
    {
      ask: [
        t`You sell two shares that move nearly together. You must sell one and buy the other. Should you be slower or faster than for one alone?`,
      ],
      work: [
        t`Slower. The two risks cancel for the most part, so waiting is less dangerous. But keep both in step.`,
      ],
    },
    {
      ask: [
        t`Your own forecast says that the price will fall by $\alpha$ a day while you sell. How does the equation change?`,
      ],
      work: [
        t`Holding $x$ costs $\alpha x$ per day as well. Then $x''=\kappa^2x+\tfrac{\alpha}{2\eta}$, and you sell faster at the start. With no fear and $\kappa=0$ the plan is a parabola in place of a line.`,
      ],
    },
  ],
};

const pairs: Section = {
  id: 'stat-arb',
  title: 'The gap that comes home',
  plain:
    'Two dogs run on one lead. Each runs where it wants, but the distance between them stays small. If they are far apart, bet that they will come together. That is a pairs trade: you do not care where the dogs go, only about the lead. Statistical arbitrage is this idea with a thousand dogs. It earns until a lead breaks.',
  sources: [{ id: 'aldridge', at: 'ch. 12 and 13' }],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Topic 5.9 showed how to find a pair whose gap is stationary, and why correlation is not enough. Here we ask what it is worth. Let the gap $x$, in units of rupees, follow the pull of topic 8.5:`,
        { tex: t`dx=-\kappa\,x\,dt+\sigma\,dW` },
        t`Its half-life is $\tfrac{\ln2}\kappa$, and in the long run it has a standard deviation of $\tfrac\sigma{\sqrt{2\kappa}}$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'pair-sharpe',
      title: 'What can a gap earn?',
      steps: [
        {
          say: t`Hold $-x$ units at all times: the wider the gap, the larger the bet. What do you gain in a short time?`,
          tex: t`-x\,dx=\kappa x^2dt-\sigma x\,dW`,
        },
        {
          say: t`The mean of $x^2$ is $\tfrac{\sigma^2}{2\kappa}$. So the mean gain per unit of time is`,
          tex: t`\kappa\cdot\frac{\sigma^2}{2\kappa}=\frac{\sigma^2}2`,
        },
        {
          say: t`The variance of the gain per unit of time is $\sigma^2\E[x^2]=\tfrac{\sigma^4}{2\kappa}$. Divide the mean by the root of it.`,
          tex: t`\text{Sharpe}=\frac{\sigma^2/2}{\sigma^2/\sqrt{2\kappa}}=\sqrt{\frac\kappa2}`,
          ask: {
            prompt: 'What cancels?',
            options: [
              { tex: t`\sigma^2` },
              { tex: t`\kappa`, no: 'It stays, under a root.' },
              { tex: t`\text{nothing}`, no: 'Look again at the powers of sigma.' },
            ],
          },
          why: t`How wide the gap is does not matter, only how fast it closes. With a half-life of ten days $\kappa=0.069$ per day, and over a year the Sharpe ratio is $\sqrt{0.0347\cdot252}=2.96$. With a half-life of sixty days it is $1.2$. And all this is before costs.`,
        },
      ],
    },
    { kind: 'widget', id: 'pairs' },
    {
      kind: 'example',
      title: 'Example: when to open',
      ask: [
        t`Half-life ten days. You open one unit when the gap is more than one deviation, and close at zero. That gives $7.7$ round trips and $10.8$ deviations of gain a year. A round trip in both shares costs $0.2\%$, and a deviation is $1\%$. What is left? And if a deviation is $0.3\%$?`,
      ],
      work: [
        t`Costs are $7.7\cdot0.2\%=1.5\%$ against a gain of $10.8\%$. Fine. With a deviation of $0.3\%$ the gain is $3.2\%$ and costs take almost half. Then open later, at two deviations: fewer trades, each worth more. The best threshold rises with the cost.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a trade on an event',
      ask: [
        t`A company will be bought for ₹500 a share in cash. Its share was at ₹400 before and is at ₹480 now. Which chance does the price give to the deal? What do you earn, and what can you lose?`,
      ],
      work: [
        t`$\tfrac{480-400}{500-400}=80\%$, if the share would fall back to ₹400. You win ₹20 or lose ₹80. It makes sense only if you think that the deal is likelier than $80\%$ and the time is short. The price is a forecast, as in topic 16.5.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`With many shares you do not look for pairs. You take out what is common, with the factors of topics 14.3 and 15.5, and bet that what is left turns back. Each bet is tiny and barely better than a coin. Hundreds of them, nearly independent, make a smooth line. Richard Grinold called it the fundamental law: the Sharpe ratio is skill per bet times the root of the number of bets.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, the lead breaks',
      ask: [
        t`Two bank shares had a gap that always came home within three deviations. Now it is at five, on news that one of them has bad loans. The rule says: the wider, the larger the bet. What do you do?`,
      ],
      work: [
        t`Stop and ask. For a bell curve five deviations come once in a million days, so the model is wrong rather than the price. The news says why the lead has broken: the two are no longer alike. A sound rule closes the trade when the gap passes a limit or stays open for longer than a few half-lives. You will sometimes be out just before it comes home. That is the fee for staying alive.`,
      ],
    },
    {
      kind: 'care',
      title: 'The word arbitrage is a lie here',
      lines: [
        t`Arbitrage means gain without risk, topic 10.1. Statistical arbitrage is a bet with good odds. It is a sale of insurance against a break, and all who run it hold similar books. August 2007, topic 16.3, was the day when they all wanted out.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A gap has a half-life of one day. Which yearly Sharpe ratio is in it? Why does nobody earn that?`,
      ],
      work: [
        t`$\sqrt{\tfrac{0.693}{2}\cdot252}=9.3$. You would trade so often that costs eat it. Fast gaps exist just because they are not worth the cost for most.`,
      ],
    },
    {
      ask: [
        t`You see a gap over $250$ days and estimate a half-life of $20$ days. How many independent looks do you have?`,
      ],
      work: [
        t`About $250$ divided by a few half-lives, so four to six. That is far too few to be sure. A gap that returned five times may be a random walk that got lucky.`,
      ],
    },
    {
      ask: [
        t`You trade $100$ independent pairs, each with a Sharpe ratio of $0.3$ after costs. What do you have together? And if all are correlated with $0.1$?`,
      ],
      work: [
        t`$0.3\cdot10=3$. With correlation $\rho$ the variance of the mean is $\tfrac{1+99\rho}{100}$, so the Sharpe ratio is $\tfrac{0.3\cdot10}{\sqrt{10.9}}=0.9$. A small common risk ruins most of it.`,
      ],
    },
    {
      ask: [
        t`In the deal example you believe in $90\%$, and it takes three months. What do you expect to earn on ₹480?`,
      ],
      work: [
        t`$0.9\cdot20-0.1\cdot80$ = ₹10, or $2.1\%$ in three months. The deviation is $0.3\cdot100$ = ₹30. Spread it over many deals, and mind that deals fail together in a crisis.`,
      ],
    },
    {
      ask: [
        t`The gap has a mean of $\mu$ and not zero, but you do not know it and use zero. What happens to you?`,
      ],
      work: [
        t`You always hold a bet of $-\mu$ on average against a gap that does not close by that amount. No gain, only risk. Estimating the mean is the hard part, and it moves.`,
      ],
    },
  ],
};

const options: Section = {
  id: 'fast-options',
  title: 'Four hundred prices for one share',
  plain:
    'A share has one price. Its options have hundreds: every strike, every date, calls and puts. When the share moves a tick, all of them must move within thousandths of a second, or somebody buys the stale ones. So the option maker does not quote prices at all. The machine quotes a volatility surface, and turns it into prices over and over.',
  sources: [
    { id: 'hf-options', at: 'sections 3 to 7' },
    { id: 'natenberg', at: 'ch. 15' },
    { id: 'avellaneda-stoikov', at: 'section 2' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'stale',
      title: 'How long is a quote good?',
      steps: [
        {
          say: t`You quote an option with a half spread of $h$ around its fair value. Its delta is $\Delta$. The share moves by $dS$ before you can react. By how much is your quote off?`,
          tex: t`|\Delta\,dS|`,
        },
        {
          say: t`When can someone take it and have a sure gain?`,
          tex: t`|dS|>\frac h{|\Delta|}`,
          ask: {
            prompt: 'The error must be larger than your half spread.',
            options: [
              { tex: t`|dS|>\tfrac h{|\Delta|}` },
              { tex: t`|dS|>h`, no: 'The option moves only by delta times the share.' },
              { tex: t`|dS|>\Delta h`, no: 'A small delta makes you safer, not less safe.' },
            ],
          },
        },
        {
          say: t`The share moves by about $\sigma\sqrt t$ in a time $t$. So your quote lives for about`,
          tex: t`t\approx\Big(\frac h{\sigma\,\Delta}\Big)^2`,
          why: t`Twice the spread buys four times the time. A maker who is slow must quote wide, and gets no business. That is the arms race in one line.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: four seconds',
      ask: [
        t`A share at ₹1000 has a daily volatility of $1.5\%$, and a day has $22{,}500$ seconds. Your option has a delta of $0.5$ and a half spread of $10$ paise. How long is your quote good?`,
      ],
      work: [
        t`₹15 a day is $\tfrac{15}{150}$, so $10$ paise in one second. The share may move $20$ paise, which takes about four seconds. With $400$ quotes on the same share you must renew a hundred a second just to stand still. And if the share jumps you have no time at all.`,
      ],
    },
    {
      kind: 'derive',
      id: 'parity',
      title: 'Parity with real quotes',
      steps: [
        {
          say: t`Put–call parity, topic 9.8, says $C-P=S-Ke^{-rT}$. Now every price has a bid and an ask. Buy the share, sell the call, buy the put. Which sides do you get?`,
          tex: t`+C_{\text{bid}}-P_{\text{ask}}-S_{\text{ask}}`,
          ask: {
            prompt: 'You always get the worse side.',
            options: [
              { tex: t`C_{\text{bid}}-P_{\text{ask}}-S_{\text{ask}}` },
              {
                tex: t`C_{\text{ask}}-P_{\text{bid}}-S_{\text{bid}}`,
                no: 'You sell at the bid and buy at the ask.',
              },
              { tex: t`C-P-S\text{ at mid}`, no: 'Nobody trades with you at the mid.' },
            ],
          },
        },
        {
          say: t`At the end you hold exactly $K$ in cash, whatever happens. So the sure profit now is`,
          tex: t`\begin{aligned}&C_{\text{bid}}-P_{\text{ask}}-S_{\text{ask}}\\&\qquad+Ke^{-rT}\end{aligned}`,
          why: t`This is the conversion. The mirror image is the reversal. Between the two lies a band in which parity is broken, and nobody can do anything about it. Its width is the sum of the three spreads.`,
        },
      ],
    },
    { kind: 'widget', id: 'parity' },
    {
      kind: 'example',
      title: 'Example: is it there?',
      ask: [
        t`Share ₹1000.00 to ₹1000.20. Call with strike ₹1000 at ₹31.00 to ₹31.50, put at ₹23.50 to ₹24.00. The strike is worth ₹993 today. Is there free money?`,
      ],
      work: [
        t`At the mid, $C-P=7.5$ and $S-993=7.1$, so parity seems broken by $40$ paise. But the conversion gives $31-24$ less $1000.20-993$, so $-0.20$. The reversal gives $23.50-31.50$ plus $1000-993$, so $-1.00$. Nothing there. Most of the “arbitrage” in screenshots looks like this.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`So the maker earns from the spread, and must carry what is left in the book. Delta is sold off at once with the share or its future. Vega and gamma stay. The rule of topic 18.2 works here as well, with volatility in the place of the price: with too much vega in hand, lower your volatility for all options, not only for the one you just bought.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, the pile is a surface',
      ask: [
        t`You hold ₹20 lakh of vega per point, all from one-month options. Volatility moves by $1.2$ points on a typical day. You weigh risk with $\gamma=10^{-7}$ per rupee. How far do you lean over the next day?`,
      ],
      work: [
        t`As in topic 18.2, $q\gamma\sigma^2\tau$ with $q$ = ₹20 lakh and $\sigma=1.2$: $0.2\cdot1.44=0.29$ points. If your fair volatility is $16$, quote around $15.7$. Three-month options move with less than full strength, so they lean less. The whole surface bends a little where you are full.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: how much evidence is a month?',
      ask: [
        t`The 2024 paper on this reading list tests rules on options on the American index with data every few minutes, for one month. Suppose that such a test shows a yearly Sharpe ratio of $3$. How sure are you?`,
      ],
      work: [
        t`The error of a yearly Sharpe ratio over $T$ years is about $\tfrac1{\sqrt T}$. For a month that is $3.5$. So $3$ is less than one standard error away from zero! Data every five minutes do not help: they say more about volatility, but not about the mean. The authors choose options by volatility and Greeks and then weigh them with the methods of part 14. That is a fine exercise. It is not yet proof.`,
      ],
    },
    {
      kind: 'care',
      title: 'Fast is a business, not a skill to copy',
      lines: [
        t`The race for thousandths of a second is run by a few firms, with machines next to the exchange. You will not beat them from home. What you can take from here: use limit orders in options, never at market. Look at the spread in volatility points, not in rupees. And do not trade right after a jump, when all quotes are wide.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Your half spread is $30$ paise and the delta is $0.3$. How far may the share move? How much longer is that safe than for $h=10$, $\Delta=0.5$?`,
      ],
      work: [t`₹1 in place of $20$ paise, so five times as far and $25$ times as long.`],
    },
    {
      ask: [t`In the parity example the call is now ₹31.90 to ₹32.40. Is there a trade?`],
      work: [
        t`Conversion: $31.90-24=7.90$ less $1000.20-993=7.20$ leaves $0.70$. Yes, $70$ paise before fees and taxes. The size that waits at these prices decides if it is worth it.`,
      ],
    },
    {
      ask: [
        t`An option costs ₹40 to ₹42 and its vega is ₹1.6 per point. How wide is the spread in volatility?`,
      ],
      work: [
        t`$\tfrac2{1.6}=1.25$ points. If you buy and sell once you need volatility to move by that much only to get your money back.`,
      ],
    },
    {
      ask: [
        t`Why are the quotes for options far out of the money wide in relation to their price?`,
      ],
      work: [
        t`Their price is small, but costs per contract are not. Few people trade them, so a pile stays long. And whoever buys them may know of a jump that the maker cannot hedge.`,
      ],
    },
    {
      ask: [
        t`A maker buys $100$ calls from a client and hedges at once with $\Delta=0.5$. The share costs $4$ paise of half spread, the option was bought $20$ paise below fair. What is earned per option, and what remains at risk?`,
      ],
      work: [
        t`$20-0.5\cdot4=18$ paise. What remains is the position in volatility: long gamma and vega, short theta. It must be earned over days, topic 11.3, or sold on.`,
      ],
    },
  ],
};

const system: Section = {
  id: 'system',
  title: 'From an idea to a machine that may lose real money',
  plain:
    'A good idea is a tenth of the work. The rest is plumbing: clean data, an honest test, orders that do not get lost, and a red button. Most ideas die in the honest test, and they should. Most disasters come from the plumbing. This topic is about not fooling yourself, and about not blowing up.',
  sources: [
    { id: 'aldridge', at: 'ch. 16 to 19' },
    { id: 'hilpisch-py', at: 'ch. 1 to 3' },
  ],
  blocks: [
    {
      kind: 'table',
      head: ['Stage', 'What it does', 'How it goes wrong'],
      rows: [
        [
          'Data',
          'Record, clean, keep the time of arrival',
          'Dead companies missing, later fixes included',
        ],
        ['Idea', 'Say why somebody should lose to you', 'No reason, only a pattern'],
        ['Back-test', 'Act on past data as if live', 'Peeks ahead, free trades, chosen from many'],
        ['Paper trading', 'Live data, no money', 'Orders fill too well'],
        ['Small money', 'Compare each fill with the test', 'Nobody compares'],
        ['Live', 'Limits, watchers, a red button', 'The limits were off for a test'],
      ],
    },
    {
      kind: 'derive',
      id: 'luck',
      title: 'How good does nothing look?',
      steps: [
        {
          say: t`You test $N$ rules that are all worthless, over $T$ years. How far from zero is the measured yearly Sharpe ratio of one of them?`,
          tex: t`\text{about }\frac1{\sqrt T}`,
        },
        {
          say: t`In units of this error, how large is the best of $N$? A bell curve passes $z$ with a chance of about $e^{-z^2/2}$. The best is where we expect one case.`,
          tex: t`N\,e^{-z^2/2}=1\;\Rightarrow\;z=\sqrt{2\ln N}`,
          ask: {
            prompt: 'Take logarithms.',
            options: [
              { tex: t`z=\sqrt{2\ln N}` },
              { tex: t`z=\ln N`, no: 'There is a square in the exponent.' },
              { tex: t`z=N`, no: 'It grows much more slowly.' },
            ],
          },
        },
        {
          say: t`So the best worthless rule shows`,
          tex: t`\text{Sharpe}\approx\sqrt{\frac{2\ln N}T}`,
          why: t`For a thousand rules on four years it is $1.9$. That is more than most funds have. It is a rough upper guide, and rules that are alike give less. Whoever shows you a back-test must tell you $N$. Usually they do not even know it.`,
        },
      ],
    },
    { kind: 'widget', id: 'backtest' },
    {
      kind: 'example',
      title: 'Example: three lies and a coin',
      ask: [
        t`We traded pure noise with rules of the kind “follow the last $w$ days”, sixty times. What did the test show for each lie?`,
      ],
      work: [
        t`Honest, with a cost of $5$ basis points: a Sharpe ratio of $-0.2$. Without cost: zero. The best of twenty rules, no cost: $0.6$, and then $0.0$ in the next year. With a peek at today’s close: $4.0$, in the test and also after it, for the peek works on all data. That is the worst one. It passes every test but the real one.`,
      ],
    },
    {
      kind: 'result',
      title: 'One loop for test and life',
      lines: [
        t`Write the strategy as a function that gets one event at a time: a price, a fill, the clock. It answers with orders. In the test the events come from a file, and in life from the exchange. The strategy cannot tell which. So it cannot peek: tomorrow’s event has not been handed to it yet. And you run in life the very code that you have tested.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, the red button',
      ask: [
        t`A mistake makes your program send $20$ orders a second, each for ₹5 lakh, each losing $0.05\%$. How much do you lose before a person reacts after three minutes? Which limits would have helped?`,
      ],
      work: [
        t`$20\cdot180\cdot250$ = ₹9 lakh, and a position that may be ₹180 crore. A limit of ten orders a minute, a largest position, or a stop after ₹50,000 of loss would each have caught it within seconds. On 1 August 2012 Knight Capital switched on old code by mistake on one of eight servers. It lost over $400$ million dollars in $45$ minutes, and with it the company.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Then watch it. Each day compare what you got with what the test would have done on the same day. The gap has names: worse fills, lost orders, late data, impact. If the gap grows while the test still looks fine, the plumbing leaks. If the test itself decays, the idea is dying. All ideas die, since others find them too.`,
      ],
    },
    {
      kind: 'care',
      title: 'Check it before you need it',
      lines: [
        t`Press the red button on a quiet day. Pull the cable while orders are open. Feed it a price of zero, a price a hundred times too large, the same message twice. In India, programs that trade for you must also follow the rules of SEBI and of your broker. Read them first.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Someone tried $200$ rules on five years of data and shows the best, with a Sharpe ratio of $1.4$. Are you impressed?`,
      ],
      work: [t`$\sqrt{\tfrac{2\ln200}{5}}=1.46$. That is just what luck would give.`],
    },
    {
      ask: [
        t`Your test uses the companies that are in the Nifty today, over the last fifteen years. What is wrong?`,
      ],
      work: [
        t`They are in it because they did well. Those that failed or were dropped are missing. Any rule that buys and holds them looks brilliant. Use the list as it was on each day.`,
      ],
    },
    {
      ask: [
        t`Your signal uses the closing price and buys at the same close. Is it a peek? How do you repair it?`,
      ],
      work: [
        t`Yes, a small one: you know the close only when it is over. Decide with prices up to 15:20, or trade at the next open. If the profit is gone after that, it never was there.`,
      ],
    },
    {
      ask: [
        t`A strategy has a true Sharpe ratio of $1$. For how many years must it run until its result is two standard errors from zero?`,
      ],
      work: [
        t`$T=4$ years. With a true ratio of $0.5$ it is $16$. So most live results say little, and you need reasons as well.`,
      ],
    },
    {
      ask: [
        t`The live result is $0.04\%$ a day worse than the test, and you trade once in and once out per day with $100\%$ of the capital. What does it say about your costs?`,
      ],
      work: [
        t`Two trades a day, so $2$ basis points for each beyond what you assumed. Measure spread, impact and delay apart, and put them into the test.`,
      ],
    },
  ],
};

const fair: Section = {
  id: 'fair',
  title: 'What do traders owe to the market?',
  plain:
    'On 6 May 2010 American shares fell by about nine percent and came back, all within half an hour. No war, no bank, no news. The makers had stepped back, one after the other, for sensible reasons. This last topic asks how a market of sensible people can fall into a hole, which rules help, which only seem to, and what you owe to a thing that you live from.',
  sources: [{ id: 'trades-quotes', at: 'ch. 22' }],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Follow the circle. Prices move more, so holding shares is more dangerous, so makers quote wider and less, topic 18.2. So the same order now moves the price more. Nobody did anything wrong. Let us see if the circle comes to rest.`,
      ],
    },
    {
      kind: 'derive',
      id: 'storm',
      title: 'Two volatilities, or none',
      steps: [
        {
          say: t`Let $x$ be the volatility. News alone would give $n$. Spreads grow with $x^2$, as Avellaneda and Stoikov found, and wide spreads add to the moves.`,
          tex: t`x=n+m\,x^2`,
        },
        {
          say: t`Solve for $x$.`,
          tex: t`x=\frac{1\pm\sqrt{1-4mn}}{2m}`,
          ask: {
            prompt: 'When is there no solution at all?',
            options: [
              { tex: t`4mn>1` },
              { tex: t`mn>1`, no: 'Look at what is under the root.' },
              { tex: t`m<0`, no: 'Fear makes m positive.' },
            ],
          },
          why: t`Below the edge there are two solutions. The small one is stable: a little more volatility calms down again. The large one is the point of no return. At $4mn=1$ they meet, and beyond it there is no calm state. The market runs away until something else stops it.`,
        },
        {
          say: t`How does the calm state look just before the edge?`,
          tex: t`x\to\frac1{2m}=2n`,
          why: t`Volatility is then only twice what news alone would give. That does not look like the edge of a cliff. This is why storms come as a surprise, and why “it has been calm for years” is no comfort.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a small step too far',
      ask: [t`Take $n=1$. Find the volatility for $m=0.10$, $0.20$, $0.24$, $0.25$ and $0.26$.`],
      work: [
        t`$1.13$, $1.38$, $1.67$, $2.00$, and no answer. From $0.24$ to $0.25$ fear grew by $4\%$ and volatility by $20\%$. One more step of the same size and there is no market.`,
      ],
    },
    { kind: 'widget', id: 'flash' },
    {
      kind: 'example',
      title: 'Example: what a pause can do',
      ask: [
        t`In our small model a large seller comes for half an hour. If makers have no fear the price falls $1.3\%$. If they are fearful, it falls $5$ to $12\%$ and is back an hour later. Now trading stops for ten minutes after a fall of $2\%$. What happens, and why?`,
      ],
      work: [
        t`It falls $2.1$ to $2.4\%$. The pause does not change the seller, nor the value. It gives nerves time to settle and slow buyers time to come. It cuts the circle, not the news. If the fall comes from real news, a pause only delays it.`,
      ],
    },
    {
      kind: 'table',
      head: ['Rule', 'The good intention', 'What it may do as well'],
      rows: [
        ['Pause after a large fall', 'Cuts the circle', 'People hurry to sell before it comes'],
        ['Larger tick', 'Calmer, deeper queues', 'Dearer for small traders, race for the queue'],
        ['Tax on each trade', 'Less empty trading', 'Wider spreads, and often more volatility'],
        [
          'Duty to quote for makers',
          'Someone is always there',
          'They leave on the bad day, or want pay',
        ],
        [
          'Auctions every moment',
          'Ends the race for speed',
          'You do not know the price when you order',
        ],
        [
          'Slowing all orders a little',
          'Slow quotes are not picked off',
          'More games around the delay',
        ],
      ],
    },
    {
      kind: 'text',
      lines: [
        t`In India, trading in all shares stops when the index moves by $10$, $15$ or $20\%$, for a time that depends on the size of the move and the hour. Single shares have price bands. Bouchaud and co-authors end their book with a warning that fits every line of the table: markets adapt to each new rule, and the effect is seldom the one that was planned.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, is this allowed?',
      ask: [
        t`Three colleagues ask you. A posts many bids that they mean to cancel, to lure buyers. B cancels bids when the queue behind gets thin. C learns from a client’s call that a large order will come, and buys first. Which of these are wrong?`,
      ],
      work: [
        t`A is spoofing: a lie told with orders. It is illegal. C is front running: a theft from the client. It is illegal as well. B just manages risk with what everyone can see, as in topic 18.3. The line is not speed, nor profit. The line is whether you deceive somebody or break a trust.`,
      ],
    },
    {
      kind: 'care',
      title: 'The end of the road, and what it was for',
      lines: [
        t`You began with a coin and now you can price an option, hedge it, sell it into a real book and say why the book is there. Use it well. A price is a public good: farmers, pension funds and factories decide with it. Each honest trade makes it a little better, and each trick makes it a little worse. And the first rule of all of this stays the one from part 0. If you cannot derive it, do not bet on it.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$n=1.2$ and $m=0.2$. Is there a calm state? How large is it?`],
      work: [
        t`$4mn=0.96<1$, so yes: $x=\tfrac{1-0.2}{0.4}=2.0$. The other one is at $3.0$: one shock that carries volatility past it, and there is no way back.`,
      ],
    },
    {
      ask: [
        t`Show that the smaller solution is stable: start a little above it and repeat $x\to n+mx^2$.`,
      ],
      work: [
        t`The slope of the map is $2mx$. At the smaller solution it is $1-\sqrt{1-4mn}<1$, so gaps shrink. At the larger one it is $1+\sqrt{1-4mn}>1$, and they grow.`,
      ],
    },
    {
      ask: [
        t`Before October 1987 about $80$ billion dollars of American shares were “insured” by a rule that copies a put. About $5$ billion were traded on a normal day. After a fall the rule sells $5\%$ of the shares. How much of a day’s volume is that, and which loop is it?`,
      ],
      work: [
        t`$4$ billion, so $80\%$ of a day. Whoever copies a put must sell after a fall, topic 11.3, and that causes the next fall, topic 16.4.`,
      ],
    },
    {
      ask: [
        t`A tax of $0.1\%$ is put on each trade. A maker earned a half spread of $0.01\%$. What happens to quotes, and who pays the tax in the end?`,
      ],
      work: [
        t`The maker must widen by about the tax on each side, so spreads grow roughly tenfold, or the maker is freed from the tax. In both cases those who take pay. Few trades disappear that anybody calls useless without some that somebody needs.`,
      ],
    },
    {
      ask: [
        t`In a crash you hold cash and the price is far below what you think is right. Should you buy? What do you give to others by it?`,
      ],
      work: [
        t`If you are sure of the value, have no debt and can wait, yes. You are the buyer who ends the circle, and you will be paid well for it. Most who tried it with borrowed money are in part 16 as an example.`,
      ],
    },
  ],
};

export const EXECUTE = [execution];
export const PAIRS = [pairs];
export const OPTIONS = [options];
export const SYSTEM = [system];
export const FAIR = [fair];

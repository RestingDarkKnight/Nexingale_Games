/** The trade from the order to the verdict: entry, hedge, the night, the account. */
import type { Section } from '../../course/types';

const t = String.raw;

const entry: Section = {
  id: 'entry',
  title: 'Getting in without giving it away',
  plain:
    'On paper you sell at ₹39.20. On the screen the bid is ₹38.45 and the ask is ₹39.95. The middle is a price at which nobody has promised you anything. Between the paper and the screen lies a part of your edge, and it goes to whoever stands there all day. Now you choose how to deal with them.',
  sources: [
    { id: 'trades-quotes', at: 'ch. 21' },
    { id: 'perold', at: 'whole paper' },
    { id: 'natenberg', at: 'ch. 11' },
    { id: 'avellaneda-stoikov', at: 'section 2' },
  ],
  blocks: [
    {
      kind: 'example',
      title: 'Example: the spread in the only unit that counts',
      ask: [
        t`Each option is quoted $1.50$ wide. Your edge is ₹15 for the straddle and ₹10 for the butterfly. Which part of it do you pay for getting in at the market price, and for getting in and out?`,
      ],
      work: [
        t`Each option costs half a spread, ₹0.75. The straddle has two, so ₹1.50: a tenth of the edge, a fifth with the way out. The butterfly has four: ₹3 and ₹6, so $30\%$ and $60\%$. The insurance that looked so good in the last chapter is dear to trade. If you want wings, plan to keep them until the end.`,
      ],
    },
    {
      kind: 'derive',
      id: 'vol-points',
      title: 'The same spread in volatility',
      steps: [
        {
          say: t`At the money the price is about $0.4\,S\,\sigma\sqrt T$ for one option. How much does it change per point of volatility?`,
          tex: t`\text{vega}=0.4\,S\sqrt T\cdot0.01`,
        },
        {
          say: t`With $S=1000$ and $T=\tfrac1{12}$:`,
          tex: t`0.4\cdot1000\cdot0.289\cdot0.01=1.15`,
        },
        {
          say: t`So how wide is a spread of ₹1.50?`,
          tex: t`\tfrac{1.50}{1.15}=1.3\text{ points}`,
          ask: {
            prompt: 'Rupees over rupees per point.',
            options: [
              { tex: t`1.3\text{ points}` },
              { tex: t`1.7\text{ points}`, no: 'Divide the spread by vega, do not multiply.' },
              { tex: t`0.15\text{ points}`, no: 'Check the decimal point.' },
            ],
          },
          why: t`You sell at $33.4\%$ and could buy back at $34.7\%$. Now compare: your belief of $5.7\%$ for the night means a volatility of $28.1\%$. The edge is six points, the spread is a bit over one.`,
        },
      ],
    },
    { kind: 'widget', id: 'entry' },
    {
      kind: 'derive',
      id: 'wait',
      title: 'Wait at the middle, or take?',
      steps: [
        {
          say: t`You put a limit order at the middle. With chance $f$ someone comes, and you save the half spread $h$. If nobody comes, the price has moved away by $d$ on average, and you take. What do you pay on average?`,
          tex: t`(1-f)(h+d)`,
          ask: {
            prompt: 'What do you pay if you are filled?',
            options: [
              { tex: t`(1-f)(h+d)` },
              { tex: t`(1-f)\,h`, no: 'Those who are not filled have also lost d.' },
              { tex: t`h-f\,h`, no: 'That leaves out why you were not filled.' },
            ],
          },
        },
        {
          say: t`It beats taking if this is smaller than $h$.`,
          tex: t`f>\frac d{h+d}`,
          why: t`With $h=0.75$ and $d=0.5$ a chance of $40\%$ is enough. We assume $60\%$, so you pay ₹0.50 in place of ₹0.75. Note when you are not filled: when the price runs away in your favour without you. And you are filled at once when it runs against you. Topic 18.3 again.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: too big for the book',
      ask: [
        t`Ten lots of this strike trade in an hour, and you want to sell eight. The daily volatility of the option’s own volatility is $1.5$ points, and $60$ lots trade a day. How far do you push it?`,
      ],
      work: [
        t`Root law, topic 18.4: $1.5\cdot\sqrt{\tfrac8{60}}=0.55$ points, on average two thirds of it, so $0.37$ points or ₹0.42 for each option. That is another half of the half spread. Spread it over two days if nothing urges you. Here something does not: the night is ten days away.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Three habits that cost nothing. Never send a market order in options. Trade the whole package at one price if the exchange offers it, or the leg that is harder to trade first. And do not trade in the first minutes of the day, when makers do not yet know where they stand.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, the shortfall',
      ask: [
        t`You decided when the straddle stood at ₹78.40. Two days later you had sold all, at ₹76.10 on average. The straddle is now at ₹75.90 in the middle. Name the parts.`,
      ],
      work: [
        t`The shortfall against your decision is ₹2.30. If two quiet days cost a straddle about ₹1.30 through time alone, that part is no loss of skill: you just started later. The remaining ₹1 is spread and impact. Write it down for each trade. After twenty of them you know your true cost.`,
      ],
    },
    {
      kind: 'care',
      title: 'Who takes the other side?',
      lines: [
        t`If you are filled in a second with a large size, ask who wanted it so badly. Perhaps an insurer of a large fund. Perhaps somebody who knows more about this company. The second is why the spread exists, topic 18.1. You never find out. So check for news once more before each order, not after.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`An option on another share is quoted ₹4 to ₹5 with a vega of ₹0.50. You believe that volatility is $3$ points too high. Is there a trade? Books: volatility and order book.`,
      ],
      work: [
        t`The spread is $2$ points, the half spread $1$. In and out cost $2$ of your $3$. Only if you can hold it to the end.`,
      ],
    },
    {
      ask: [
        t`Your resting orders are filled in $90\%$ of the cases, more than you expected. Is that good news?`,
      ],
      work: [
        t`Maybe not. Compare the price ten minutes after a fill with your price. If it is against you on average, you were picked off: the market moved and you were slow.`,
      ],
    },
    {
      ask: [
        t`Selling the put first was easy. Before you can sell the call the share falls by ₹8. What do you own now, and what do you do?`,
      ],
      work: [
        t`A sold put with a delta of about $+0.55$, so you are long the share and lost about ₹4. Sell half a share for each, and the danger is gone while you work on the call. Never wait and hope with one leg.`,
      ],
    },
    {
      ask: [
        t`Sixty days of data show that the spread of these options is widest at 9:15 and before the close, and narrowest at noon. Which orders do you send when?`,
      ],
      work: [
        t`Work your way in around noon, with limit orders at the middle. Keep the close for hedging in the share, where volume is high, topic 17.3.`,
      ],
    },
    {
      ask: [
        t`Your back-test of this idea assumed trades at the middle and earned ₹10 a share with butterflies. What is left with ₹3 on the way in, and with ₹3 more on the way out?`,
      ],
      work: [
        t`₹7 and ₹4. A test at the middle has shown you a strategy that belongs to the market makers.`,
      ],
    },
  ],
};

const hedge: Section = {
  id: 'hedge',
  title: 'What a hedge can do, and what it cannot',
  plain:
    'You bet on the size of one night. But there are ten days before it, and the share does not stand still. If it drifts to ₹950, you no longer have a bet on a night: you have a bet that the share comes back. You never wanted that. A hedge takes it away. And then comes the night, and the hedge can do nothing at all. Both halves of this sentence matter.',
  sources: [
    { id: 'natenberg', at: 'ch. 8' },
    { id: 'hull', at: '19.4 to 19.10' },
    { id: 'deep-hedging', at: 'section 1' },
    { id: 'leland', at: 'section 2' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'daily-gain',
      title: 'What a hedged seller earns in a day',
      steps: [
        {
          say: t`You sold the straddle and hold $\Delta$ shares against it. The share moves by $r$ in a day. Taylor, topic 8.4:`,
          tex: t`\text{gain}\approx-\Theta\,\delta t-\tfrac12\Gamma S^2r^2`,
          why: t`The first order in $r$ is gone: that was the hedge.`,
        },
        {
          say: t`With no interest Black–Scholes ties the two together, topic 11.1: $\Theta\,\delta t=-\tfrac12\Gamma S^2v$, where $v$ is the variance that prices expect for this day. So`,
          tex: t`\text{gain}\approx\tfrac12\Gamma S^2\,(v-r^2)`,
          ask: {
            prompt: 'When do you earn?',
            options: [
              { tex: t`\text{if }r^2<v` },
              { tex: t`\text{if }r>0`, no: 'The direction has gone.' },
              { tex: t`\text{if }r^2>v`, no: 'That is the buyer.' },
            ],
          },
          why: t`On a quiet day $v=1.39\%$ squared. On the night it is that plus $7.5\%$ squared. One formula for all days. The night is just a very long day.`,
        },
        {
          say: t`Add up all days. If you believe in $\sigma_q=20\%$ and $5.7\%$, which day brings the money?`,
          tex: t`\frac{0.075^2-0.057^2}{(0.22^2-0.20^2)/252}\approx71`,
          why: t`The night has $71$ times the edge of one quiet day, so three and a half times that of all other days together. The rest of the month is just waiting, with risk in it. That is what you hedge.`,
        },
      ],
    },
    { kind: 'widget', id: 'hedge' },
    {
      kind: 'table',
      head: ['Swings of the sold straddle, ₹ a share', 'No hedge', 'Weekly', 'Daily'],
      rows: [
        ['Ten days before', '9.6', '6.6', '3.0'],
        ['The night', '36.8', '30.1', '30.1'],
        ['Ten days after', '33.1', '18.6', '6.0'],
        ['All together', '51.5', '36.8', '31.6'],
        ['Mean gain after costs', '13.9', '13.1', '12.8'],
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Read it slowly. The daily hedge costs ₹1.10 of ₹13.90 and takes away four tenths of the swings. But look at the night: $36.8$ becomes $30.1$ and not less. And that gain comes only from starting the night level, not from any trade during it. Whoever says “we are hedged” before such a night has not read this table.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the evening before',
      ask: [
        t`The share stands at ₹960. You are short the straddle and prices still expect $7.5\%$. What is your delta, and what do you do?`,
      ],
      work: [
        t`$\sqrt w=8.8\%$, so $d_1=\tfrac{\ln0.96}{0.088}+0.044=-0.42$. The straddle has a delta of $2N(d_1)-1=-0.33$. You are short it, so $+0.33$: you win if the share rises. Sell a third of a share for each. If you do not, you go into the night with a view on the direction, and you have none.`,
      ],
    },
    {
      kind: 'derive',
      id: 'how-often',
      title: 'How often? A square root and a third root',
      steps: [
        {
          say: t`With $n$ hedges the error that is left has a variance of about $\tfrac an$. The cost grows like $b\sqrt n$, since each trade is as large as a typical move, topic 11.4. You weigh variance with $\lambda$. Minimise`,
          tex: t`\lambda\frac an+b\sqrt n`,
        },
        {
          say: t`Set the derivative to zero.`,
          tex: t`-\frac{\lambda a}{n^2}+\frac b{2\sqrt n}=0`,
        },
        {
          say: t`Solve for $n$.`,
          tex: t`n=\Big(\frac{2\lambda a}b\Big)^{2/3}`,
          ask: {
            prompt: 'Bring both powers of n to one side.',
            options: [
              { tex: t`\big(\tfrac{2\lambda a}b\big)^{2/3}` },
              {
                tex: t`\big(\tfrac{2\lambda a}b\big)^{1/2}`,
                no: 'n² over the root of n is n to the three halves.',
              },
              { tex: t`\tfrac{2\lambda a}b`, no: 'There is still a power to undo.' },
            ],
          },
          why: t`If trading costs are eight times as high you hedge a quarter as often. Nobody knows $\lambda$ exactly, but the shape is what matters: the first few hedges do most of the work.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a machine as hedger',
      ask: [
        t`A network is trained on thousands of paths with costs, topic 15.12. On quiet days it trades less than you, and before the night it buys wings. Has it discovered something?`,
      ],
      work: [
        t`Both can be explained, and that is good. A band without trades is best with costs, topic 11.4. And only options help against a jump, topic 11.5. But it knows wild nights only if you put them into the paths. If you train it on bell curves, it will sleep well and die, just like a person.`,
      ],
    },
    {
      kind: 'care',
      title: 'A stop order is not a hedge',
      lines: [
        t`“I will buy it back if I lose ₹50.” At 9:15 the share opens $12\%$ lower. There was no price in between. You buy back at a loss of ₹50 or ₹130, whatever the morning says. A stop works when prices move step by step. The only real stop through a night is an option that you own, or a smaller size.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Your hedged straddle has $\tfrac12\Gamma S^2=5000$. On a quiet day prices expect $1.39\%$ and the share moves $2.5\%$. What do you gain? Books: Greeks and volatility.`,
      ],
      work: [t`$5000\cdot(0.000193-0.000625)=-2.2$ rupees a share.`],
    },
    {
      ask: [
        t`On the evening before, $\tfrac12\Gamma S^2=\tfrac{0.4\cdot1000}{0.088}=4530$. What does the formula give for a night of $3\%$ and of $20\%$? The exact values are ₹27 and $-$₹130.`,
      ],
      work: [
        t`$4530\cdot(0.0058-0.0009)=22$ and $4530\cdot(0.0058-0.04)=-155$. For small moves it is fine. For large ones Taylor’s second step fails, since the bend itself is gone.`,
      ],
    },
    {
      ask: [
        t`You hedge with the volatility that prices show, $34\%$ on day $0$. Your own is $28\%$. Does the delta at the money depend much on it? And at ₹900?`,
      ],
      work: [
        t`At the money hardly: the call has $0.52$ or $0.51$. At ₹900 it does: the call has $0.15$ or $0.11$. The wrong volatility hurts most where the share has already gone, and just when you are nervous.`,
      ],
    },
    {
      ask: [
        t`Trading the share costs $0.03\%$. On a typical day delta changes by $0.11$. What do twenty days cost per share of the straddle?`,
      ],
      work: [
        t`$20\cdot0.11\cdot1000\cdot0.0003$ = ₹0.66. Little here. For an option on a small share, with $0.3\%$, it would be ₹6.60, half of the edge.`,
      ],
    },
    {
      ask: [
        t`You are short a straddle in one bank and buy one in another, both with results in the same week. What are you hedged against, and against what not?`,
      ],
      work: [
        t`Against a storm in all banks, and against volatility as a whole. Not against a bad surprise in just the first one. This is a pairs trade on nights, topic 18.6. It is only as good as the likeness of the two.`,
      ],
    },
  ],
};

const night: Section = {
  id: 'night',
  title: 'The night, and the morning after',
  plain:
    'Now it happens. At nine in the morning you see one number, and within a second you know if you are right, or lucky, or neither. Then comes the question that people forget to plan: what now? Stay, or go? The time to decide that is before the night, when you are calm.',
  sources: [
    { id: 'natenberg', at: 'ch. 13 and 20' },
    { id: 'hull', at: '19.6' },
    { id: 'trades-quotes', at: 'ch. 21' },
  ],
  blocks: [
    {
      kind: 'table',
      head: ['The share opens', 'Gain on the night, straddle', 'With wings'],
      rows: [
        ['where it was', '+₹35', '+₹28'],
        ['3% away', '+₹27', '+₹20'],
        ['5% away', '+₹14', '+₹9'],
        ['7.5% away', '−₹7', '−₹9'],
        ['12% away', '−₹50', '−₹37 up, −₹42 down'],
        ['20% away', '−₹130', '−₹56'],
      ],
    },
    {
      kind: 'derive',
      id: 'crush',
      title: 'Where do thirty-five rupees come from if nothing moves?',
      steps: [
        {
          say: t`On the evening before, the straddle holds the variance of $11$ quiet days and of the night.`,
          tex: t`0.8\cdot1000\cdot\sqrt{0.0077}=70`,
        },
        {
          say: t`In the morning only $10$ quiet days are left, $w=0.0484\cdot\tfrac{10}{252}=0.0019$.`,
          tex: t`0.8\cdot1000\cdot\sqrt{0.0019}=35`,
          ask: {
            prompt: 'The root of 0.0019 is 0.0438.',
            options: [
              { tex: t`35` },
              { tex: t`17.5`, no: 'The price goes with the root of the variance.' },
              { tex: t`64`, no: 'That is one quiet day less. The night is gone as well.' },
            ],
          },
        },
        {
          say: t`The difference is the price of fear for one night.`,
          tex: t`70-35=35`,
          why: t`Volatility “falls” from $42\%$ to $22\%$. But this is nobody’s luck: it was planned. The gain is your wage if the share stands still, and it is gone at a move of about $7\%$.`,
        },
      ],
    },
    { kind: 'widget', id: 'night' },
    {
      kind: 'example',
      title: 'Example: stay or go?',
      ask: [
        t`The share opened $2\%$ lower and you have gained ₹31 a share. The straddle is now at ₹39. The old plan was to keep it until the end. What speaks for it, and what against?`,
      ],
      work: [
        t`What is left of the edge? Quiet days at $22\%$ against your $20\%$: about ₹3, of which you pay ₹1.50 if you leave now. So staying is right by a little, if you go on hedging. Without a hedge you take a swing of ₹33 for ₹3. That is no trade. Ask the question of topic 14.11: would I open this position today? If not, close it.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the bad morning',
      ask: [
        t`The share opens $12\%$ lower. You lose ₹50 a share. A voice says: sell more now, volatility is high and it will come back. Another says: buy it all back, at once. What do you do?`,
      ],
      work: [
        t`First, your bet is over. It was on the night, and it is lost. What you hold now is nearly a short put deep in the money: a share. Sell shares until delta is zero, which is cheap and quick. Then close the options at leisure with limit orders, when spreads are narrow again. Do not double. The first voice wants its money back, and the market does not know what it owes you.`,
      ],
    },
    {
      kind: 'derive',
      id: 'explain',
      title: 'Explain every rupee',
      steps: [
        {
          say: t`Split the change of the option’s value into what moved: time, the share, the volatility.`,
          tex: t`dV\approx\Delta\,dS+\tfrac12\Gamma\,dS^2+\Theta\,dt+\mathcal V\,d\sigma`,
        },
        {
          say: t`For the night of a hedged seller with a move $r$ use the exact values. Hold the move at zero first, then let the share move.`,
          tex: t`\begin{aligned}\text{crush}&=V_{10}(S)-V_{11}(S)\\\text{move}&=V_{11}(S)-V_{11}(S')+\Delta(S'-S)\end{aligned}`,
          ask: {
            prompt: 'What must the two parts add up to?',
            options: [
              { tex: t`\text{the whole gain}` },
              { tex: t`\text{zero}`, no: 'Only at the break-even move.' },
              { tex: t`\text{the crush}`, no: 'Only if the share did not move.' },
            ],
          },
          why: t`At $5\%$: $+35$ from the crush and $-21$ from the move, so $+14$. If your parts do not add up to the money on the account, something is in your book that you do not know of. Find it before the next trade. Many of the disasters of topic 14.13 began with a small sum that nobody could explain.`,
        },
      ],
    },
    {
      kind: 'care',
      title: 'The plan was made by someone calmer',
      lines: [
        t`Before the night you wrote down: when I leave, what I do at $5\%$, at $12\%$, at $20\%$. In the morning you only carry it out. If you want to change it, wait an hour and write down why. Most changes do not survive the writing.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`The share opens $5\%$ higher. How much of the straddle’s ₹70 is left, and what is the new delta of the straddle?`,
      ],
      work: [
        t`$70-14$ = ₹56. With $\sqrt w=4.4\%$, $d_1=\tfrac{0.0488}{0.0438}+0.022=1.14$, so $2N(1.14)-1=0.75$. You are short it, so buy three quarters of a share.`,
      ],
    },
    {
      ask: [
        t`The results come, the share does not move at all, and implied volatility only falls to $30\%$. What does the market tell you? Books: crowds and volatility.`,
      ],
      work: [
        t`That the news is not over: perhaps the outlook comes tomorrow, or a decision is pending. Do not call it “too dear” before you know what is still expected.`,
      ],
    },
    {
      ask: [
        t`Your account says $+$₹12,000 for the night. Your parts say crush $+35{,}000$, move $-19{,}000$, costs $-1{,}000$. What do you do?`,
      ],
      work: [
        t`₹3000 are missing. Look for a wrong price in the evening, a leg with the wrong number of lots, or a hedge that was not carried out. Small or not, find it.`,
      ],
    },
    {
      ask: [
        t`Which is riskier in the ten days after the night: a sold straddle with the share at ₹1000 or at ₹920?`,
      ],
      work: [
        t`At ₹1000 the bend is largest, so gamma risk is highest. At ₹920 it is mostly a share position, and once you hedge it, little is left. But without a hedge the second is a plain bet on the direction.`,
      ],
    },
    {
      ask: [
        t`After five trades like this one you gained $+31,+27,+14,-50,+35$ rupees a share. What do you know?`,
      ],
      work: [
        t`The mean is $11.4$ and the error $\tfrac{34.8}{\sqrt5}=15.6$. You know nothing yet. You do know that your process ran five times. The next chapter asks for how long it must run.`,
      ],
    },
  ],
};

const verdict: Section = {
  id: 'verdict',
  title: 'Were you right, or were you lucky?',
  plain:
    'One trade is over. You won or lost, and it says almost nothing. A good decision can lose and a bad one can win. Only here, in a made-up market, can you do what no trader can: live the same month a thousand times. Run your plan. Then change one choice at a time and see which of them mattered.',
  sources: [
    { id: 'bhansali', at: 'ch. 1' },
    { id: 'ruppert', at: 'ch. 16' },
    { id: 'aldridge', at: 'ch. 16' },
    { id: 'thorp', at: 'whole paper' },
  ],
  blocks: [
    { kind: 'widget', id: 'verdict' },
    {
      kind: 'text',
      lines: [
        t`Now the truth, which no real market ever shows you. The night was drawn from two bells: nine times in ten with a size of $4.5\%$, one time in ten with $12\%$. Together that is $5.7\%$, against $7.5\%$ in the prices. Quiet days had $20\%$ against $22\%$. So the idea was right. Everything else was a question of keeping it.`,
      ],
    },
    {
      kind: 'table',
      head: [
        'Sold, held to the end, taken at market',
        'Mean gain',
        'Swing',
        'Mean of the worst 5%',
      ],
      rows: [
        ['Straddle, no hedge', '₹13.9', '₹52', '−₹128'],
        ['Straddle, daily hedge', '₹12.8', '₹32', '−₹86'],
        ['With wings, no hedge', '₹7.4', '₹38', '−₹55'],
        ['With wings, daily hedge', '₹6.4', '₹22', '−₹50'],
        ['Bought straddle, no hedge', '−₹17.0', '₹51', '−₹78'],
      ],
    },
    {
      kind: 'derive',
      id: 'how-long',
      title: 'How many trades until you know?',
      steps: [
        {
          say: t`Each trade has a mean $\mu$ and a swing $s$. After $n$ trades the mean has an error of $\tfrac s{\sqrt n}$. You want two errors between it and zero.`,
          tex: t`\mu=\frac{2s}{\sqrt n}`,
        },
        {
          say: t`Solve for $n$.`,
          tex: t`n=\Big(\frac{2s}\mu\Big)^2`,
          ask: {
            prompt: 'Square both sides.',
            options: [
              { tex: t`\big(\tfrac{2s}\mu\big)^2` },
              { tex: t`\tfrac{2s}\mu`, no: 'n stands under a root.' },
              {
                tex: t`\big(\tfrac{\mu}{2s}\big)^2`,
                no: 'A larger swing needs more trades, not fewer.',
              },
            ],
          },
        },
        {
          say: t`For the straddle without a hedge, and with a daily hedge:`,
          tex: t`\Big(\tfrac{103}{13.9}\Big)^2=55,\qquad\Big(\tfrac{63}{12.8}\Big)^2=24`,
          why: t`A good hedge does not only let you sleep. It lets you learn twice as fast whether your idea is true. Four results a year on one company: six years. On ten companies: well under one, as long as their nights are not all the same one.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: two traders after a year',
      ask: [
        t`One sold $16$ straddles each time, no hedge, and has doubled the money. The other sold $5$ with a daily hedge and is up by $12\%$. Whom do you give your money?`,
      ],
      work: [
        t`The second. With $16$ lots the mean growth is below zero, as the size chapter showed: among a hundred such traders some have doubled, and most are on the way out. You see only those who have not met their wild night yet. Judge the plan, not the year.`,
      ],
    },
    {
      kind: 'result',
      title: 'Which choice mattered?',
      lines: [
        t`In this market, in this order. The side: right or wrong, ₹30 apart. The size: the same trade makes you rich or broke. The hedge: four tenths of the swing for a twelfth of the gain. The way out: one or two rupees. The way in: one rupee. Most people spend their time in the opposite order.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the diary',
      ask: [t`What do you write down after the trade?`],
      work: [
        t`Five lines. What I believed and what the price said. What happened. How the gain splits into crush, move and costs. What I did against the plan. What I would change, and whether one trade is reason enough to change it. The fourth line is the one that makes you better.`,
      ],
    },
    {
      kind: 'care',
      title: 'What this market hides',
      lines: [
        t`Here the odds stay the same for ever. In real ones they move. If many sell nights, the price of fear falls until it is fair, or less. The edge that you measured belongs to the past, topic 16.2. And real wild nights are not drawn from a bell. So take less from this page than it seems to offer: not a strategy, but the order in which to ask.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A plan earns ₹6.40 with a swing of ₹21.60. How many trades until two errors? Books: strategy and data.`,
      ],
      work: [t`$\big(\tfrac{43.2}{6.4}\big)^2=46$.`],
    },
    {
      ask: [t`Someone wins $69\%$ of the trades with the straddle. What must you ask next?`],
      work: [
        t`How large the losses are. Here the mean of the worst twentieth is nine times the mean gain. A rate of winning says nothing without sizes.`,
      ],
    },
    {
      ask: [
        t`Your friend ran $50$ plans in the widget and shows the best one. Which chapter of this trade did they skip?`,
      ],
      work: [
        t`The evidence. The best of $50$ has been chosen by luck as well, topic 18.8. Run the winner once more with fresh lives.`,
      ],
    },
    {
      ask: [
        t`You sell five hedged straddles in each of $10$ companies a year. The gains are independent. Which yearly gain do you expect on ₹10 lakh, and with which swing?`,
      ],
      work: [
        t`$10\cdot5\cdot250\cdot12.8$ = ₹1.6 lakh, $16\%$. The swing is $\sqrt{10}\cdot5\cdot250\cdot31.6$ = ₹1.25 lakh, so a Sharpe ratio of $1.3$. If the nights are correlated with $0.3$, the swing is $\sqrt{1+9\cdot0.3}=1.9$ times as large and the ratio falls to $0.7$.`,
      ],
    },
    {
      ask: [
        t`Write down for each of the six subjects one sentence on what this trade would have been without it.`,
      ],
      work: [
        t`For example: without crowds, no reason why anyone overpays. Without volatility, you compare a month with a night to one without. Without pricing, no number for the edge. Without machines, a leak in the test. Without the order book, half of the butterfly’s edge gone at the counter. Without hedging and sizing, a good idea and no money left.`,
      ],
    },
  ],
};

export const AFTER = { entry: [entry], hedge: [hedge], night: [night], verdict: [verdict] };

/** 14.11 Judging a strategy, 14.12 bet sizing, 14.13 famous blow-ups. */
import type { Section } from '../../course/types';

const t = String.raw;

const judging: Section = {
  id: 'judging',
  title: 'Skill, or a lucky streak?',
  plain:
    'Someone shows you a profit chart that climbs like a staircase. How long must it climb before you believe it? How many other charts were thrown away before this one was shown? With two formulas you can answer both, and most charts do not survive.',
  sources: [
    { id: 'aldridge', at: 'ch. 5 and 15' },
    { id: 'ruppert', at: '16.5' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Sharpe ratio',
      lines: [
        t`Mean return above the safe rate, per unit of volatility, usually for a year:`,
        { tex: t`\text{SR}=\frac{\mu-r}{\sigma}` },
        t`Means grow with time and volatility with its root. So a yearly ratio is $\sqrt{252}\approx15.9$ times the daily one.`,
      ],
    },
    {
      kind: 'derive',
      id: 'error',
      title: 'How sure is a measured Sharpe ratio?',
      steps: [
        {
          say: t`You see $T$ years. The mean return per year has the error $\tfrac\sigma{\sqrt T}$.`,
          tex: t`\widehat{\text{SR}}\approx\text{SR}\pm\frac1{\sqrt T}`,
          why: t`For daily data the error of $\sigma$ adds almost nothing. The full formula has $\sqrt{(1+\tfrac12\text{SR}_d^2)/n}$ per day.`,
        },
        {
          say: t`So the usual test statistic for “is it more than zero” is`,
          tex: t`t=\text{SR}\,\sqrt T`,
          ask: {
            prompt: t`How long until a true Sharpe ratio of $0.5$ reaches $t=2$?`,
            options: [
              { tex: t`16\text{ years}` },
              { tex: t`4\text{ years}`, no: t`$0.5\sqrt4=1$. Not yet.` },
              { tex: t`1\text{ year}`, no: t`$0.5$ after a year: pure noise.` },
            ],
          },
          why: t`Daily data do not help: more days in the same year sharpen the volatility, not the mean. Only years do, or many independent bets.`,
        },
        {
          say: t`The same number tells you how often you will be in the red after $T$ years.`,
          tex: t`P(\text{loss})=N(-\text{SR}\sqrt T)`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: life with a good strategy',
      ask: [
        t`Your true Sharpe ratio is $1$. How often do you lose on a day, in a month, in a year?`,
      ],
      work: [
        t`$N(-0.063)=47\%$ of days, $N(-0.29)=39\%$ of months, $N(-1)=16\%$ of years. A good strategy looks like a coin when you check it daily. With a ratio of $2$ only $2.3\%$ of years are red.`,
      ],
    },
    {
      kind: 'derive',
      id: 'best',
      title: 'The best of many worthless strategies',
      steps: [
        {
          say: t`Try $n$ strategies with no skill on one year of data. Each measured ratio is noise with volatility $1$.`,
          tex: t`\widehat{\text{SR}}_i\sim N(0,1)`,
        },
        {
          say: t`You show the best one. For large $n$ it is close to`,
          tex: t`\E\max_i\widehat{\text{SR}}_i\approx\sqrt{2\ln n}`,
          ask: {
            prompt: t`The exact mean for $n=100$ is…`,
            options: [
              { tex: t`2.5` },
              { tex: t`0`, no: 'The mean of each is zero. The best of a hundred is not.' },
              { tex: t`10`, no: t`$\sqrt n$ belongs to sums, not to the largest.` },
            ],
          },
          why: t`$20$ tries give $1.87$, $1000$ give $3.24$. The rough formula is a bit high: $3.03$ for $100$.`,
        },
        {
          say: t`So compare what you see with this bar, and not with zero.`,
          tex: t`\widehat{\text{SR}}\;>\;\frac{\E\max_n}{\sqrt T}+\text{error}`,
          why: t`Always write down how many versions were tried, including each change of a setting. It is the most honest number in a back-test, and the one most often missing.`,
        },
      ],
    },
    { kind: 'widget', id: 'lucky' },
    {
      kind: 'definition',
      term: 'Drawdown',
      lines: [
        t`The fall from the highest point so far: $\text{DD}_t=\max_{s\le t}W_s-W_t$. The largest one tells you what a client would have had to sit through.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: how deep, even with skill?',
      ask: [
        t`Over three years, with volatility $10\%$ a year, what is a normal largest drawdown for Sharpe ratios $0$, $0.5$, $1$ and $2$?`,
      ],
      work: [
        t`From 3000 simulated histories each, the middle one is $19\%$, $14\%$, $11.5\%$ and $8.3\%$. So with a true ratio of $1$ you should expect to be down by more than a year’s volatility at some point. One in ten will even see $18.5\%$. Decide before you start at which drawdown you stop, or you will stop at the bottom.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: costs eat Sharpe ratios',
      ask: [
        t`A strategy trades four times a day and gains $3$ basis points per trade before costs. A trade costs $2$. Volatility is $0.5\%$ a day.`,
      ],
      work: [
        t`Before costs $0.12\%$ a day: $\tfrac{0.12}{0.5}\cdot15.9=3.8$. After costs $0.04\%$: $1.3$. If the cost is $3$ and not $2$, nothing is left. The faster you trade, the more your result is a statement about costs.`,
      ],
    },
    {
      kind: 'result',
      title: 'Seven sins of a back-test',
      lines: [
        t`1. Looking ahead: using today’s close to trade at today’s close. 2. Only survivors: testing on shares that exist today. 3. No costs, or a fill at the middle price. 4. Trading more than the market had. 5. Many tries, one report. 6. One lucky month makes the year. 7. A test period without a crisis.`,
        t`The cure: keep a last piece of data locked away. Open it once. Then trade small with real money, and compare each fill with the test.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, too smooth',
      ask: [
        t`A fund shows a ratio of $3$ on monthly returns. This month’s return has correlation $0.5$ with last month’s. What do you suspect?`,
      ],
      work: [
        t`Its assets are rarely traded and valued by hand, so each move is spread over months. That hides volatility. For such a pattern the yearly variance is larger by $\tfrac{1+0.5}{1-0.5}=3$, so the honest ratio is about $\tfrac3{\sqrt3}=1.7$. A second suspect: selling insurance. A steady premium looks like skill, until it does not.`,
      ],
    },
    {
      kind: 'care',
      title: 'One number for two kinds of pain',
      lines: [
        t`The Sharpe ratio treats good and bad surprises alike and knows nothing of tails. Selling far-out puts gives a wonderful ratio in every sample without a crash. So always ask as well: what is the skew, what is the worst month, and what does the strategy lose if the market falls $20\%$ tonight?`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Mean $0.05\%$ a day over the safe rate, volatility $1\%$ a day. Yearly Sharpe ratio?`,
      ],
      work: [t`$0.05\cdot15.87=0.79$.`],
    },
    {
      ask: [
        t`A three-year back-test shows a ratio of $1.2$. You tried $20$ versions. Is it better than luck?`,
      ],
      work: [
        t`Luck gives $\tfrac{1.87}{\sqrt3}=1.08$ for the best of $20$. The error is $0.58$. So $1.2$ is no evidence at all.`,
      ],
    },
    {
      ask: [t`Two independent strategies with ratio $1$ each, same volatility. Half and half?`],
      work: [
        t`The mean stays, volatility falls by $\sqrt2$: $1.41$. With $n$ independent ones $\sqrt n$. This is why firms want many small, different ideas.`,
      ],
    },
    {
      ask: [t`Leverage of three: what happens to the Sharpe ratio and to the drawdown?`],
      work: [
        t`The ratio stays, if borrowing costs the safe rate. The drawdown triples. A ratio says how good, not how much.`,
      ],
    },
    {
      ask: [
        t`A strategy earns ₹1 on $99$ of $100$ days and loses ₹80 on the other one. Find its yearly Sharpe ratio. What does a year without the bad day look like?`,
      ],
      work: [
        t`Mean $0.99-0.8=0.19$. Variance $0.99+64-0.036=64.95$, volatility $8.06$. $0.19\cdot\tfrac{15.87}{8.06}=0.37$. In a year without a bad day, chance $0.99^{252}=8\%$, volatility is zero and the ratio infinite.`,
      ],
    },
  ],
};

const sizing: Section = {
  id: 'bet-size',
  title: 'How much to bet',
  plain:
    'You have an edge. Bet too little and you waste it. Bet too much and you go broke, even though every single bet is in your favour. Between the two lies one best size, found by Kelly in 1956. And there is a good reason to bet only half of it.',
  sources: [{ id: 'thorp', at: 'whole paper' }],
  blocks: [
    {
      kind: 'derive',
      id: 'kelly',
      title: 'The size that grows fastest',
      steps: [
        {
          say: t`Each time you bet the share $f$ of your wealth. You win with chance $p$ and get $b$ times the stake. $q=1-p$. After $n$ bets with $k$ wins:`,
          tex: t`W_n=W_0\,(1+bf)^k(1-f)^{n-k}`,
        },
        {
          say: t`Take logs and divide by $n$. By the law of large numbers $\tfrac kn\to p$.`,
          tex: t`\frac1n\ln\frac{W_n}{W_0}\to g(f)=p\ln(1+bf)+q\ln(1-f)`,
          why: t`$g$ is the growth rate you will really live. The mean of $W_n$ is something else: a few huge winners carry it.`,
        },
        {
          say: 'Set the slope to zero.',
          tex: t`\frac{pb}{1+bf}=\frac q{1-f}`,
          ask: {
            prompt: 'Solve it.',
            options: [
              { tex: t`f^*=\dfrac{pb-q}b` },
              { tex: t`f^*=pb-q`, no: 'That is the edge. Divide it by the odds.' },
              { tex: t`f^*=p`, no: t`Only when $b$ is huge. You would bet with no edge at all.` },
            ],
          },
          why: t`Edge over odds. For an even-money bet, $b=1$, it is $p-q=2p-1$.`,
        },
      ],
    },
    { kind: 'widget', id: 'kelly' },
    {
      kind: 'example',
      title: 'Example: a coin at 55%',
      ask: [
        t`Even money, $p=0.55$. How much to bet, how fast do you grow, and what if you bet more?`,
      ],
      work: [
        t`$f^*=10\%$. $g=0.55\ln1.1+0.45\ln0.9=0.50\%$ per bet, so money doubles in about $138$ bets. At $f=20\%$: $g=-0.01\%$. All the edge is gone. At $25\%$ you lose $0.67\%$ per bet, with odds in your favour.`,
      ],
    },
    {
      kind: 'derive',
      id: 'share',
      title: 'The same for a share',
      steps: [
        {
          say: t`Hold the share $f$ of wealth in an asset with excess return $m$ and volatility $s$. By Itô the log of wealth grows at`,
          tex: t`g(f)=r+fm-\tfrac12f^2s^2`,
          why: t`The last term is the price of shaking, from topic 8.4.`,
        },
        {
          say: t`A parabola. Its top is at`,
          tex: t`f^*=\frac m{s^2},\qquad g(f^*)=r+\frac12\Big(\frac ms\Big)^2`,
          ask: {
            prompt: t`At which size is the extra growth back to zero?`,
            options: [
              { tex: t`2f^*` },
              { tex: t`f^*+1`, no: 'The parabola is symmetric. Its left zero is at 0.' },
              { tex: t`\text{Never}`, no: t`The $f^2$ wins in the end.` },
            ],
          },
          why: t`So the best growth is half the squared Sharpe ratio. Bet half of $f^*$ and you still keep $\tfrac34$ of it, with half of the volatility.`,
        },
        {
          say: t`With many assets the same sum in vectors gives`,
          tex: t`f^*=\Sigma^{-1}m`,
          why: t`The best risky mix of topic 14.2 again. Markowitz tells you the direction, Kelly the length.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'How deep will you fall?',
      lines: [
        t`If you bet $c$ times Kelly, the chance ever to fall to the share $x$ of today’s wealth is`,
        { tex: t`P=x^{\,2/c-1}\qquad(c<2)` },
        t`Full Kelly: you halve your money at some point with chance $\tfrac12$. Half Kelly: $\tfrac18$. One and a half: $79\%$. It follows from the minimum of a Brownian motion with drift, topic 8.1.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the index',
      ask: [
        t`An index earns $6\%$ over the safe rate with volatility $20\%$. What does Kelly say?`,
      ],
      work: [
        t`$f^*=\tfrac{0.06}{0.04}=1.5$: borrow half of your wealth. Extra growth $4.5\%$. Half Kelly, $75\%$ in shares: $3.4\%$. And if the true premium is $3\%$, the size $1.5$ is twice the right one, and the extra growth is zero.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, selling insurance',
      ask: [
        t`You sell far-out options. You win ₹1 with $95\%$ and lose ₹10 with $5\%$. How much of your wealth may be at risk? In truth the chance to win is $91\%$.`,
      ],
      work: [
        t`Here $b=0.1$. $f^*=\tfrac{0.095-0.05}{0.1}=45\%$ of wealth at risk. With $91\%$ it is $\tfrac{0.091-0.09}{0.1}=1\%$. If you bet $45\%$ then, $g=0.91\ln1.045+0.09\ln0.55=-1.4\%$ per bet. An error of four points turns a money machine into ruin, and you need hundreds of trades to notice.`,
      ],
    },
    {
      kind: 'care',
      title: 'Why people bet half',
      lines: [
        t`You never know the edge. Overestimate it by two and full Kelly has no growth left, while half Kelly is exactly right. The curve is kind to those who bet too little and cruel to those who bet too much. And log growth is one taste, not a law: if you cannot stand to see your money halved, bet less, and no theorem says you are wrong.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Odds $2$ to $1$, chance to win $40\%$. Kelly size?`],
      work: [t`$\tfrac{0.8-0.6}2=10\%$.`],
    },
    {
      ask: [t`Even money, $p=0.6$. Find $f^*$ and how many bets it takes to double.`],
      work: [t`$20\%$. $g=0.6\ln1.2+0.4\ln0.8=2.01\%$. $\tfrac{0.693}{0.0201}\approx34$ bets.`],
    },
    {
      ask: [t`You have the right to a coin with $p=0.5$ that pays $1.1$ to $1$. How much?`],
      work: [t`$\tfrac{0.55-0.5}{1.1}=4.5\%$. A small edge asks for a small bet.`],
    },
    {
      ask: [
        t`Two independent bets at the same moment, each even money with $p=0.55$. Is it right to bet $10\%$ on each?`,
      ],
      work: [
        t`Nearly, a touch less: about $9.9\%$ each. For small independent bets the sizes hardly disturb each other. If they were the same coin, $10\%$ in total would be right.`,
      ],
    },
    {
      ask: [
        t`Show that the mean of wealth is largest if you bet everything each time, though you will surely be ruined.`,
      ],
      work: [
        t`$\E W_n=W_0(1+(2p-1)f)^n$ grows with $f$. At $f=1$ you have $2^n$ with chance $p^n$, else nothing. For $p=0.55$ and $n=20$ that chance is $0.0006\%$. The mean is large and nobody ever gets it.`,
      ],
    },
  ],
};

const blowUps: Section = {
  id: 'blow-ups',
  title: 'How clever people lost billions',
  plain:
    'None of the great losses was caused by a hard formula. They came from leverage, from doubling up, from running out of cash, and from nobody asking why the profits were so good. Each story here is a small sum you can do yourself.',
  sources: [{ id: 'hull', at: 'ch. 37, snapshots 1.4, 2.2, 3.2, 4.1' }],
  blocks: [
    {
      kind: 'table',
      head: ['Who and when', 'Lost, in dollars', 'In one line'],
      rows: [
        ['Barings, 1995', 'About 1 billion', 'One trader, secret bets on the Nikkei'],
        ['LTCM, 1998', 'About 4 billion', 'Small gaps, huge leverage'],
        ['Metallgesellschaft, 1993', '1.3 billion', 'A hedge that ran out of cash'],
        ['Orange County, 1994', 'About 2 billion', 'A county betting on falling rates'],
        ['Amaranth, 2006', '6 billion', 'One bet on natural gas'],
        ['Société Générale, 2008', 'Over 7 billion', 'Hidden bets on share indices'],
      ],
    },
    {
      kind: 'derive',
      id: 'doubling',
      title: 'Doubling up: ruin by arithmetic',
      steps: [
        {
          say: t`Bet $1$ on a fair coin. If you lose, bet $2$, then $4$, and so on. The first win pays everything back and $1$ on top. After $k$ losses in a row you are down`,
          tex: t`1+2+\dots+2^{k-1}=2^k-1`,
        },
        {
          say: t`With money for $k$ losses, one round wins $1$ or loses $2^k-1$. What is its mean?`,
          tex: t`(1-2^{-k})\cdot1-2^{-k}(2^k-1)=0`,
          ask: {
            prompt: 'So what has doubling done?',
            options: [
              { tex: t`\text{Hidden a rare big loss}` },
              { tex: t`\text{Made a profit}`, no: 'The mean is zero, as for any fair game.' },
              {
                tex: t`\text{Lowered the risk}`,
                no: 'It moved the risk into one rare, huge event.',
              },
            ],
          },
          why: t`It is optional stopping, topic 6.5, with a limit on your money.`,
        },
        {
          say: t`Money for ten losses in a row is $1023$ units. How likely is ruin?`,
          tex: t`250\text{ bets: }11\%\qquad1000\text{ bets: }39\%\qquad2000\text{ bets: }62\%`,
          why: t`Until then the record is perfect: every round ends with a gain. That is what the bosses saw.`,
        },
      ],
    },
    { kind: 'widget', id: 'doubling' },
    {
      kind: 'text',
      lines: [
        t`Nick Leeson was meant to earn tiny differences between two exchanges. He bet on the direction instead, hid his losses in an account that nobody checked, and doubled after each loss. He could, because he also ran the office that booked his trades. The bank was more than two hundred years old.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a sure profit and 25 times leverage',
      ask: [
        t`LTCM bought bonds that were a bit cheap and sold near twins that were a bit dear. Suppose each pair pays $0.3\%$ a year when all goes well, and you hold $25$ rupees of pairs for each rupee of your own. What do you earn? Which move of the gap ends you?`,
      ],
      work: [
        t`$25\cdot0.3=7.5\%$ on top of the safe rate. A loss of $4\%$ on the pairs wipes you out. In August 1998 Russia defaulted, everybody wanted the bonds that are easy to sell, and all the gaps widened together. The pairs did converge later. The fund was no longer there.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a hedge that needs cash',
      ask: [
        t`You promise to deliver $100$ million barrels over ten years at a fixed price, and hedge by buying short futures for the same amount. Oil falls by 4 dollars. What happens?`,
      ],
      work: [
        t`On paper little: the promise gains what the futures lose. But the futures lose 400 million dollars today, in cash. The gain on the promise comes over ten years. If the bank does not lend you the bridge, you close the hedge at the bottom. That was Metallgesellschaft. Also, a fixed delivery in year nine moves less than a future for next month, so one for one was too large a hedge, topic 11.2.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the county and the rates',
      ask: [
        t`A treasurer has a fund. Suppose he borrows twice as much again, so assets are three times the money, in bonds with duration $2.7$. Rates rise by $3\%$.`,
      ],
      work: [
        t`$3\cdot2.7\cdot3\%=24\%$ lost. In the years before, falling rates had made him look like a genius with the same sum the other way round. Nobody asked how a safe fund could earn so much more than others.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, read the warning signs',
      ask: [
        t`A small desk, meant to do arbitrage, earns more than all others. It asks for ever more cash for margin. Its trader never takes holidays and is annoyed by questions. What do you do?`,
      ],
      work: [
        t`Stop thinking about bonuses and count. True arbitrage is nearly flat, so margin on one side should come back from the other. If cash only flows out, there is a one-sided bet. Ask the exchange for the positions, not the trader. Send the trader on leave for two weeks. All of this was visible at Barings.`,
      ],
    },
    {
      kind: 'result',
      title: 'What to take home',
      lines: [
        t`Set limits, and enforce them when they hurt, above all when someone broke them and won. Keep trading and booking apart. Ask as hard about large profits as about losses. Do not trust one model or one number. Ask who else holds this, and who would buy it from you on a bad day. Keep cash. And if you do not understand a deal, do not do it.`,
      ],
    },
    {
      kind: 'care',
      title: 'Easy to say afterwards',
      lines: [
        t`We only study those who failed. Others took the same risks and got rich, and they write books on leadership. That is the real lesson: judge a decision by the odds at the time and not by how it ended. Then ask yourself which of your present habits you would have to explain to a judge.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`You can pay for seven losses in a row. How much money is that, and what does one round win?`,
      ],
      work: [
        t`$127$ units, to win $1$ each round. In $250$ bets ruin comes with a chance of $63\%$.`,
      ],
    },
    {
      ask: [
        t`A trader with volatility ₹1 crore a day lost ₹10 crore over a year. He believes in a rebound and raises the size fivefold. How likely is another loss of ₹10 crore within ten days, with zero mean?`,
      ],
      hint: 'Touching a level within a time: twice the chance to end beyond it.',
      work: [
        t`Volatility for ten days: $5\sqrt{10}=15.8$. $2N(-\tfrac{10}{15.8})=2N(-0.632)=53\%$.`,
      ],
    },
    {
      ask: [
        t`Leverage $25$ and pairs that shake by $0.5\%$ a year in calm times. Which Sharpe ratio, with $0.3\%$ gain? What was forgotten?`,
      ],
      work: [
        t`$0.6$ per pair, and much more for many independent pairs. Forgotten: in a flight to safety they are not independent. The correlation goes to one just when it matters.`,
      ],
    },
    {
      ask: [t`Which kinds of risk from topic 14.1 killed Barings, LTCM and Metallgesellschaft?`],
      work: [
        t`Barings: operational, then market. LTCM: market liquidity and funding. Metallgesellschaft: funding.`,
      ],
    },
    {
      ask: [
        t`A firm sells ₹10 crore of protection a month and books the premium as profit at once. What is wrong?`,
      ],
      work: [
        t`The premium pays for losses still to come. Book it over the life of the deal, less the expected loss. Otherwise bonuses are paid today for risks that others bear tomorrow.`,
      ],
    },
  ],
};

export const JUDGING = [judging];
export const SIZING = [sizing];
export const BLOW_UPS = [blowUps];

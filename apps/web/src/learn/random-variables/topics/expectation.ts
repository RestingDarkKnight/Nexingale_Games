/** 2.2 Expectation and variance: the long-run average, the spread, and when averages mislead. */
import type { Section } from '../../course/types';

const t = String.raw;

const mean: Section = {
  id: 'expectation',
  title: 'The long-run average',
  plain:
    'Weigh each value by its chance and add. That is the expected value: what you get per try if you play for a very long time. It adds up over any set of variables, and that makes hard problems easy.',
  sources: [{ id: 'pishro-nik', at: '3.2.2, 3.2.3' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Expected value',
      lines: [
        t`For a discrete $X$,`,
        { tex: t`\E X=\sum_xx\,P(X=x)` },
        t`as long as $\sum|x|\,P(X=x)$ is finite. It is also called the mean, $\mu$. It is where the chances would balance if you laid them as weights along a ruler.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a die and a bet',
      ask: [
        t`What is the mean of a die? A bet pays $10$ on a six and costs $2$. What do you make per bet?`,
      ],
      work: [
        t`$\tfrac16(1+2+\cdots+6)=3.5$, a value that never comes up. The bet: $\tfrac{10}6-2=-0.33$ per play.`,
      ],
    },
    {
      kind: 'result',
      title: 'The mean of a function',
      lines: [
        { tex: t`\E[g(X)]=\sum_xg(x)\,P(X=x)` },
        t`You do not need the distribution of $g(X)$. Average $g$ with the chances of $X$. People use this so freely that it is nicknamed the law of the unconscious statistician.`,
      ],
    },
    { kind: 'head', title: 'Averages add' },
    {
      kind: 'derive',
      id: 'linear',
      title: 'Why the mean of a sum is the sum of the means',
      steps: [
        {
          say: t`Take the average of $X+Y$ over the joint chances.`,
          tex: t`\E[X+Y]=\sum_x\sum_y(x+y)\,P(X=x,Y=y)`,
        },
        {
          say: 'Split it into two sums.',
          tex: t`\begin{aligned}=&\sum_xx\sum_yP(X=x,Y=y)\\&+\sum_yy\sum_xP(X=x,Y=y)\end{aligned}`,
        },
        {
          say: t`Adding over all $y$ removes $Y$ from the question.`,
          tex: t`\sum_yP(X=x,Y=y)=P(X=x)`,
          ask: {
            prompt: t`What is $\sum_yP(X=x,Y=y)$?`,
            options: [
              { tex: t`P(X=x)` },
              { tex: t`1`, no: t`That is the sum over $x$ and $y$ together.` },
              {
                tex: t`P(X=x)P(Y=y)`,
                no: t`That needs independence, and $y$ has been summed away.`,
              },
            ],
          },
        },
        {
          say: 'So the means add. We never asked for independence.',
          tex: t`\E[X+Y]=\E X+\E Y`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Linearity',
      lines: [
        { tex: t`\E[aX+bY+c]=a\,\E X+b\,\E Y+c` },
        t`It is always true when the means exist, however $X$ and $Y$ are tied together. The mean of a product is another matter: $\E[XY]=\E X\,\E Y$ holds if they are independent, and not in general.`,
      ],
    },
    { kind: 'head', title: 'Count with zeros and ones' },
    {
      kind: 'text',
      lines: [
        t`For an event $A$ let $\mathbf 1_A$ be $1$ if it happens and $0$ if not. Then $\E\mathbf 1_A=P(A)$. To find the mean of a count, write it as a sum of such switches and add their chances.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: hats',
      ask: [
        t`$n$ people throw their hats in a pile and each takes one at random. How many get their own back, on average?`,
      ],
      work: [
        t`Person $i$ gets their own with chance $\tfrac1n$. Add $n$ of these: exactly $1$, whether there are $5$ people or $5$ million. The switches are not independent, and it does not matter.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: collecting all six faces',
      ask: ['How many rolls of a die do you need, on average, to see every face?'],
      work: [
        t`When $j$ faces are still missing, a roll finds a new one with chance $\tfrac j6$, which takes $\tfrac6j$ rolls on average (next topic). Add the stages:`,
        { tex: t`\tfrac66+\tfrac65+\tfrac64+\tfrac63+\tfrac62+\tfrac61=14.7` },
      ],
    },
    { kind: 'widget', id: 'long-run' },
  ],
  problems: [
    {
      ask: [
        t`A trade makes $300$ with chance $0.4$ and loses $150$ with chance $0.6$. What is it worth per trade? What win rate breaks even?`,
      ],
      work: [t`$120-90=30$. Break-even: $300p=150(1-p)$, so $p=\tfrac13$.`],
    },
    {
      ask: [
        'Ten different letters are put at random into ten addressed envelopes. How many are right on average?',
      ],
      work: [t`One. These are the hats again.`],
    },
    {
      ask: [
        t`A random row of $n$ ups and downs is written out. How many times on average does the direction change from one to the next?`,
      ],
      work: [
        t`There are $n-1$ neighbouring pairs, and each differs with chance $\tfrac12$: $\tfrac{n-1}2$.`,
      ],
    },
    {
      ask: [
        'You roll a die. You may keep the number as rupees, or roll once more and must keep the second. What is the game worth?',
      ],
      hint: 'When is the first roll better than a fresh one?',
      work: [
        t`A fresh roll is worth $3.5$. Keep $4,5,6$, else roll again:`,
        { tex: t`\tfrac16(4+5+6)+\tfrac12(3.5)=2.5+1.75=4.25` },
        'The right to choose is worth 0.75. That is an option, in the plain sense of the word.',
      ],
    },
    {
      ask: ['With three rolls allowed, what is the same game worth?'],
      work: [
        t`After the first roll you hold a game worth $4.25$, so keep only $5$ and $6$: $\tfrac{11}6+\tfrac46(4.25)=4.667$. You solve it from the end backwards, exactly as American options are solved in topic 10.6.`,
      ],
    },
    {
      ask: [t`For $X$ with values $0,1,2,\dots$ show that $\E X=\sum_{k\ge1}P(X\ge k)$.`],
      work: [
        t`$X=\sum_{k\ge1}\mathbf 1_{\{X\ge k\}}$, because exactly $X$ of the switches are on. Take means on both sides.`,
      ],
    },
  ],
};

const spread: Section = {
  id: 'variance',
  title: 'How far from the average',
  plain:
    'Two bets can have the same average and feel nothing alike. Variance measures how far results fall from the average. Its square root, the standard deviation, is in the same units as the money.',
  sources: [{ id: 'pishro-nik', at: '3.2.4' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Variance and standard deviation',
      lines: [
        {
          tex: t`\operatorname{Var}X=\E\big[(X-\mu)^2\big],\qquad\sigma=\sqrt{\operatorname{Var}X}`,
        },
        t`Squaring keeps misses on both sides from cancelling, and makes large misses count for more.`,
      ],
    },
    {
      kind: 'derive',
      id: 'short',
      title: 'The short way to compute it',
      steps: [
        { say: 'Open the square.', tex: t`\E[(X-\mu)^2]=\E[X^2-2\mu X+\mu^2]` },
        {
          say: t`Use linearity. $\mu$ is a plain number.`,
          tex: t`=\E[X^2]-2\mu\,\E X+\mu^2`,
        },
        {
          say: t`Since $\E X=\mu$, two terms combine.`,
          tex: t`\operatorname{Var}X=\E[X^2]-(\E X)^2`,
          ask: {
            prompt: t`Simplify $\E[X^2]-2\mu\cdot\mu+\mu^2$.`,
            options: [
              { tex: t`\E[X^2]-\mu^2` },
              { tex: t`\E[X^2]+\mu^2`, no: t`$-2\mu^2+\mu^2=-\mu^2$.` },
              {
                tex: t`0`,
                no: t`$\E[X^2]$ and $\mu^2$ are different things. Their gap is the whole point.`,
              },
            ],
          },
        },
      ],
    },
    {
      kind: 'result',
      title: 'Rules for variance',
      lines: [
        { tex: t`\operatorname{Var}(aX+b)=a^2\operatorname{Var}X` },
        t`Adding a constant moves everything and changes no distance. If $X$ and $Y$ are independent,`,
        { tex: t`\operatorname{Var}(X+Y)=\operatorname{Var}X+\operatorname{Var}Y` },
        t`and also $\operatorname{Var}(X-Y)=\operatorname{Var}X+\operatorname{Var}Y$. Uncertainty adds even when you subtract.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the square root rule',
      ask: [
        t`Daily returns are independent with mean $0$ and standard deviation $1\%$. What is the standard deviation over $n$ days? Over a year of $252$?`,
      ],
      work: [
        t`Variances add: $n\times(1\%)^2$. So the standard deviation is $\sqrt n\times1\%$, and over a year $\sqrt{252}\approx15.9\%$.`,
        'Risk grows with the square root of time, not with time. Every volatility quote on a trading floor rests on this line.',
      ],
    },
    {
      kind: 'example',
      title: 'Example: one big bet or many small ones',
      ask: [
        t`A bet wins $1$ per unit staked with chance $0.55$ and loses it otherwise. Compare one bet of $100$ with $100$ bets of $1$.`,
      ],
      work: [
        t`The mean is $100\times0.1=10$ both ways. One unit bet has variance $1-0.1^2=0.99$.`,
        t`One big bet: $\sigma=100\sqrt{0.99}\approx99.5$. Many small ones: $\sqrt{100\times0.99}\approx9.95$. The same average, a tenth of the risk. This is what a casino, an insurer and a market maker live on.`,
      ],
    },
    { kind: 'widget', id: 'split-bet' },
    {
      kind: 'care',
      title: 'Only if they are independent',
      lines: [
        t`If all $100$ small bets hang on the same event, you are back to one big bet: $\sigma=99.5$. What you need is not many trades but many different ones. Topic 3.3 puts a number on “different”.`,
      ],
    },
  ],
  problems: [
    {
      ask: ['Find the variance of one die.'],
      work: [
        t`$\E[X^2]=\tfrac{91}6$, so $\operatorname{Var}X=\tfrac{91}6-\tfrac{49}4=\tfrac{35}{12}\approx2.92$ and $\sigma\approx1.71$.`,
      ],
    },
    {
      ask: [t`An indicator $\mathbf 1_A$ has $P(A)=p$. Find its variance. When is it largest?`],
      work: [
        t`$\mathbf 1_A^2=\mathbf 1_A$, so $\operatorname{Var}=p-p^2=p(1-p)$. It is largest at $p=\tfrac12$, where it is $\tfrac14$.`,
      ],
    },
    {
      ask: [t`Show that $\E[(X-c)^2]$ is smallest at $c=\mu$.`],
      work: [
        t`Write $X-c=(X-\mu)+(\mu-c)$ and square. The cross term has mean zero:`,
        { tex: t`\E[(X-c)^2]=\operatorname{Var}X+(\mu-c)^2` },
        'So the mean is the best single guess, if you are punished by the square of the miss.',
      ],
    },
    {
      ask: [
        t`Daily volatility is $1.2\%$. Find the weekly (5 days) and monthly (21 days) figures. What did you assume?`,
      ],
      work: [
        t`$1.2\sqrt5=2.68\%$ and $1.2\sqrt{21}=5.50\%$. You assumed that daily returns are independent, or at least do not lean on each other, with equal variance.`,
      ],
    },
    {
      ask: [
        t`Two funds have mean return $8\%$. One has $\sigma=10\%$, the other $\sigma=20\%$. You split your money equally and they are independent. What are the mean and $\sigma$?`,
      ],
      work: [
        t`Mean $8\%$. Variance $\tfrac14(0.01)+\tfrac14(0.04)=0.0125$, so $\sigma=11.2\%$. Putting $80\%$ in the first would give $\sqrt{0.0064+0.0016}=8.9\%$, below either fund alone.`,
      ],
    },
  ],
};

const fair: Section = {
  id: 'fair-price',
  title: 'When the average misleads',
  plain:
    'The average is what you get in the long run. But you may not live to see the long run, and the average may come from one outcome in a million. Here is a game with an endless average that nobody would pay much to play.',
  sources: [{ id: 'pishro-nik', at: '3.2.2' }],
  blocks: [
    { kind: 'head', title: 'The St Petersburg game' },
    {
      kind: 'text',
      lines: [
        t`A coin is tossed until the first head. If it comes on toss $k$ you are paid $2^k$ rupees. What would you pay to play?`,
      ],
    },
    {
      kind: 'derive',
      id: 'petersburg',
      title: 'An endless average',
      steps: [
        {
          say: t`Toss $k$ is the first head with chance $2^{-k}$.`,
          tex: t`\E[\text{pay}]=\sum_{k\ge1}2^k\cdot\frac1{2^k}`,
        },
        {
          say: 'Every term is worth one rupee, for ever.',
          tex: t`=1+1+1+\cdots=\infty`,
          ask: {
            prompt: 'What does each term add?',
            options: [
              { tex: '1' },
              { tex: t`\tfrac12`, no: t`$2^k\times2^{-k}$ is $1$ for every $k$.` },
              {
                tex: t`2^{-k}`,
                no: 'That is only the chance. It is paid a prize that grows just as fast.',
              },
            ],
          },
        },
        {
          say: t`Now suppose the bank can pay at most $2^{20}$, about a million. All later wins pay that.`,
          tex: t`\sum_{k=1}^{20}1+2^{20}\sum_{k>20}2^{-k}=20+1=21`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        'A bank with a million rupees makes the game worth 21. A bank with a billion makes it worth about 31. The endless average was hidden in payments nobody could ever make.',
      ],
    },
    { kind: 'head', title: 'Averages over people and over time' },
    {
      kind: 'example',
      title: 'Example: up 50%, down 40%',
      ask: [
        t`Each round your wealth goes up by $50\%$ or down by $40\%$ with equal chance. What happens on average? What happens to you?`,
      ],
      work: [
        t`The mean factor is $\tfrac12(1.5+0.6)=1.05$, so average wealth grows $5\%$ a round.`,
        t`But a typical player sees as many ups as downs, and $1.5\times0.6=0.9$ for every two rounds. After $100$ rounds they have $0.9^{50}\approx0.5\%$ of what they began with. The average is held up by a few who are fantastically rich.`,
      ],
    },
    { kind: 'widget', id: 'two-averages' },
    {
      kind: 'result',
      title: 'Jensen’s inequality',
      lines: [
        t`If $g$ bends upwards (is convex) then $\E[g(X)]\ge g(\E X)$. If it bends downwards the sign turns round.`,
        t`$\ln$ bends downwards, so $\E[\ln W]\le\ln\E W$. Growth rates are averages of logs, and so they fall short of the log of the average. For an option the bend works in your favour: $\E[\max(S-K,0)]\ge\max(\E S-K,0)$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'jensen',
      title: 'Prove it with one straight line',
      steps: [
        {
          say: t`A convex curve lies above each of its tangents. Take the tangent at $\mu=\E X$, with slope $m$.`,
          tex: t`g(x)\ge g(\mu)+m(x-\mu)\quad\text{for all }x`,
        },
        {
          say: t`Put the random $X$ in place of $x$ and take means. The last term vanishes.`,
          tex: t`\E[g(X)]\ge g(\mu)+m\,(\E X-\mu)=g(\mu)`,
          ask: {
            prompt: t`Why is the last term zero?`,
            options: [
              { tex: t`\E X-\mu=0` },
              { tex: t`m=0`, no: 'The slope can be anything. The proof works for every slope.' },
              { tex: t`X=\mu`, no: t`$X$ is random. Only its mean equals $\mu$.` },
            ],
          },
        },
      ],
    },
    {
      kind: 'care',
      title: 'What the price should be',
      lines: [
        'An average is a fair price if you can play very often, with small stakes, on independent rounds. If the bet is large for you, or cannot be repeated, you may refuse a good average and be right. How large a stake is wise is the question of topic 14.12.',
      ],
    },
  ],
  problems: [
    {
      ask: [t`The bank in the St Petersburg game can pay at most $1024$. What is the game worth?`],
      work: [t`$1024=2^{10}$. Ten terms of $1$, plus $2^{10}\cdot2^{-10}=1$: worth $11$.`],
    },
    {
      ask: [
        t`A player judges money by its logarithm, starting from almost nothing. What sure amount is the endless game worth to them?`,
      ],
      hint: t`$\sum_kk2^{-k}=2$.`,
      work: [
        t`$\E[\ln2^k]=\ln2\sum k2^{-k}=2\ln2=\ln4$. So $4$ rupees. Daniel Bernoulli gave this answer in 1738.`,
      ],
    },
    {
      ask: [
        t`You bet a fraction $f$ of your wealth each round on the up $50\%$, down $40\%$ game. For small $f$, does a typical player grow?`,
      ],
      work: [
        t`Two rounds multiply wealth by $(1+0.5f)(1-0.4f)=1+0.1f-0.2f^2$. This is above $1$ for $0<f<\tfrac12$ and best at $f=\tfrac14$. The game was good. Betting everything was the mistake.`,
      ],
    },
    {
      ask: [t`Use Jensen to show that $\operatorname{Var}X\ge0$.`],
      work: [t`$g(x)=x^2$ is convex, so $\E[X^2]\ge(\E X)^2$.`],
    },
    {
      ask: [
        t`A share is worth $100$ today and either $80$ or $125$ next year with equal chance. One trader says the average is $102.5$, another looks at $100/S$ and says dollars per share look good too: $\E[100/S]=1.025$. Can both sides of a trade have a positive average return?`,
      ],
      work: [
        t`Yes. $\tfrac12(1.25+0.8)=1.025$, and $1/S$ gives the same two factors in the other order. $1/x$ is convex, so $\E[1/S]>1/\E S$. In currency markets this is Siegel’s paradox: each side measures gains in its own money.`,
      ],
    },
  ],
};

export const EXPECTATION: readonly Section[] = [mean, spread, fair];

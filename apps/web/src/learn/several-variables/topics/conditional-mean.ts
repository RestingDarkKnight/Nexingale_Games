/** 3.2 Conditional expectation: an average that waits for the news, and why it is the best guess. */
import type { Section } from '../../course/types';

const t = String.raw;

const tower: Section = {
  id: 'conditional-mean',
  title: 'An average that waits for the news',
  plain:
    'Your forecast of tomorrow depends on what you learn today. Before today comes, the forecast itself is a random number. Average all the forecasts you might make, and you are back at the forecast you have now.',
  sources: [
    { id: 'pishro-nik', at: '5.1.5' },
    { id: 'shreve-1', at: '2.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Conditional expectation',
      lines: [
        t`$\E[X\mid Y=y]=\sum_xx\,p_{X\mid Y}(x\mid y)$, or $\int xf_{X\mid Y}(x\mid y)\,dx$. It is a number for each $y$, so it is a function $g(y)$.`,
        t`$\E[X\mid Y]=g(Y)$ is that function with the random $Y$ put in. It is a random variable: the forecast you will make once you see $Y$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: one die, one clue',
      ask: [
        t`Roll a die, $X$. You are told only whether it is even. What is $\E[X\mid\text{clue}]$, and what is its average?`,
      ],
      work: [
        t`Odd: $\tfrac{1+3+5}3=3$. Even: $\tfrac{2+4+6}3=4$. So the forecast is $3$ or $4$ with equal chance, and it averages $3.5=\E X$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'tower',
      title: 'The tower rule',
      steps: [
        {
          say: t`Average the forecasts, weighing each $y$ by its chance.`,
          tex: t`\E\big[\E[X\mid Y]\big]=\sum_y\E[X\mid Y=y]\,P(Y=y)`,
        },
        {
          say: 'Write the inner mean out.',
          tex: t`=\sum_y\sum_xx\,\frac{P(X=x,Y=y)}{P(Y=y)}\,P(Y=y)`,
        },
        {
          say: t`$P(Y=y)$ cancels, and adding over $y$ removes $Y$.`,
          tex: t`=\sum_xx\,P(X=x)=\E X`,
          ask: {
            prompt: t`After cancelling you have $\sum_xx\sum_yP(X=x,Y=y)$. What is it?`,
            options: [
              { tex: t`\sum_xx\,P(X=x)=\E X` },
              {
                tex: t`\E[X\mid Y]`,
                no: t`$y$ has been summed away, so the result is a plain number.`,
              },
              { tex: t`\E X\,\E Y`, no: t`Nothing is multiplied by $y$.` },
            ],
          },
        },
      ],
    },
    {
      kind: 'result',
      title: 'Rules for conditional expectation',
      lines: [
        t`Tower: $\E\big[\E[X\mid Y]\big]=\E X$.`,
        t`Take out what is known: $\E[h(Y)X\mid Y]=h(Y)\,\E[X\mid Y]$.`,
        t`Independence: if $X$ and $Y$ are independent, $\E[X\mid Y]=\E X$. The news is no help.`,
        t`It is linear in $X$, like any mean.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a random number of trades',
      ask: [
        t`A client sends $N$ orders in a day, with mean $\E N=20$. Each brings a fee with mean $\mu=50$, independent of $N$. What is the average total fee?`,
      ],
      work: [
        t`Given $N=n$ the total averages $n\mu$, so $\E[S\mid N]=\mu N$. Take means: $\E S=\mu\,\E N=1000$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a tree of prices',
      ask: [
        t`A share at $100$ goes up to $120$ or down to $90$ with equal chance. From $120$ it goes to $144$ or $108$, from $90$ to $108$ or $81$, again with equal chance. Find $\E S_2$ from the end backwards.`,
      ],
      work: [
        t`After day one the forecasts are $\E[S_2\mid120]=126$ and $\E[S_2\mid90]=94.5$. Average: $110.25=100\times1.05^2$.`,
        'Working back through a tree, one forecast at a time, is exactly how options are priced in topic 10.2.',
      ],
    },
    { kind: 'widget', id: 'forecast' },
  ],
  problems: [
    {
      ask: [
        'A stick of length 1 is broken at an even point. You keep the left piece and break it again at an even point. How long is the left piece now, on average?',
      ],
      work: [t`Given the first break $X$ the mean is $\tfrac X2$. Then $\E[X/2]=\tfrac14$.`],
    },
    {
      ask: [
        t`You toss a coin with an unknown chance of heads $P$, even on $[0,1]$. What is the average number of heads in $10$ tosses?`,
      ],
      work: [t`$\E[X\mid P]=10P$, so $5$.`],
    },
    {
      ask: [
        'A miner is lost before three doors. One leads out in 3 hours, one back to the start in 5, one back to the start in 7. They choose at random each time and remember nothing. How long until they are out, on average?',
      ],
      work: [
        t`$m=\tfrac13(3)+\tfrac13(5+m)+\tfrac13(7+m)$, so $m=5+\tfrac23m$ and $m=15$ hours. This is the tower rule applied to the first door.`,
      ],
    },
    {
      ask: [
        t`$S_n$ is the sum of $n$ independent variables with mean zero. Find $\E[S_{n+1}\mid S_n]$.`,
      ],
      work: [
        t`$S_{n+1}=S_n+X_{n+1}$. The first is known and the second is independent with mean zero: $S_n$. The best forecast of tomorrow is today. A process with this property is a martingale, the subject of topic 6.5.`,
      ],
    },
    {
      ask: [t`Three dice are rolled. Given that the total is $S$, what is the mean of the first?`],
      work: [
        t`By symmetry each has the same conditional mean, and the three add to $S$. So $\tfrac S3$.`,
      ],
    },
  ],
};

const best: Section = {
  id: 'best-guess',
  title: 'The best guess',
  plain:
    'If you are punished by the square of your miss, the conditional mean is the best forecast there is. What remains is noise that no use of the same information can remove. The total risk splits exactly into the part you can explain and the part you cannot.',
  sources: [{ id: 'pishro-nik', at: '5.1.5, 9.1.5' }],
  blocks: [
    {
      kind: 'derive',
      id: 'projection',
      title: 'Nothing beats the conditional mean',
      steps: [
        {
          say: t`Let $m(Y)=\E[X\mid Y]$ and let $h(Y)$ be any other forecast. Add and take away $m$.`,
          tex: t`X-h=(X-m)+(m-h)`,
        },
        {
          say: 'Square and take means. Look at the cross term first.',
          tex: t`\E\big[(X-m)(m-h)\big]=0`,
          ask: {
            prompt: t`Condition on $Y$. Then $m-h$ is known. What is $\E[X-m\mid Y]$?`,
            options: [
              { tex: t`\E[X\mid Y]-m(Y)=0` },
              { tex: t`X-m(Y)`, no: t`$X$ is not known yet when you only see $Y$.` },
              { tex: t`\E X-m(Y)`, no: t`Given $Y$ you must use $\E[X\mid Y]$, not $\E X$.` },
            ],
          },
          why: t`$\E[(X-m)(m-h)\mid Y]=(m-h)\,\E[X-m\mid Y]=0$ by taking out what is known. The tower rule then gives zero overall.`,
        },
        {
          say: 'What is left is a sum of two squares.',
          tex: t`\E[(X-h)^2]=\E[(X-m)^2]+\E[(m-h)^2]`,
        },
        {
          say: t`The first part does not depend on $h$. The second is smallest, zero, at $h=m$.`,
          tex: t`h(Y)=\E[X\mid Y]`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`The proof is Pythagoras. Think of $X$ as a point and of all functions of $Y$ as a flat plane. $\E[X\mid Y]$ is the foot of the perpendicular, and the miss $X-m$ stands at a right angle to everything you could make out of $Y$. Part 7 takes this picture as the definition.`,
      ],
    },
    {
      kind: 'result',
      title: 'The law of total variance',
      lines: [
        {
          tex: t`\operatorname{Var}X=\E\big[\operatorname{Var}(X\mid Y)\big]+\operatorname{Var}\big(\E[X\mid Y]\big)`,
        },
        t`Put $h=\E X$ in the last derivation and you have it. The first part is noise that remains after the news. The second is what the news explains.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: two kinds of day',
      ask: [
        t`On $90\%$ of days the return has mean $0.1\%$ and $\sigma=1\%$. On the rest the mean is $-1\%$ and $\sigma=3\%$. Find the overall $\sigma$.`,
      ],
      work: [
        t`Noise: $0.9(1)+0.1(9)=1.8$. Moving mean: the means are $0.1$ and $-1$, average $-0.01$, variance $0.9(0.11)^2+0.1(0.99)^2=0.109$.`,
        t`Total $1.909$, so $\sigma=1.38\%$. More than the $1\%$ of nine days out of ten.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the total fee again',
      ask: [
        t`$S$ is the sum of $N$ independent fees with mean $\mu$ and variance $s^2$, independent of $N$. Find $\operatorname{Var}S$.`,
      ],
      work: [
        t`Given $N$ the mean is $\mu N$ and the variance $s^2N$. So`,
        { tex: t`\operatorname{Var}S=s^2\,\E N+\mu^2\operatorname{Var}N` },
        t`For a Poisson $N$ with mean $\lambda$ this is $\lambda(s^2+\mu^2)$. Insurers use it to add up claims, and it returns in topic 14.10.`,
      ],
    },
    { kind: 'widget', id: 'explained' },
    {
      kind: 'care',
      title: 'Best for squares only',
      lines: [
        t`If you are punished by the size of the miss, not its square, the best guess is the conditional median. If missing low costs more than missing high, it is some other quantile. Say what a miss costs before you say which forecast is best.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$X=Y+\varepsilon$ with $Y$ and $\varepsilon$ independent, $\E\varepsilon=0$. What is the best forecast of $X$ from $Y$, and what share of the variance does it explain?`,
      ],
      work: [
        t`$\E[X\mid Y]=Y$. Share: $\dfrac{\operatorname{Var}Y}{\operatorname{Var}Y+\operatorname{Var}\varepsilon}$. In a regression this is called $R^2$.`,
      ],
    },
    {
      ask: [
        t`A daily signal explains $1\%$ of the variance of returns with $\sigma=2\%$. What is the standard deviation of the forecast?`,
      ],
      work: [
        t`$\sqrt{0.01}\times2\%=0.2\%$. The best forecast says “up $0.2\%$” on a typical day while the noise is ten times larger. That is a good signal, and it is how small good signals look.`,
      ],
    },
    {
      ask: [
        t`$P$ is even on $[0,1]$ and $X$ is the number of heads in $n$ tosses with chance $P$. Find $\operatorname{Var}X$ and compare with a fair coin.`,
      ],
      work: [
        t`$\E[nP(1-P)]=\tfrac n6$ and $\operatorname{Var}(nP)=\tfrac{n^2}{12}$. For $n=100$: $16.7+833=850$, against $25$ for a fair coin. Not knowing $P$ is by far the larger risk.`,
      ],
    },
    {
      ask: [
        t`Show that $\operatorname{Var}(\E[X\mid Y])\le\operatorname{Var}X$. What does it say about forecasts?`,
      ],
      work: [
        t`The other part, $\E[\operatorname{Var}(X\mid Y)]$, is not negative. A good forecast always moves less than the thing it forecasts. If yours moves as much, it is wrong.`,
      ],
    },
    {
      ask: [
        t`A client sends Poisson($50$) orders a day, each with a profit of mean $20$ and $\sigma=100$. Find the mean and standard deviation of a day’s profit.`,
      ],
      work: [t`Mean $1000$. Variance $50(100^2+20^2)=520{,}000$, so $\sigma=721$.`],
    },
  ],
};

export const CONDITIONAL_MEAN: readonly Section[] = [tower, best];

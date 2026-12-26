/** 5.3 Confidence intervals: a range with an honest promise. */
import type { Section } from '../../course/types';

const t = String.raw;

const intervals: Section = {
  id: 'confidence',
  title: 'A range with a promise',
  plain:
    'One number without its error is not a result. A confidence interval is a rule that catches the truth in, say, 95 of 100 cases. For most backtests the range is so wide that it includes zero.',
  sources: [{ id: 'pishro-nik', at: '8.3' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Confidence interval',
      lines: [
        t`Two functions of the data, $\hat\theta_l\le\hat\theta_h$, with $P(\hat\theta_l\le\theta\le\hat\theta_h)\ge1-\alpha$ for every $\theta$. $1-\alpha$ is the confidence level.`,
      ],
    },
    {
      kind: 'derive',
      id: 'pivot',
      title: 'Turn a statement inside out',
      steps: [
        {
          say: t`For a large sample $\bar X$ is close to normal. So the scaled miss lies within $\pm1.96$ with chance $95\%$.`,
          tex: t`P\left(-1.96\le\frac{\bar X-\mu}{\sigma/\sqrt n}\le1.96\right)=0.95`,
        },
        {
          say: t`Solve both inequalities for $\mu$.`,
          tex: t`P\left(\bar X-1.96\frac\sigma{\sqrt n}\le\mu\le\bar X+1.96\frac\sigma{\sqrt n}\right)=0.95`,
          ask: {
            prompt: t`In this statement, what is random?`,
            options: [
              { tex: t`\text{the two ends}` },
              { tex: t`\mu`, no: t`$\mu$ is a fixed number that you do not know.` },
              { tex: t`\text{nothing}`, no: t`$\bar X$ changes with each sample.` },
            ],
          },
        },
        {
          say: t`$\sigma$ is not known. Use $S$. For large $n$ that is allowed (Slutsky). For normal data and small $n$, use Student’s $t$ with $n-1$ degrees of freedom in place of $1.96$.`,
          tex: t`\bar X\pm t_{n-1}\,\frac S{\sqrt n}`,
          why: t`$t_{24}=2.06$, $t_9=2.26$, $t_4=2.78$. The extra width pays for not knowing $\sigma$.`,
        },
      ],
    },
    {
      kind: 'care',
      title: 'What the 95% means',
      lines: [
        t`The promise is about the rule and not about this one interval. Once you have computed “$2$ to $6$”, the truth is in it or it is not. If you use the rule all your life, about one interval in twenty will be wrong, and nothing will tell you which.`,
      ],
    },
    { kind: 'widget', id: 'coverage' },
    {
      kind: 'example',
      title: 'Example: three years of a strategy',
      ask: [
        t`A backtest over $756$ days has a mean of $0.05\%$ a day and $\sigma=1\%$. Give a $95\%$ interval for the yearly return and for the Sharpe ratio.`,
      ],
      work: [
        t`Error of the daily mean: $\tfrac1{\sqrt{756}}=0.0364\%$. Interval: $0.05\pm0.071$, from $-0.021\%$ to $0.121\%$. Times $252$: from $-5\%$ to $31\%$ a year, around $12.6\%$.`,
        t`Sharpe ratio $\tfrac{0.05}1\sqrt{252}=0.79$, with error about $\tfrac1{\sqrt3}=0.58$: from $-0.34$ to $1.93$. Three good years, and zero is still in the range.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a win rate',
      ask: [t`$58$ wins in $100$ trades. What can you say about the true rate?`],
      work: [
        t`Error $\sqrt{\tfrac{0.58\times0.42}{100}}=0.049$. Interval $48\%$ to $68\%$. For $\pm1$ point you would need about $9400$ trades.`,
      ],
    },
    {
      kind: 'result',
      title: 'An interval for a variance',
      lines: [
        t`For normal data $(n-1)S^2/\sigma^2$ is chi-square with $n-1$ degrees of freedom, so`,
        { tex: t`\frac{(n-1)S^2}{\chi^2_{0.975}}\le\sigma^2\le\frac{(n-1)S^2}{\chi^2_{0.025}}` },
        t`With $n=21$ the two values are $34.2$ and $9.6$. A measured $20\%$ means between $15\%$ and $29\%$. The range is lopsided, and with fat tails it should be wider still.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`When no formula fits, use the bootstrap. Draw $n$ values from your own data, with repeats, and compute the estimate. Do it a thousand times. The middle $95\%$ of the results is an interval. For data in time, draw whole blocks of days, so that the links between neighbours stay.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Nine normal measurements have mean $50$ and $S=6$. Give the $95\%$ interval. ($t_8=2.31$)`,
      ],
      work: [t`$50\pm2.31\times2=[45.4,54.6]$.`],
    },
    {
      ask: [
        t`Two people measure the same thing independently and each gives a $95\%$ interval. What is the chance that both contain the truth?`,
      ],
      work: [t`$0.95^2=90\%$.`],
    },
    {
      ask: [
        t`How many years of data do you need before a true Sharpe ratio of $1$ gives an interval that, on average, just excludes zero?`,
      ],
      work: [t`$1.96/\sqrt T=1$, so about $4$ years, and even then only in half of all cases.`],
    },
    {
      ask: [
        t`In $300$ days there was no loss beyond a certain limit. Give an upper $95\%$ bound for the daily chance of one.`,
      ],
      work: [
        t`Find $p$ with $(1-p)^{300}=0.05$: $p\approx\tfrac3{300}=1\%$. This is the rule of three. “Never happened” in a year still allows two or three a year.`,
      ],
    },
    {
      ask: [
        t`Your daily returns have correlation $0.2$ from one day to the next. Is the usual interval for the mean too wide or too narrow?`,
      ],
      work: [
        t`Too narrow. For a series whose correlation fades like $0.2^k$ the variance of the mean is larger by $\tfrac{1+0.2}{1-0.2}=1.5$, so the interval should be $22\%$ wider.`,
      ],
    },
  ],
};

export const INTERVALS: readonly Section[] = [intervals];

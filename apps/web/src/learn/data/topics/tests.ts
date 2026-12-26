/** 5.4 Hypothesis tests: evidence, errors, and the danger of trying many ideas. */
import type { Section } from '../../course/types';
import { bestOf, power } from '../maths';

const t = String.raw;
const f = (x: number, d = 2) => x.toFixed(d);

const tests: Section = {
  id: 'testing',
  title: 'Could it be luck?',
  plain:
    'Assume that nothing is going on. How surprising are the data then? If very surprising, stop assuming it. A test is only that, made exact. It can go wrong in two ways, and you must choose how often you accept each.',
  sources: [{ id: 'pishro-nik', at: '8.4' }],
  blocks: [
    {
      kind: 'definition',
      term: 'The words of testing',
      lines: [
        t`$H_0$ is the claim that nothing is going on, and $H_1$ the alternative. You reject $H_0$ if a statistic falls in a region chosen beforehand.`,
        t`Type I error: rejecting a true $H_0$. Its chance is the level $\alpha$. Type II error: missing a real effect. Its chance is $\beta$, and $1-\beta$ is the power.`,
        t`The P-value is the chance, if $H_0$ holds, of data at least as extreme as yours.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: does this strategy make money?',
      ask: [
        t`$400$ trades have a mean of ₹3 and a deviation of ₹50. Test $H_0:\mu\le0$ at the $5\%$ level.`,
      ],
      work: [
        t`$z=\tfrac{3}{50/20}=1.2$. The P-value is $1-N(1.2)=11.5\%$. Not below $5\%$: do not reject. That is not proof that the strategy is worthless. You did not see enough.`,
      ],
    },
    {
      kind: 'derive',
      id: 'power',
      title: 'How much data do you need?',
      steps: [
        {
          say: t`The true edge is $e$ per trade with deviation $s$. After $n$ trades the test statistic $z$ is normal with variance one. Its mean is`,
          tex: t`\delta=\frac es\sqrt n`,
        },
        {
          say: t`At the $5\%$ level (one side) you reject when $z>1.645$.`,
          tex: t`\text{power}=P(z>1.645)=N(\delta-1.645)`,
          ask: {
            prompt: t`$z\sim N(\delta,1)$. What is $P(z>1.645)$?`,
            options: [
              { tex: t`N(\delta-1.645)` },
              { tex: t`N(1.645-\delta)`, no: 'That is the chance of missing it.' },
              { tex: t`N(1.645)`, no: t`That ignores the effect.` },
            ],
          },
        },
        {
          say: t`To find a real edge four times out of five you need $\delta=1.645+0.84$.`,
          tex: t`n=\left(\frac{2.49\,s}e\right)^2`,
        },
      ],
    },
    { kind: 'widget', id: 'two-errors' },
    {
      kind: 'example',
      title: 'Example: a year of a good strategy',
      ask: [
        t`A strategy has a true Sharpe ratio of $1$. You test it on one year. What is the power? How many years give $80\%$?`,
      ],
      work: [
        t`$\delta=1$: power $N(-0.645)=${f(100 * power(1), 0)}\%$. In three years out of four the test says “not proven” about a strategy that most funds would love. For $80\%$: $T=2.49^2=6.2$ years.`,
      ],
    },
    {
      kind: 'result',
      title: 'The best test',
      lines: [
        t`Neyman and Pearson: to choose between two fully specified models at a given $\alpha$, no test has more power than one that rejects when the likelihood ratio $\tfrac{L(\theta_1)}{L(\theta_0)}$ is large.`,
        t`For models with free parameters, compare the peaks. If the smaller model is right, then $2(\ell_{\text{big}}-\ell_{\text{small}})$ is close to chi-square, with as many degrees of freedom as there are extra parameters. The $5\%$ limits are $3.84$ for one and $5.99$ for two.`,
      ],
    },
    {
      kind: 'care',
      title: 'What a P-value is not',
      lines: [
        t`It is not the chance that $H_0$ is true. Suppose one idea in ten works, your tests have power $50\%$ and level $5\%$. Of $1000$ ideas, $50$ good ones pass and $45$ bad ones do too. Almost half of your discoveries are false, with every P-value below $5\%$. This is Bayes’ rule from topic 1.5.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A coin shows $60$ heads in $100$ tosses. Find the two-sided P-value for a fair coin.`,
      ],
      work: [t`From $59.5$: $z=1.9$, and $2(1-N(1.9))=5.7\%$. Just not significant at $5\%$.`],
    },
    {
      ask: [
        t`Two strategies ran on the same $250$ days. How do you test whether A is better than B?`,
      ],
      work: [
        t`Test the daily differences $D_i=A_i-B_i$ against zero: $z=\tfrac{\bar D}{S_D/\sqrt{250}}$. If the two move together, $S_D$ is small and the test is much sharper than one that treats them as separate.`,
      ],
    },
    {
      ask: [t`A model with $2$ more parameters raises $\ell$ by $2.5$. Significant at $5\%$?`],
      work: [t`$2\times2.5=5<5.99$. No.`],
    },
    {
      ask: [
        t`With a million data points an effect of $0.01$ standard deviations has a P-value of nearly zero. Should you trade it?`,
      ],
      work: [
        t`$z=0.01\times1000=10$: it is real. Whether it is larger than the cost is another question, which no P-value answers. Significant is not the same as useful.`,
      ],
    },
    {
      ask: [
        t`A normal has kurtosis $3$ and skewness $0$. For normal data the sample skewness has error $\sqrt{6/n}$ and the kurtosis $\sqrt{24/n}$. You find $-0.3$ and $5$ on $1000$ days. Test normality.`,
      ],
      work: [
        t`$z=\tfrac{-0.3}{0.0775}=-3.9$ and $\tfrac2{0.155}=12.9$. Both far out. The sum of their squares, $181$, is the Jarque–Bera statistic, against a limit of $5.99$.`,
      ],
    },
  ],
};

const many: Section = {
  id: 'many-tests',
  title: 'The best of a hundred useless ideas',
  plain:
    'Try one idea and a good result means something. Try a hundred, show the best one, and it means nothing at all. This is the most expensive mistake in quantitative trading, and it is easy to make without noticing.',
  sources: [
    { id: 'pishro-nik', at: '8.4' },
    { id: 'aldridge', at: 'ch. 15' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'best-of-n',
      title: 'How good does the best useless idea look?',
      steps: [
        {
          say: t`Test $N$ worthless strategies, independent, for $T$ years. Each measured Sharpe ratio is about normal with mean $0$ and error $\tfrac1{\sqrt T}$. Let $M$ be the best of $N$ standard normals.`,
          tex: t`P(M\le x)=N(x)^N`,
          ask: {
            prompt: t`What is the chance that all $N$ lie below $x$?`,
            options: [
              { tex: t`N(x)^N` },
              { tex: t`1-N(x)^N`, no: t`That is the chance that at least one lies above.` },
              { tex: t`N\cdot N(x)`, no: 'For independent events multiply. This can exceed one.' },
            ],
          },
        },
        {
          say: 'The typical size of the best is where one of them is expected to lie above.',
          tex: t`1-N(x)=\frac1N\;\Rightarrow\;x\approx\sqrt{2\ln N}`,
          why: t`From $1-N(x)\approx e^{-x^2/2}$, roughly. It is a little too high for real $N$: the exact averages are in the table.`,
        },
        {
          say: 'So you should expect to find a Sharpe ratio of about',
          tex: t`\frac{\E M}{\sqrt T}`,
        },
      ],
    },
    {
      kind: 'table',
      head: ['Ideas tried', 'Best z, on average', 'Best Sharpe, 1 year', 'Best Sharpe, 5 years'],
      rows: [1, 10, 100, 1000].map((n) => [
        String(n),
        f(Math.abs(bestOf(n))),
        f(Math.abs(bestOf(n)), 1),
        f(Math.abs(bestOf(n)) / Math.sqrt(5), 1),
      ]),
    },
    {
      kind: 'text',
      lines: [
        t`A hundred ideas and one year of data give a strategy with a Sharpe ratio of $2.5$, by luck alone. And “ideas” includes each setting of a parameter, each filter, each universe of shares, and each thing that your colleagues tried before you.`,
      ],
    },
    { kind: 'widget', id: 'many-ideas' },
    {
      kind: 'result',
      title: 'Three repairs',
      lines: [
        t`Bonferroni: with $N$ tests use level $\alpha/N$ for each. Then the chance of any false alarm is at most $\alpha$. For $100$ tests that asks for $z>3.3$.`,
        t`False discovery rate (Benjamini and Hochberg): sort the P-values $p_{(1)}\le\dots\le p_{(N)}$ and accept up to the largest $i$ with $p_{(i)}\le\tfrac iN\alpha$. For independent tests, at most a share $\alpha$ of the accepted ones is false on average.`,
        'Fresh data: keep some data that nobody has touched, and use them once. After you have looked, they are no longer fresh.',
      ],
    },
    {
      kind: 'example',
      title: 'Example: a signal that survives',
      ask: [
        t`Of $20$ signals the five smallest P-values are $0.0005,0.004,0.006,0.02,0.04$. Which pass at $5\%$ with each rule?`,
      ],
      work: [
        t`No correction: all five. Bonferroni, limit $0.0025$: one. Benjamini–Hochberg limits: $0.0025,0.005,0.0075,0.01,0.0125$. The largest $i$ that passes is $3$, so three.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`You try $20$ worthless ideas at the $5\%$ level. How likely is at least one success?`,
      ],
      work: [t`$1-0.95^{20}=64\%$.`],
    },
    {
      ask: [
        t`A paper reports $t=2.1$. The author mentions that $50$ variants were tested. What would you say?`,
      ],
      work: [
        t`The best of $50$ worthless variants has $z$ about $2.25$ on average (if independent). So $2.1$ is less than luck would give.`,
      ],
    },
    {
      ask: [
        t`You try $100$ settings of one moving-average rule. Are these $100$ independent tests?`,
      ],
      work: [
        'No. Neighbours give nearly the same trades, so the effective number is smaller. To find it, look at the correlations, or simulate the whole search on data with no signal and see how good the best looks.',
      ],
    },
    {
      ask: [
        t`A thousand people each send you free market predictions for ten days. One of them was right every day. How impressed are you?`,
      ],
      work: [
        t`With coin tosses, $1000\times2^{-10}\approx1$ person gets all ten right. You expected one. The old swindle sends different predictions to different people and then writes again only to those who saw the right ones.`,
      ],
    },
    {
      ask: [
        t`Your strategy has a Sharpe ratio of $1.5$ on the $5$ years you used to choose it from $100$ ideas, and $0.3$ on two fresh years. What do you believe?`,
      ],
      work: [
        t`Luck alone gives $\tfrac{2.51}{\sqrt5}=1.1$ for the best of $100$. So the first number is only slightly better than nothing. The fresh one, $0.3\pm0.7$, is honest, and says very little yet. Believe something small.`,
      ],
    },
  ],
};

export const TESTS: readonly Section[] = [tests, many];

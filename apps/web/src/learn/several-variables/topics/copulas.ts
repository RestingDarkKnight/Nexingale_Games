/** 3.6 Copulas: how variables are tied together, apart from how each behaves, and the lesson of 2008. */
import type { Section } from '../../course/types';
import { bothDefault, givenFactor, poolAbove, sliceLoss } from '../maths';

const t = String.raw;
const f = (x: number, d = 2) => x.toFixed(d);

const copula: Section = {
  id: 'copula',
  title: 'The glue between variables',
  plain:
    'Any joint distribution comes in two parts: how each variable behaves alone, and the glue that ties them together. The glue is called a copula. Take the glue from one pair and use it on another, and you can build any joint behaviour you like.',
  sources: [
    { id: 'ruppert', at: 'ch. 8' },
    { id: 'hull', at: '24.8' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`In topic 2.4 we saw that $F_X(X)$ is always even on $[0,1]$. It turns a value into its rank: $0.9$ means “higher than $90\%$ of the days”. Do this to both variables of a pair. Each is now even, so everything about the single variables has been removed. Only the link is left.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Copula',
      lines: [
        t`A copula is the joint CDF of two (or more) variables that are each even on $[0,1]$:`,
        { tex: t`C(u,v)=P(U\le u,\,V\le v)` },
      ],
    },
    {
      kind: 'derive',
      id: 'sklar',
      title: 'Sklar’s theorem, for continuous variables',
      steps: [
        {
          say: t`Start with any joint CDF, and use $U=F_X(X)$, $V=F_Y(Y)$.`,
          tex: t`F(x,y)=P(X\le x,\,Y\le y)`,
        },
        {
          say: t`$F_X$ is increasing, so $X\le x$ is the same event as $U\le F_X(x)$.`,
          tex: t`=P\big(U\le F_X(x),\,V\le F_Y(y)\big)`,
          ask: {
            prompt: t`Write the event $X\le x$ in terms of $U=F_X(X)$.`,
            options: [
              { tex: t`U\le F_X(x)` },
              {
                tex: t`U\le x`,
                no: t`$U$ is a rank between $0$ and $1$. Compare it with the rank of $x$.`,
              },
              { tex: t`U\le F_Y(x)`, no: t`Each variable goes with its own CDF.` },
            ],
          },
        },
        {
          say: 'That is the copula, read at the two ranks.',
          tex: t`F(x,y)=C\big(F_X(x),\,F_Y(y)\big)`,
        },
        {
          say: 'Run it the other way: pick any two single distributions and any copula, and this formula gives a proper joint distribution.',
          tex: t`X=F_X^{-1}(U),\qquad Y=F_Y^{-1}(V)`,
        },
      ],
    },
    {
      kind: 'table',
      head: ['Copula', t`$C(u,v)$`, 'Meaning'],
      rows: [
        ['Independent', t`$uv$`, 'no link'],
        ['Perfect', t`$\min(u,v)$`, 'always the same rank'],
        ['Opposite', t`$\max(u+v-1,0)$`, 'always the mirror rank'],
        ['Clayton', t`$(u^{-\theta}+v^{-\theta}-1)^{-1/\theta}$`, 'tied together in falls'],
        [
          'Gumbel',
          t`$e^{-[(-\ln u)^\theta+(-\ln v)^\theta]^{1/\theta}}$`,
          'tied together in rises',
        ],
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Every copula lies between the third and the second. These are the Fréchet bounds of topic 1.2 again.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Tail dependence',
      lines: [
        t`How likely is it that $Y$ has a terrible day, given that $X$ does, as “terrible” becomes more extreme?`,
        { tex: t`\lambda=\lim_{q\to0}P(V\le q\mid U\le q)=\lim_{q\to0}\frac{C(q,q)}q` },
        t`For a Gaussian copula with $\rho<1$ it is zero: in the far tail, disasters come one at a time. For Student’s $t$ copula and for Clayton’s it is above zero.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: Clayton’s tail',
      ask: [t`Find $\lambda$ for the Clayton copula with $\theta=2$.`],
      work: [
        t`$C(q,q)=(2q^{-\theta}-1)^{-1/\theta}\approx2^{-1/\theta}q$ for small $q$. So $\lambda=2^{-1/\theta}=0.71$. However bad the day, the other follows with chance $71\%$.`,
      ],
    },
    { kind: 'widget', id: 'copula-cloud' },
  ],
  problems: [
    {
      ask: [t`$C(u,v)=uv$. What does Sklar’s formula say?`],
      work: [t`$F(x,y)=F_X(x)F_Y(y)$, independence.`],
    },
    {
      ask: [
        t`Two loans default within a year with chances $0.02$ and $0.05$. Write the chance that both default using a copula. What are the smallest and largest possible values?`,
      ],
      work: [t`$C(0.02,0.05)$. Between $\max(0.07-1,0)=0$ and $\min=0.02$. Independent: $0.001$.`],
    },
    {
      ask: [t`Show that the copula does not change if $X$ is replaced by $e^X$.`],
      work: [
        t`An increasing change keeps every rank, so $U$ is the same. Correlation does change. That is why rank measures, such as Kendall’s and Spearman’s, are better descriptions of the link.`,
      ],
    },
    {
      ask: [t`What is $P(U>0.9,\,V>0.9)$ in terms of $C$?`],
      work: [t`$1-0.9-0.9+C(0.9,0.9)=C(0.9,0.9)-0.8$. Independent: $0.01$. Perfect: $0.1$.`],
    },
    {
      ask: [
        'How would you draw a pair where X is exponential, Y is Student t, and the link is Gaussian with a correlation of 0.5?',
      ],
      work: [
        t`Draw a normal pair $(Z_1,Z_2)$ with $\rho=0.5$. Turn each into a rank: $U=N(Z_1)$, $V=N(Z_2)$. Then $X=-\ln(1-U)/\lambda$ and $Y=F_t^{-1}(V)$.`,
      ],
    },
  ],
};

const gaussian: Section = {
  id: 'gaussian-copula',
  title: 'The formula blamed for 2008',
  plain:
    'Thousands of loans, each a little risky, tied together by one shared factor. The Gaussian copula made this easy to compute, and traders used it to price slices of loan pools. It worked until all the loans moved together.',
  sources: [
    { id: 'hull', at: '24.8, 25.10' },
    { id: 'ruppert', at: '8.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'One-factor Gaussian copula',
      lines: [
        t`Give each loan $i$ a hidden health score made of a shared factor $M$ and its own luck $\varepsilon_i$, all independent $N(0,1)$:`,
        { tex: t`X_i=\sqrt\rho\,M+\sqrt{1-\rho}\,\varepsilon_i` },
        t`Loan $i$ defaults if $X_i<N^{-1}(p)$. Then each defaults with chance $p$, and any two scores have correlation $\rho$. $M$ stands for the economy.`,
      ],
    },
    {
      kind: 'derive',
      id: 'vasicek',
      title: 'Losses in a very large pool',
      steps: [
        {
          say: t`Suppose the economy is known, $M=m$. Then the loans are independent, each with the same chance.`,
          tex: t`p(m)=N\!\left(\frac{N^{-1}(p)-\sqrt\rho\,m}{\sqrt{1-\rho}}\right)`,
          ask: {
            prompt: t`Solve $\sqrt\rho\,m+\sqrt{1-\rho}\,\varepsilon<c$ for $\varepsilon$.`,
            options: [
              { tex: t`\varepsilon<\dfrac{c-\sqrt\rho\,m}{\sqrt{1-\rho}}` },
              {
                tex: t`\varepsilon<c-m`,
                no: t`The weights $\sqrt\rho$ and $\sqrt{1-\rho}$ matter. They are the model.`,
              },
              {
                tex: t`\varepsilon<\dfrac{c+\sqrt\rho\,m}{\sqrt{1-\rho}}`,
                no: 'A good economy, a large m, must make defaults rarer.',
              },
            ],
          },
        },
        {
          say: t`In a huge pool of small loans, own luck averages out. The share that defaults is simply $p(m)$. All the doubt left is in $M$.`,
          tex: t`\text{loss share}=p(M)`,
        },
        {
          say: t`So the share is above $x$ exactly when $M$ is low enough.`,
          tex: t`P(\text{loss}>x)=N\!\left(\frac{N^{-1}(p)-\sqrt{1-\rho}\,N^{-1}(x)}{\sqrt\rho}\right)`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: the same loans, two correlations',
      ask: [
        t`Each loan defaults with chance $5\%$. How likely is it that more than $15\%$ of a huge pool defaults, for $\rho=5\%$ and for $\rho=30\%$?`,
      ],
      work: [
        t`$\rho=5\%$: $${f(100 * poolAbove(0.05, 0.05, 0.15))}\%$. $\rho=30\%$: $${f(100 * poolAbove(0.05, 0.3, 0.15), 1)}\%$. If the loans were independent it would be impossible.`,
        t`The average loss is $5\%$ in all three cases. In a bad economy, $m=-3$, with $\rho=30\%$ the loss is $${f(100 * givenFactor(0.05, 0.3, -3), 0)}\%$.`,
      ],
    },
    { kind: 'widget', id: 'pool' },
    { kind: 'head', title: 'Slicing the pool' },
    {
      kind: 'text',
      lines: [
        t`Banks cut such pools into slices, called tranches. The first $3\%$ of losses fall on the equity slice, the next few on the mezzanine, and the senior slice loses only when losses are very large. Buyers were told that the senior slices were as safe as the best government bonds.`,
        t`Correlation moves risk between the slices. With $p=5\%$ and nothing recovered, the $15\%$ to $30\%$ slice loses $${f(100 * sliceLoss(0.05, 0.05, 0.15, 0.3), 2)}\%$ on average at $\rho=5\%$ and $${f(100 * sliceLoss(0.05, 0.3, 0.15, 0.3), 1)}\%$ at $\rho=30\%$. The first $3\%$ slice goes the other way, from $${f(100 * sliceLoss(0.05, 0.05, 0, 0.03), 0)}\%$ to $${f(100 * sliceLoss(0.05, 0.3, 0, 0.03), 0)}\%$. More correlation means more years with almost no defaults, and more with a flood.`,
      ],
    },
    {
      kind: 'care',
      title: 'What went wrong',
      lines: [
        'Four things, and only one of them is the formula.',
        t`1. The default chance $p$ was estimated from years when house prices only rose. 2. One number $\rho$ stood for every kind of link, and it was taken from calm markets. 3. The Gaussian copula has no tail dependence, so it says that a flood is almost impossible. 4. Slices were pooled and sliced again, which multiplies every small error in $p$ and $\rho$.`,
        'David Li, who introduced the formula to credit in 2000, warned that people should not trust it too far. The mathematics was right. The trust was not.',
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Two loans each default with chance $5\%$. In this model with $\rho=30\%$, both default with chance $${f(100 * bothDefault(0.05, 0.3))}\%$. What is the correlation between the two default events themselves?`,
      ],
      work: [
        t`$\dfrac{${f(bothDefault(0.05, 0.3), 4)}-0.0025}{0.05\times0.95}=${f((bothDefault(0.05, 0.3) - 0.0025) / 0.0475)}$. The correlation of the scores is not the correlation of the defaults, which is much smaller. Mixing up the two is an easy and expensive mistake.`,
      ],
    },
    {
      ask: [t`What does the loss share become when $\rho\to0$, and when $\rho\to1$?`],
      work: [
        t`$\rho\to0$: always $p$. $\rho\to1$: all default with chance $p$, none otherwise. One big loan in disguise.`,
      ],
    },
    {
      ask: [
        t`Find the median loss share of a huge pool in terms of $p$ and $\rho$. Is it above or below the mean?`,
      ],
      work: [
        t`The median has $M=0$: $N\!\left(\tfrac{N^{-1}(p)}{\sqrt{1-\rho}}\right)$. For $p=5\%$, $\rho=30\%$ it is $${f(100 * givenFactor(0.05, 0.3, 0), 1)}\%$, well below the mean of $5\%$. In a typical year the pool looks better than it is.`,
      ],
    },
    {
      ask: [
        t`Banks must hold capital for the loss in a one-in-a-thousand year. With $p=1\%$ and $\rho=15\%$ what share of a huge pool is that?`,
      ],
      hint: t`Use $m=-3.09$.`,
      work: [
        t`$N\!\left(\tfrac{-2.326+0.387\times3.09}{0.922}\right)=N(-1.225)=${f(100 * givenFactor(0.01, 0.15, -3.0902), 1)}\%$. This is, almost word for word, the formula in the Basel rules.`,
      ],
    },
    {
      ask: [
        'Who gains when correlation rises: the owner of the equity slice or of the senior slice? Explain without any formula.',
      ],
      work: [
        t`The equity owner. They are wiped out by a few defaults, so what they need is a real chance of almost none. Lumpy outcomes give them that. The senior owner fears only a flood, and lumpy outcomes make floods. The total expected loss has not changed, so what one gains the others lose.`,
      ],
    },
  ],
};

export const COPULAS: readonly Section[] = [copula, gaussian];

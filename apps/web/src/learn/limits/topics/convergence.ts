/** 4.2 Kinds of convergence: four ways in which random things settle down. */
import type { Section } from '../../course/types';

const t = String.raw;

const kinds: Section = {
  id: 'convergence',
  title: 'What does it mean to settle down?',
  plain:
    'For plain numbers there is one idea of a limit. For random numbers there are several, and they differ exactly where money is lost: a loss can become ever rarer and ever larger at the same time.',
  sources: [
    { id: 'pishro-nik', at: '7.2' },
    { id: 'manjunath', at: 'ch. 2, ch. 3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Four kinds of convergence',
      lines: [
        t`In distribution: $F_{X_n}(x)\to F_X(x)$ wherever $F_X$ is continuous. Only the histograms agree.`,
        t`In probability: $P(|X_n-X|>\varepsilon)\to0$ for every $\varepsilon>0$. A miss gets rare.`,
        t`In mean square: $\E[(X_n-X)^2]\to0$. Misses get small on average, with large ones counted heavily.`,
        t`Almost surely: $P(X_n\to X)=1$. On almost every path, misses stop for good.`,
      ],
    },
    {
      kind: 'table',
      head: ['If you have', 'then you also have', 'but not always'],
      rows: [
        ['almost surely', 'in probability', 'in mean square'],
        ['in mean square', 'in probability', 'almost surely'],
        ['in probability', 'in distribution', 'either of the two above'],
        ['in distribution', 'nothing more', 'in probability'],
      ],
    },
    {
      kind: 'derive',
      id: 'rare-ruin',
      title: 'Rare is not harmless',
      steps: [
        {
          say: t`On day $n$ a strategy loses $n$ with chance $\tfrac1n$, and otherwise nothing. Call the loss $X_n$.`,
          tex: t`P(X_n\ne0)=\frac1n\to0`,
        },
        {
          say: t`So $X_n\to0$ in probability. Now look at the average loss.`,
          tex: t`\E[X_n]=n\cdot\frac1n=1\quad\text{for every }n`,
          ask: {
            prompt: t`What is $\E[X_n]$?`,
            options: [
              { tex: '1' },
              { tex: t`\tfrac1n`, no: t`The size of the loss is $n$, not $1$.` },
              { tex: t`0`, no: 'That is what the probability suggests, and it is the trap.' },
            ],
          },
        },
        {
          say: 'The mean square is worse still.',
          tex: t`\E[X_n^2]=n^2\cdot\frac1n=n\to\infty`,
        },
        {
          say: t`If the days are independent, do the losses ever stop? The chance of none from day $m$ on is`,
          tex: t`\prod_{n\ge m}\left(1-\frac1n\right)=0`,
          why: t`$\prod_{n=m}^{M}\tfrac{n-1}n=\tfrac{m-1}M\to0$. So on every path another loss always comes, and $X_n$ does not go to $0$ almost surely.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Borel and Cantelli',
      lines: [
        t`If $\sum P(A_n)$ is finite, then with probability one only finitely many of the $A_n$ happen.`,
        t`If the $A_n$ are independent and the sum is infinite, infinitely many happen.`,
        t`With $\tfrac1{n^2}$ in place of $\tfrac1n$ the losses would stop. A small change in how fast risk fades decides whether it ever ends.`,
      ],
    },
    { kind: 'widget', id: 'ever-stop' },
    {
      kind: 'example',
      title: 'Example: same histogram, no convergence',
      ask: [t`Let $X\sim N(0,1)$ and $X_n=(-1)^nX$. Does $X_n$ converge?`],
      work: [
        t`In distribution, yes: every $X_n$ is $N(0,1)$. In probability, no: $|X_n-X|=2|X|$ for odd $n$. A risk model can have the right histogram every day and still be on the wrong side of every trade.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Show that convergence in mean square gives convergence in probability.`],
      work: [
        t`Chebyshev’s step: $P(|X_n-X|>\varepsilon)\le\tfrac{\E[(X_n-X)^2]}{\varepsilon^2}\to0$.`,
      ],
    },
    {
      ask: [
        t`Let $M_n$ be the largest of $n$ uniform draws on $[0,1]$. Show that $M_n\to1$ in probability, and find the limit of $n(1-M_n)$ in distribution.`,
      ],
      work: [
        t`$P(M_n<1-\varepsilon)=(1-\varepsilon)^n\to0$. And $P(n(1-M_n)>x)=(1-\tfrac xn)^n\to e^{-x}$: exponential.`,
      ],
    },
    {
      ask: [
        t`Losses hit on day $n$ with chance $\tfrac1{n^2}$. How many do you expect in total, for ever?`,
      ],
      work: [
        t`$\sum\tfrac1{n^2}=\tfrac{\pi^2}6=1.64$. A finite mean count means a finite count with certainty, which is the first Borel–Cantelli lemma.`,
      ],
    },
    {
      ask: [
        t`Double your bet after each loss on a fair coin until you win. Your profit at the end is always $1$. After $n$ rounds, what is the mean profit, and to what does it converge?`,
      ],
      work: [
        t`After $n$ rounds: $+1$ with chance $1-2^{-n}$ and $-(2^n-1)$ with chance $2^{-n}$. Mean $0$ for every $n$, but the profit goes to $1$ almost surely. The limit of the means is not the mean of the limit. The strategy needs unlimited credit.`,
      ],
    },
    {
      ask: [
        t`Convergence in distribution to a constant $c$ gives convergence in probability. Why?`,
      ],
      work: [
        t`$F$ of the constant is $0$ below $c$ and $1$ above. So $P(X_n\le c-\varepsilon)\to0$ and $P(X_n\le c+\varepsilon)\to1$, which is what is needed.`,
      ],
    },
  ],
};

const tools: Section = {
  id: 'limit-tools',
  title: 'Carrying a limit through a formula',
  plain:
    'You estimate a variance, but you need a volatility. You estimate a mean and a spread, but you need their ratio. Three small rules carry the error of what you measured over to the number you report.',
  sources: [
    { id: 'pishro-nik', at: '7.2.4' },
    { id: 'ruppert', at: '5.10' },
  ],
  blocks: [
    {
      kind: 'result',
      title: 'Two rules for limits',
      lines: [
        t`Continuous mapping: if $X_n\to X$ in any of the first, second or last senses above (distribution, probability, almost surely) and $g$ is continuous, then $g(X_n)\to g(X)$ in the same sense.`,
        t`Slutsky: if $X_n\to X$ in distribution and $Y_n\to c$, a constant, then $X_n+Y_n\to X+c$ and $X_nY_n\to cX$ in distribution. This is why you may replace an unknown $\sigma$ by a good estimate of it.`,
      ],
    },
    {
      kind: 'derive',
      id: 'delta-method',
      title: 'The delta method',
      steps: [
        {
          say: t`Your estimate $\hat\theta$ is close to $\theta$, with an error that is roughly normal and has standard deviation $\mathrm{se}$. You report $g(\hat\theta)$.`,
          tex: t`\hat\theta\approx\theta+\mathrm{se}\cdot Z`,
        },
        {
          say: t`Near $\theta$ the function is a straight line.`,
          tex: t`g(\hat\theta)\approx g(\theta)+g'(\theta)(\hat\theta-\theta)`,
        },
        {
          say: 'So the error of what you report is',
          tex: t`\mathrm{se}\big(g(\hat\theta)\big)\approx|g'(\theta)|\;\mathrm{se}(\hat\theta)`,
          ask: {
            prompt: t`By what is the error multiplied?`,
            options: [
              { tex: t`|g'(\theta)|` },
              { tex: t`g(\theta)`, no: 'It is the slope that stretches an error, not the height.' },
              { tex: t`g'(\theta)^2`, no: 'That multiplies the variance.' },
            ],
          },
        },
        {
          say: t`Use it for volatility, $\sigma=\sqrt{v}$. With $n$ normal returns the variance estimate has error $v\sqrt{2/n}$.`,
          tex: t`\mathrm{se}(\hat\sigma)\approx\frac1{2\sigma}\cdot\sigma^2\sqrt{\frac2n}=\frac\sigma{\sqrt{2n}}`,
          why: t`$\operatorname{Var}(Z^2)=\E Z^4-1=2$, so the average of $n$ squared returns has variance $\tfrac{2v^2}n$.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: how well do you know a volatility?',
      ask: [
        t`You measure $20\%$ from $21$ daily returns. What is the error? How many days bring it down to $1$ point?`,
      ],
      work: [
        t`$\tfrac{20}{\sqrt{42}}=3.1$ points. So the truth may well be $17\%$ or $23\%$. For $1$ point: $2n=400$, so $200$ days. By then the volatility itself has probably changed.`,
        t`With fat tails, $\operatorname{Var}(Z^2)$ is larger than $2$ and the error is larger too.`,
      ],
    },
    { kind: 'widget', id: 'vol-error' },
    {
      kind: 'example',
      title: 'Example: the error of a Sharpe ratio',
      ask: [
        t`$\hat S=\hat\mu/\hat\sigma$ from $n$ independent normal returns. Find its standard error.`,
      ],
      work: [
        t`$\hat\mu$ and $\hat\sigma$ are independent for a normal, with errors $\tfrac\sigma{\sqrt n}$ and $\tfrac\sigma{\sqrt{2n}}$. The slopes are $\tfrac1\sigma$ and $-\tfrac\mu{\sigma^2}$. Add variances:`,
        { tex: t`\mathrm{se}(\hat S)\approx\sqrt{\frac{1+\frac12S^2}n}` },
        t`For daily data $S$ is tiny, so the error is $\tfrac1{\sqrt n}$ per day. Per year, with $T$ years of data, it is about $\tfrac1{\sqrt T}$. After four years a measured Sharpe ratio of $1$ means $1\pm0.5$ for one standard error, and $0$ to $2$ for two.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$\hat p$ is a win rate from $n$ trades. Find the error of the odds $\tfrac{\hat p}{1-\hat p}$.`,
      ],
      work: [
        t`$g'(p)=\tfrac1{(1-p)^2}$ and $\mathrm{se}(\hat p)=\sqrt{\tfrac{p(1-p)}n}$, so $\sqrt{\tfrac p{n(1-p)^3}}$.`,
      ],
    },
    {
      ask: [
        t`You estimate a mean log return $\hat m$ with error $0.02$ and report the growth factor $e^{\hat m}$ for $m=0.1$. What is its error?`,
      ],
      work: [t`$e^{0.1}\times0.02=0.022$.`],
    },
    {
      ask: [
        t`Use $\hat\sigma/\sqrt n$ in place of $\sigma/\sqrt n$. Which rule allows it, and what is the condition?`,
      ],
      work: [
        t`Slutsky, since $\hat\sigma/\sigma\to1$ in probability. It needs a finite variance and large $n$. For small $n$ with normal data use Student’s $t$, as topic 5.3 does.`,
      ],
    },
    {
      ask: [t`What does the delta method say about $g(x)=x^2$ at $\theta=0$? What is the truth?`],
      work: [
        t`It says the error is zero, because the slope is. In truth $\hat\theta^2\approx\mathrm{se}^2Z^2$: smaller than usual, but not zero, and not normal. Where the slope vanishes you need the next term, as with an option that has no delta and only gamma.`,
      ],
    },
    {
      ask: [
        t`Two funds each show a Sharpe ratio from three years of data, $1.2$ and $0.6$, independent. Is the difference beyond two standard errors?`,
      ],
      work: [
        t`Each error is about $\tfrac1{\sqrt3}=0.58$, so the difference has $0.82$. The gap is $0.6$, less than one standard error. Nothing can be said.`,
      ],
    },
  ],
};

export const CONVERGENCE: readonly Section[] = [kinds, tools];

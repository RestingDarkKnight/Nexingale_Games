/** 5.7 Time series basics: data with a memory, and prices that never come back. */
import type { Section } from '../../course/types';

const t = String.raw;

const memory: Section = {
  id: 'autocorrelation',
  title: 'Data with a memory',
  plain:
    'Until now the order of the data did not matter. In markets it does. Autocorrelation asks how much today resembles yesterday. Before you can measure it, the rules that make the data must stay the same over time.',
  sources: [
    { id: 'pishro-nik', at: '10.1' },
    { id: 'ruppert', at: '12.1 to 12.4' },
    { id: 'tsay', at: '2.1 to 2.4' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Stationary series, autocorrelation',
      lines: [
        t`$X_t$ is (weakly) stationary if its mean and variance do not depend on $t$, and the covariance of $X_t$ and $X_{t+k}$ depends only on the lag $k$: call it $\gamma_k$.`,
        { tex: t`\rho_k=\frac{\gamma_k}{\gamma_0}` },
        t`White noise has $\rho_k=0$ for every $k\ne0$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'ar-one',
      title: 'The simplest memory: AR(1)',
      steps: [
        {
          say: t`Today is a part of yesterday plus a fresh shock $\varepsilon_t$ with variance $\sigma^2$. (Take the mean as zero.)`,
          tex: t`X_t=\phi X_{t-1}+\varepsilon_t`,
        },
        {
          say: 'If it is stationary, both sides have the same variance.',
          tex: t`\gamma_0=\phi^2\gamma_0+\sigma^2\;\Rightarrow\;\gamma_0=\frac{\sigma^2}{1-\phi^2}`,
          ask: {
            prompt: t`What is the variance of $\phi X_{t-1}+\varepsilon_t$, when the two are independent?`,
            options: [
              { tex: t`\phi^2\gamma_0+\sigma^2` },
              { tex: t`\phi\gamma_0+\sigma^2`, no: t`A factor comes out of a variance squared.` },
              {
                tex: t`\phi^2\gamma_0+2\phi\sigma+\sigma^2`,
                no: 'Independent, so there is no cross term.',
              },
            ],
          },
        },
        {
          say: t`That needs $|\phi|<1$. Multiply the model by $X_{t-k}$ and take means.`,
          tex: t`\gamma_k=\phi\,\gamma_{k-1}\;\Rightarrow\;\rho_k=\phi^k`,
        },
        {
          say: t`A shock fades by the factor $\phi$ each step. Half of it is gone after`,
          tex: t`h=\frac{\ln0.5}{\ln\phi}`,
          why: t`$\phi=0.5$ gives $1$ day, $\phi=0.9$ gives $6.6$ and $\phi=0.99$ gives $69$. The half-life tells a trader how long to hold.`,
        },
      ],
    },
    { kind: 'widget', id: 'ar-path' },
    {
      kind: 'result',
      title: 'Is there any memory at all?',
      lines: [
        t`For white noise each sample autocorrelation $\hat\rho_k$ is about $N\left(0,\tfrac1n\right)$, so values beyond $\pm\tfrac{1.96}{\sqrt n}$ stand out.`,
        t`To test the first $m$ together use Ljung and Box:`,
        { tex: t`Q=n(n+2)\sum_{k=1}^m\frac{\hat\rho_k^2}{n-k}` },
        t`It is close to chi-square with $m$ degrees of freedom under white noise.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: what daily returns remember',
      ask: [
        t`On $2500$ days a share index has $\hat\rho_1=0.02$ for returns and $\hat\rho_1=0.25$ for squared returns. What do you conclude?`,
      ],
      work: [
        t`The limit is $\tfrac{1.96}{50}=0.039$. Returns: nothing to see, so the direction is not predictable from yesterday. Squares: far beyond, so the size is. This is volatility clustering: the most reliable pattern in markets, and the subject of part 12.`,
      ],
    },
    {
      kind: 'care',
      title: 'Fewer data than you think',
      lines: [
        t`With memory, $n$ observations are worth only about $n\tfrac{1-\phi}{1+\phi}$ independent ones for the mean. For $\phi=0.9$, a thousand days are worth $53$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`An AR(1) has $\phi=0.8$ and $\sigma=3$. Find its long-run deviation and $\rho_3$.`],
      work: [t`$\tfrac3{\sqrt{0.36}}=5$ and $0.8^3=0.512$.`],
    },
    {
      ask: [t`Find $\gamma_k$ for $X_t=\varepsilon_t+\theta\varepsilon_{t-1}$.`],
      work: [
        t`$\gamma_0=(1+\theta^2)\sigma^2$, $\gamma_1=\theta\sigma^2$, and $0$ beyond. A memory of exactly one step.`,
      ],
    },
    {
      ask: [
        t`Trades alternate at random between the bid and the ask, $\pm\tfrac s2$ around a fixed price. What is the autocorrelation of the price changes at lag one?`,
      ],
      work: [
        t`The price is $m+\tfrac s2q_t$ with $q_t=\pm1$ independent. Changes $\tfrac s2(q_t-q_{t-1})$ have variance $\tfrac{s^2}2$ and lag-one covariance $-\tfrac{s^2}4$: $\rho_1=-\tfrac12$. Roll used this in 1984 to measure the spread from prices alone.`,
      ],
    },
    {
      ask: [
        t`A yearly average is taken each day over the last $252$ daily values of white noise. What is its autocorrelation at lag $21$?`,
      ],
      work: [
        t`The two windows share $231$ of $252$ days: $0.917$. Overlap makes memory where there was none.`,
      ],
    },
    {
      ask: [
        t`Monthly returns of a fund of illiquid loans have $\hat\rho_1=0.5$. What might be going on, and what does it do to the reported volatility?`,
      ],
      work: [
        t`The loans are not priced fresh each month, so reports are smoothed: a part of this month’s move shows up in the next. The true volatility is higher than the reported one, and the Sharpe ratio lower.`,
      ],
    },
  ],
};

const roots: Section = {
  id: 'unit-roots',
  title: 'Prices that never come back',
  plain:
    'If each shock stays for ever, the series is a random walk. It has no level to return to, and most of statistics fails on it. Two random walks that have nothing to do with each other will look closely related more often than not.',
  sources: [
    { id: 'ruppert', at: '12.10, 13.3' },
    { id: 'tsay', at: '2.7' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Put $\phi=1$ in the AR(1). Then $X_t=X_0+\varepsilon_1+\dots+\varepsilon_t$. The variance is $t\sigma^2$ and grows without end. A shock never fades. Such a series has a unit root, and is called integrated, $I(1)$: its changes are stationary, but it is not.`,
      ],
    },
    {
      kind: 'derive',
      id: 'dickey-fuller',
      title: 'The Dickey–Fuller test',
      steps: [
        {
          say: t`Take $X_{t-1}$ away from both sides of the AR(1).`,
          tex: t`\Delta X_t=(\phi-1)X_{t-1}+\varepsilon_t=\delta X_{t-1}+\varepsilon_t`,
        },
        {
          say: t`A unit root is $\delta=0$. Pull towards the mean is $\delta<0$. Regress the change on the level and find the $t$-value.`,
          tex: t`\tau=\frac{\hat\delta}{\mathrm{se}(\hat\delta)}`,
          ask: {
            prompt: t`Which values of $\tau$ speak against a random walk?`,
            options: [
              { tex: t`\text{very negative ones}` },
              {
                tex: t`\text{very positive ones}`,
                no: t`$\delta>0$ would mean that the series explodes.`,
              },
              { tex: t`\text{values near zero}`, no: 'Those fit a random walk.' },
            ],
          },
        },
        {
          say: t`Under a unit root $\tau$ is not normal, because the level it is regressed on wanders. The limits come from simulation. With a constant in the regression:`,
          tex: t`\text{reject at }5\%\text{ if }\tau<-2.86\quad(\text{not }-1.645)`,
        },
        {
          say: 'If the shocks themselves have memory, add past changes to the regression. That is the augmented test, ADF.',
          tex: t`\Delta X_t=c+\delta X_{t-1}+\sum_{i=1}^pa_i\Delta X_{t-i}+\varepsilon_t`,
        },
      ],
    },
    { kind: 'widget', id: 'walk-or-not' },
    {
      kind: 'example',
      title: 'Example: half-life from a test',
      ask: [
        t`For a spread the regression gives $\hat\delta=-0.05$ with error $0.013$. What do you conclude?`,
      ],
      work: [
        t`$\tau=-3.85<-2.86$: a random walk is rejected. $\hat\phi=0.95$, so the half-life is $13.5$ days.`,
      ],
    },
    {
      kind: 'care',
      title: 'Spurious regression',
      lines: [
        t`Regress one random walk on another, independent one. Usually you get a high $R^2$ and a huge $t$-value. The errors are themselves a random walk, so the printed error of the slope is far too small, and more data make it worse. Never regress prices on prices. Use returns, unless you have tested that the leftover is stationary. That case is topic 5.9.`,
      ],
    },
    { kind: 'widget', id: 'spurious' },
  ],
  problems: [
    {
      ask: [
        t`A random walk has daily shocks of $1\%$. What are its deviation after $100$ days, and the correlation of $X_{100}$ and $X_{400}$?`,
      ],
      work: [
        t`$10\%$. $\operatorname{Cov}=100\sigma^2$, so $\tfrac{100}{\sqrt{100\cdot400}}=0.5$.`,
      ],
    },
    {
      ask: [t`$\tau=-2.2$ on two years of a spread. Is it a random walk?`],
      work: [
        t`You cannot reject it. That is not proof. With $\phi=0.98$ and $500$ days the test finds the pull less than half the time.`,
      ],
    },
    {
      ask: [t`$X_t=5+0.1t+\varepsilon_t$. Is it stationary? Does it have a unit root?`],
      work: [
        t`Not stationary, since the mean grows. But no unit root either: a shock is gone the next day. Subtract the trend, do not take differences. A test for this case adds $t$ to the regression, with a limit of $-3.41$.`,
      ],
    },
    {
      ask: [t`What happens if you take differences of a series that is already white noise?`],
      work: [
        t`$\varepsilon_t-\varepsilon_{t-1}$ has $\rho_1=-\tfrac12$. You have made a pattern that was not there. Differencing too often is a mistake too.`,
      ],
    },
    {
      ask: [t`Are share prices exactly random walks?`],
      work: [
        t`Log prices are close: returns have almost no memory in their direction. But the sizes of returns are linked, so the steps are not independent. Uncorrelated steps with mean zero make a martingale, which is the weaker and more useful idea of topic 6.5.`,
      ],
    },
  ],
};

export const SERIES: readonly Section[] = [memory, roots];

/** 5.9 Cointegration: two prices that wander together. */
import type { Section } from '../../course/types';

const t = String.raw;

const cointegration: Section = {
  id: 'cointegration',
  title: 'A drunk and a dog',
  plain:
    'A drunk walks home at random, with a dog on a leash. Nobody can say where either will be in an hour, but they will be near each other. Two prices can be linked in the same way. The leash is what a pair trader tries to find.',
  sources: [
    { id: 'ruppert', at: 'ch. 15' },
    { id: 'tsay', at: '8.5, 8.6' },
    { id: 'aldridge', at: 'ch. 13' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Cointegration',
      lines: [
        t`$X_t$ and $Y_t$ each have a unit root, but some mix $Z_t=Y_t-\beta X_t$ is stationary. Then they are cointegrated. $\beta$ gives the hedge ratio, and $Z$ is the spread.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`It is not correlation. Two shares can have a daily correlation of $0.9$ and drift apart for ever, because small gaps add up. Two others can have a low daily correlation and always meet again. Correlation is about steps, cointegration about levels.`,
      ],
    },
    {
      kind: 'derive',
      id: 'common-trend',
      title: 'One shared walk',
      steps: [
        {
          say: t`Let $W_t$ be a random walk, and let each price be a multiple of it plus its own stationary noise.`,
          tex: t`X_t=aW_t+u_t,\qquad Y_t=bW_t+v_t`,
        },
        {
          say: t`Choose $\beta$ so that the walk cancels in $Y-\beta X$.`,
          tex: t`Y_t-\beta X_t=(b-\beta a)W_t+v_t-\beta u_t`,
          ask: {
            prompt: t`Which $\beta$?`,
            options: [
              { tex: t`\beta=b/a` },
              { tex: t`\beta=a/b`, no: t`Set $b-\beta a$ to zero.` },
              {
                tex: t`\beta=\operatorname{Corr}(X,Y)`,
                no: 'The correlation of the steps has nothing to do with it.',
              },
            ],
          },
        },
        {
          say: 'What remains is stationary.',
          tex: t`Z_t=v_t-\tfrac ba\,u_t`,
        },
        {
          say: t`Then at least one price must react when the gap opens. This is the error-correction form.`,
          tex: t`\Delta Y_t=\alpha_y(Z_{t-1}-m)+\dots+\varepsilon_t,\quad\Delta X_t=\alpha_x(Z_{t-1}-m)+\dots+\eta_t`,
          why: t`If neither reacted ($\alpha_y=\alpha_x=0$), $Z$ would add up shocks and wander off. The price that reacts is the follower, and the other leads. For a future and its index, look at which one moves to close the gap.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Testing for a leash',
      lines: [
        t`Engle and Granger: 1. Check that each price has a unit root. 2. Regress $Y$ on $X$ in levels. If they are cointegrated, $\hat\beta$ is even better than usual: its error shrinks like $\tfrac1n$. 3. Run a Dickey–Fuller test on the leftover. Because $\beta$ was chosen to make the leftover look good, the limit is stricter: $-3.34$ for two series, not $-2.86$.`,
        t`Johansen’s test treats all series alike and can find several leashes among many prices.`,
      ],
    },
    { kind: 'widget', id: 'pair' },
    {
      kind: 'example',
      title: 'Example: from a test to a trade',
      ask: [
        t`Two bank shares: $\hat\beta=1.5$, spread mean ₹20 and deviation ₹6, $\hat\phi=0.94$, $\tau=-3.9$. The spread is now ₹35. What is the trade, and what can it earn?`,
      ],
      work: [
        t`$\tau<-3.34$, so there is evidence of a leash. The spread is $\tfrac{15}6=2.5$ deviations too wide. Sell one $Y$, buy $1.5$ $X$.`,
        t`The half-life is $\tfrac{\ln0.5}{\ln0.94}=11$ days. In that time you expect half of the gap, ₹7.5, less the cost of four trades (two in, two out).`,
      ],
    },
    {
      kind: 'care',
      title: 'Leashes break',
      lines: [
        t`Among $100$ shares there are $4950$ pairs. At the $5\%$ level about $250$ will pass by luck. Look first for a reason: the same business, the same index, one thing that can be turned into the other. Then test on fresh data.`,
        t`And when a spread goes from $2.5$ to $5$ deviations, the model says “twice as good a trade”. Perhaps. Or a merger has failed and the leash is gone. Decide before you enter what would make you leave.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$X$ is a random walk and $Y_t=2X_t+\varepsilon_t$ with white noise $\varepsilon$. Find the correlation of the daily changes if $X$ has steps of variance $1$ and $\varepsilon$ has variance $4$.`,
      ],
      work: [
        t`$\Delta Y=2\Delta X+\varepsilon_t-\varepsilon_{t-1}$, variance $4+8=12$. $\operatorname{Cov}=2$. $\rho=\tfrac2{\sqrt{12}}=0.58$. A modest correlation and a perfect leash.`,
      ],
    },
    {
      ask: [t`Two independent random walks. Is there a $\beta$ that makes the spread stationary?`],
      work: [t`No. $Y-\beta X$ is a random walk for every $\beta$.`],
    },
    {
      ask: [
        t`In the error-correction form $\alpha_y=-0.1$ and $\alpha_x=0$ with $Z=Y-X$. Which series leads, and what is the half-life of a gap?`,
      ],
      work: [t`$X$ leads and $Y$ follows. $Z_t=0.9Z_{t-1}+\dots$, half-life $6.6$ steps.`],
    },
    {
      ask: [
        t`A spread follows an AR(1) with $\phi=0.9$ and shocks of ₹2. A round trip costs ₹1.5. You enter at two long-run deviations and leave at the mean. What do you gain per trade?`,
      ],
      work: [
        t`Long-run deviation $\tfrac2{\sqrt{0.19}}=4.59$. Entry at $9.18$, so $9.18-1.5=7.7$ rupees per trade.`,
      ],
    },
    {
      ask: [t`Why is $-3.34$ stricter than $-2.86$?`],
      work: [
        t`Least squares picks the $\hat\beta$ whose leftover varies least, so even for unrelated walks it looks more stationary than a given series would. The limit must make up for that search. It is the best-of-many problem again.`,
      ],
    },
  ],
};

export const COINTEGRATION: readonly Section[] = [cointegration];

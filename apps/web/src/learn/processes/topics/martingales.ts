/** 6.5 Martingales: fair games, and why no way of betting beats one. */
import type { Section } from '../../course/types';

const t = String.raw;

const fair: Section = {
  id: 'martingale',
  title: 'A fair game',
  plain:
    'A martingale is a process whose best forecast is where it is now. You can change your bets in any clever way you like, and it stays fair. This one idea carries all of modern pricing, and it gave Nexingale half of its name.',
  sources: [
    { id: 'shreve-1', at: '2.4' },
    { id: 'pishro-nik', at: '11.4' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Martingale',
      lines: [
        t`Let $\mathcal F_n$ stand for all that is known at time $n$. $M_n$ is a martingale if it is known at time $n$, has a finite mean, and`,
        { tex: t`\E[M_{n+1}\mid\mathcal F_n]=M_n` },
        t`With $\ge$ it is a submartingale (it tends up), with $\le$ a supermartingale (it tends down, like your money in a casino).`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: three martingales in one walk',
      ask: [
        t`Show that $S_n$, $S_n^2-n$ and $e^{\theta S_n}/(\cosh\theta)^n$ are martingales for the fair walk.`,
      ],
      work: [
        t`$\E[S_{n+1}\mid\mathcal F_n]=S_n+0$.`,
        t`$\E[S_{n+1}^2\mid\mathcal F_n]=S_n^2+2S_n\cdot0+1$, so subtracting $n+1$ gives $S_n^2-n$.`,
        t`$\E[e^{\theta X}]=\tfrac12(e^\theta+e^{-\theta})=\cosh\theta$. One more step multiplies by it, and the denominator divides by it.`,
        t`Each has a famous cousin in part 8: $W_t$, $W_t^2-t$ and $e^{\theta W_t-\theta^2t/2}$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'no-system',
      title: 'No system beats a fair game',
      steps: [
        {
          say: t`Before round $k+1$ you choose a stake $H_k$, using only what is known at time $k$. Your total gain is`,
          tex: t`G_n=\sum_{k=0}^{n-1}H_k\,(M_{k+1}-M_k)`,
        },
        {
          say: 'What do you expect from the next round?',
          tex: t`\E[G_{n+1}-G_n\mid\mathcal F_n]=H_n\,\E[M_{n+1}-M_n\mid\mathcal F_n]=0`,
          ask: {
            prompt: t`Why can $H_n$ be taken out of the conditional mean?`,
            options: [
              { tex: t`\text{It is known at time }n` },
              {
                tex: t`\text{It is constant}`,
                no: 'It may depend on everything that has happened so far.',
              },
              {
                tex: t`\text{It is independent of }M`,
                no: 'It usually depends on it. That is the point of a system.',
              },
            ],
          },
        },
        {
          say: t`So $G_n$ is a martingale too, and`,
          tex: t`\E[G_n]=0`,
        },
        {
          say: 'With shares, H is the number you hold and G is your trading profit. Let the steps become small, and this sum becomes the Itô integral.',
          tex: t`G_t=\int_0^tH_s\,dM_s`,
        },
      ],
    },
    { kind: 'widget', id: 'systems' },
    {
      kind: 'text',
      lines: [
        t`A system can change the shape of the outcomes: many small wins and a rare ruin, or the reverse. It cannot change the mean. When someone shows you a strategy that wins $95\%$ of the time, ask how large the other $5\%$ is.`,
      ],
    },
    {
      kind: 'result',
      title: 'Prices as martingales',
      lines: [
        t`Real share prices are not martingales, since people want a reward for risk. But in a market without free money there are other odds, the risk-neutral ones, under which every price divided by a bank account is a martingale. Pricing means taking a mean under those odds. Topics 7.4 and 10.3 prove it.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$X$ is any variable with a finite mean, and $M_n=\E[X\mid\mathcal F_n]$. Show that $M_n$ is a martingale.`,
      ],
      work: [
        t`$\E[M_{n+1}\mid\mathcal F_n]=\E\big[\E[X\mid\mathcal F_{n+1}]\mid\mathcal F_n\big]=\E[X\mid\mathcal F_n]$ by the tower rule. A series of honest forecasts of the same thing cannot drift.`,
      ],
    },
    {
      ask: [
        t`An election market gives a candidate $60\%$. A pundit says: “it will be $80\%$ by next week, you will see”. What is wrong, if the market is a martingale?`,
      ],
      work: [
        t`The best forecast of next week’s number is $60\%$. If $80\%$ were expected, it would be the price today.`,
      ],
    },
    {
      ask: [
        t`$S_n$ is a walk with chance $p$ up and $q=1-p$ down. Find $r$ so that $r^{S_n}$ is a martingale.`,
      ],
      work: [t`$pr+\tfrac qr=1$ gives $r=1$ or $r=\tfrac qp$.`],
    },
    {
      ask: [t`Show that the square of a martingale is a submartingale.`],
      work: [
        t`By Jensen: $\E[M_{n+1}^2\mid\mathcal F_n]\ge\big(\E[M_{n+1}\mid\mathcal F_n]\big)^2=M_n^2$.`,
      ],
    },
    {
      ask: [
        t`An urn has one red and one blue ball. Draw one, put it back with another of the same colour, and repeat. Show that the share of red is a martingale.`,
      ],
      work: [
        t`With $r$ red of $n$: $\tfrac rn\cdot\tfrac{r+1}{n+1}+\tfrac{n-r}n\cdot\tfrac r{n+1}=\tfrac{r(n+1)}{n(n+1)}=\tfrac rn$.`,
      ],
    },
  ],
};

const stopping: Section = {
  id: 'stopping',
  title: 'When to walk away',
  plain:
    'Can you beat a fair game by stopping at a good moment? Not if your patience or your purse has a limit. That simple “no” solves hard problems in one line, such as how likely a stop-loss is to be hit before a target.',
  sources: [{ id: 'shreve-1', at: '4.3, 5.2' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Stopping time',
      lines: [
        t`A random time $\tau$ such that at every $n$ you can tell from $\mathcal F_n$ whether $\tau\le n$. “The first time at $10$” is one. “The day of the highest price this year” is not: you only know it afterwards.`,
      ],
    },
    {
      kind: 'result',
      title: 'Optional stopping',
      lines: [
        t`If $M$ is a martingale and $\tau$ a stopping time, then $M_{\min(n,\tau)}$ is a martingale. And $\E[M_\tau]=M_0$ if one of these holds: $\tau$ is bounded; $M$ stays within fixed bounds until $\tau$ and $\tau$ is finite; or $\E\tau$ is finite and the steps of $M$ are bounded.`,
      ],
    },
    {
      kind: 'derive',
      id: 'ruin',
      title: 'Target or stop first?',
      steps: [
        {
          say: t`A fair walk starts at $0$. Stop at $b$ above or $-a$ below. Until then it stays between them. Let $p$ be the chance to reach $b$ first.`,
          tex: t`0=\E[S_\tau]=p\,b-(1-p)\,a`,
        },
        {
          say: 'Solve.',
          tex: t`p=\frac a{a+b}`,
          ask: {
            prompt: t`Stop at $-10$, target $+30$. How likely is the target?`,
            options: [
              { tex: t`\tfrac14` },
              { tex: t`\tfrac34`, no: 'The nearer end is the likelier one.' },
              { tex: t`\tfrac13`, no: t`The formula has $a+b$ below.` },
            ],
          },
        },
        {
          say: t`How long does it take? Use the martingale $S_n^2-n$.`,
          tex: t`0=\E[S_\tau^2]-\E\tau\;\Rightarrow\;\E\tau=p\,b^2+(1-p)\,a^2=ab`,
          why: t`$\tfrac{ab^2+ba^2}{a+b}=ab$. Here $\E\tau$ is finite, and the steps of $S^2-n$ are bounded until $\tau$.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: with an edge',
      ask: [
        t`Each step is up with chance $p\ne\tfrac12$. Find the chance to reach $b$ before $-a$.`,
      ],
      work: [
        t`Use $r^{S_n}$ with $r=\tfrac qp$. $1=P\,r^b+(1-P)\,r^{-a}$, so`,
        { tex: t`P=\frac{1-r^a}{1-r^{a+b}}` },
        t`With $p=0.49$ and $a=b=100$: $r=1.0408$ and $P=1.8\%$. A $2\%$ disadvantage per step turns an even game into near-certain ruin. If you must play a losing game, play it in one large bet.`,
      ],
    },
    { kind: 'widget', id: 'exit' },
    {
      kind: 'care',
      title: 'The doubling trap',
      lines: [
        t`“Bet $1$, double after each loss, stop at the first win.” You always end with $+1$, although $\E G_n=0$ for every $n$. No condition of the theorem holds: the stakes have no bound, nor does the loss on the way. With any limit on credit the theorem is back, and the mean is $0$. The gain is paid for by a rare loss of everything.`,
      ],
    },
    {
      kind: 'result',
      title: 'Doob’s maximal inequality',
      lines: [
        t`For a martingale $M_n\ge0$: $P\left(\max_kM_k\ge c\right)\le\tfrac{M_0}c$, over all time.`,
        t`In a fair game with no credit, the chance that your money ever grows tenfold is at most $\tfrac1{10}$. It is Markov’s bound, extended from one moment to all of them, by stopping at the first time above $c$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A fair price has a stop $2\%$ below and a target $1\%$ above. How often do you win, and what do you make on average?`,
      ],
      work: [
        t`$\tfrac23$ of the time, and $\tfrac23(1)-\tfrac13(2)=0$. A high win rate made by the stop alone means nothing.`,
      ],
    },
    {
      ask: [
        t`You start with ₹50 and bet ₹1 a time on red ($p=\tfrac{18}{37}$) until you have ₹100 or nothing. How likely is success? Compare with one bet of ₹50.`,
      ],
      work: [
        t`$r=\tfrac{19}{18}$: $\tfrac{1-r^{50}}{1-r^{100}}=\tfrac1{1+r^{50}}=6.3\%$. In one bet: $48.6\%$.`,
      ],
    },
    {
      ask: [
        t`Trades arrive until a random stopping time $\tau$ with $\E\tau=40$. Each has mean ₹3. What is the mean total?`,
      ],
      work: [
        t`₹120. This is Wald’s identity: $S_n-n\mu$ is a martingale, so $\E S_\tau=\mu\,\E\tau$.`,
      ],
    },
    {
      ask: [
        t`Is “sell one day before the peak” a stopping time? Is “sell when the price is $10\%$ below its highest so far”?`,
      ],
      work: ['The first is not, since it needs the future. The second is: it is a trailing stop.'],
    },
    {
      ask: [
        t`A backtest looks at its $t$-value every day and stops as soon as it is above $2$. What is the chance of a false alarm in the long run, if there is no edge?`,
      ],
      work: [
        t`It goes to one. $\tfrac{S_n}{\sqrt n}$ crosses every level sooner or later (topic 7.5). Fix the length before you start, or use a limit that grows.`,
      ],
    },
  ],
};

export const MARTINGALES: readonly Section[] = [fair, stopping];

/** 6.2 Markov chains and 6.4 continuous-time chains. */
import type { Section } from '../../course/types';
import { RATINGS, flow, powerOf } from '../maths';

const t = String.raw;
const f = (x: number | undefined, d = 1) => (100 * (x ?? 0)).toFixed(d);
const five = powerOf(RATINGS, 5);

const chain: Section = {
  id: 'markov-chain',
  title: 'Only today matters',
  plain:
    'A Markov chain moves between a few states. Where it goes next depends on where it is now, and not on how it got there. One table of chances describes it, and multiplying the table by itself looks into the future.',
  sources: [{ id: 'pishro-nik', at: '11.2.1 to 11.2.5' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Markov chain, transition matrix',
      lines: [
        { tex: t`P(X_{n+1}=j\mid X_n=i,\ \text{the past})=p_{ij}` },
        t`The table $P=(p_{ij})$ has rows that add to one. Row $i$ says where you go from $i$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'two-steps',
      title: 'Two steps, then many',
      steps: [
        {
          say: t`To go from $i$ to $j$ in two steps, pass through some state $k$. Add over all of them.`,
          tex: t`p^{(2)}_{ij}=\sum_kp_{ik}\,p_{kj}`,
          ask: {
            prompt: 'Which matrix operation is this?',
            options: [
              { tex: t`(P\cdot P)_{ij}` },
              {
                tex: t`(p_{ij})^2`,
                no: t`That squares one entry, and forgets the paths through other states.`,
              },
              { tex: t`2\,p_{ij}`, no: 'Chances along a path multiply.' },
            ],
          },
        },
        { say: 'Repeat. This is the Chapman–Kolmogorov equation.', tex: t`P^{(m+n)}=P^mP^n` },
        {
          say: t`If the chances today are the row $\pi_0$, then after $n$ steps they are`,
          tex: t`\pi_n=\pi_0P^n`,
        },
      ],
    },
    {
      kind: 'table',
      head: ['From, to', 'Good', 'Weak', 'Default'],
      rows: ['Good', 'Weak', 'Default'].map((n, i) => [
        n,
        ...(RATINGS[i] ?? []).map((p) => p.toFixed(2)),
      ]),
    },
    {
      kind: 'example',
      title: 'Example: five years of a bond',
      ask: [
        'Ratings move once a year by the table above (made-up numbers). How likely is a good borrower to default within five years?',
      ],
      work: [
        t`Take $P^5$ and read row one, last column: $${f(five[0]?.[2])}\%$. For a weak borrower: $${f(five[1]?.[2])}\%$. The simple guess $5\times1\%$ is too low, because good borrowers become weak first.`,
      ],
    },
    { kind: 'widget', id: 'ratings' },
    {
      kind: 'derive',
      id: 'first-step',
      title: 'Condition on the first step',
      steps: [
        {
          say: t`How long until default, on average? Call it $g$ from good and $w$ from weak. One year passes, and then you stand somewhere.`,
          tex: t`g=1+0.95g+0.04w,\qquad w=1+0.1g+0.8w`,
          ask: {
            prompt: t`Why is there no term for default?`,
            options: [
              { tex: t`\text{No time is left there}` },
              { tex: t`\text{It cannot happen}`, no: t`It happens with chance $0.01$ or $0.1$.` },
              {
                tex: t`\text{It is inside the }1`,
                no: t`The $1$ is the year that has just passed.`,
              },
            ],
          },
        },
        { say: 'The second equation gives', tex: t`w=5+0.5g` },
        {
          say: 'Put it in the first.',
          tex: t`0.05g=1.2+0.02g\;\Rightarrow\;g=40,\ w=25\text{ years}`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Is the world Markov? Often it is, if you put enough into the state. A price with a changing volatility is not Markov by itself. The pair (price, volatility) is.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Calm days are followed by calm with chance $0.95$, wild days by wild with $0.8$. Today is calm. How likely is a wild day two days from now?`,
      ],
      work: [t`$0.95\times0.05+0.05\times0.8=0.0875$.`],
    },
    {
      ask: [t`In that chain, how long does a wild spell last on average?`],
      work: [t`Geometric with chance $0.2$ to end: $5$ days.`],
    },
    {
      ask: [
        'Toss a fair coin until two heads in a row appear. Use states (0, 1 or 2 heads so far) to find the mean number of tosses.',
      ],
      work: [t`$a=1+\tfrac12b+\tfrac12a$, $b=1+\tfrac12a$. So $a=6$.`],
    },
    {
      ask: [t`The weather tomorrow depends on the last two days. How can you make a Markov chain?`],
      work: [
        t`Take the pair (yesterday, today) as the state. With two kinds of weather there are four states.`,
      ],
    },
    {
      ask: [t`Find the chance that a borrower who starts good is ever weak before default.`],
      work: [
        t`From good, leave with chances $0.04$ to weak and $0.01$ to default: $\tfrac{0.04}{0.05}=0.8$.`,
      ],
    },
  ],
};

const longRun: Section = {
  id: 'long-run',
  title: 'Where it settles',
  plain:
    'Run a chain for long enough and it forgets where it started. The share of time in each state settles down. The same fact, used backwards, is how computers draw samples from distributions that nobody can write down.',
  sources: [{ id: 'pishro-nik', at: '11.2.4 to 11.2.6' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Stationary distribution',
      lines: [t`A row $\pi$ of chances with $\pi P=\pi$. If you start with it, you stay with it.`],
    },
    {
      kind: 'derive',
      id: 'two-state',
      title: 'Calm and wild',
      steps: [
        {
          say: t`Calm turns wild with chance $a$ a day, and wild turns calm with chance $b$. In balance the flow each way is the same.`,
          tex: t`\pi_c\,a=\pi_w\,b`,
          ask: {
            prompt: 'What must be equal in balance?',
            options: [
              { tex: t`\pi_ca=\pi_wb` },
              { tex: t`\pi_c=\pi_w`, no: 'The states need not be equally common.' },
              { tex: t`a=b`, no: 'The chances are given. It is the flows that balance.' },
            ],
          },
        },
        {
          say: t`With $\pi_c+\pi_w=1$:`,
          tex: t`\pi_c=\frac b{a+b},\qquad\pi_w=\frac a{a+b}`,
        },
        {
          say: 'How fast is the start forgotten? The gap to balance shrinks each day by the same factor.',
          tex: t`P(X_n=c)-\pi_c=(1-a-b)^n\big(P(X_0=c)-\pi_c\big)`,
          why: t`$c_{n+1}=c_n(1-a)+(1-c_n)b=b+(1-a-b)c_n$. Subtract $\pi_c$ from both sides. $1-a-b$ is the second eigenvalue of $P$.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'The convergence theorem',
      lines: [
        t`If a finite chain can get from every state to every other (irreducible) and does not move in fixed cycles (aperiodic), then there is exactly one $\pi$, and $P(X_n=j)\to\pi_j$ whatever the start.`,
        t`The share of time in $j$ also goes to $\pi_j$, and the mean time between visits to $j$ is $\tfrac1{\pi_j}$.`,
      ],
    },
    { kind: 'widget', id: 'regimes' },
    {
      kind: 'example',
      title: 'Example: volatility over the long run',
      ask: [
        t`$a=0.05$, $b=0.2$. Calm days have $\sigma=0.8\%$ and wild ones $2.5\%$. Find the long-run volatility.`,
      ],
      work: [
        t`$\pi_c=0.8$, $\pi_w=0.2$. Variance $0.8(0.64)+0.2(6.25)=1.76$, so $1.33\%$. The start is forgotten by the factor $0.75$ a day. In reality regimes hold for months, so think of the factor as nearer to $0.98$.`,
      ],
    },
    {
      kind: 'result',
      title: 'Building a chain to order',
      lines: [
        t`If $\pi_ip_{ij}=\pi_jp_{ji}$ for every pair (detailed balance), then $\pi$ is stationary. Add over $i$ to see it.`,
        t`Metropolis: propose a move $i\to j$ with chances that are the same both ways, and accept it with chance $\min\left(1,\tfrac{\pi_j}{\pi_i}\right)$. Detailed balance holds, so the chain settles at $\pi$, and only ratios of $\pi$ were needed. This is the method promised in topic 5.6.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Find the stationary distribution of $P=\begin{pmatrix}0.7&0.3\\0.6&0.4\end{pmatrix}$.`,
      ],
      work: [t`$a=0.3$, $b=0.6$: $\left(\tfrac23,\tfrac13\right)$.`],
    },
    {
      ask: [t`What is the stationary distribution in the rating table of the last section?`],
      work: [
        t`All weight on default. It is absorbing: you can enter and never leave, so in the end everyone is there. The theorem does not apply, because the chain is not irreducible.`,
      ],
    },
    {
      ask: [
        t`A chain on $n$ states has columns that also add to one. Show that the uniform distribution is stationary.`,
      ],
      work: [t`$\sum_i\tfrac1np_{ij}=\tfrac1n$.`],
    },
    {
      ask: [
        'A king moves at random on an empty chessboard. Which kind of square does it visit most, and how much more often than a corner?',
      ],
      work: [
        t`On a graph with even chances $\pi_i$ is proportional to the number of moves from $i$. Middle squares have $8$ and corners $3$, so $\tfrac83$ times as often.`,
      ],
    },
    {
      ask: [t`Verify detailed balance for the Metropolis rule when $\pi_j<\pi_i$.`],
      work: [
        t`With proposal chance $q$: $\pi_i\,q\,\tfrac{\pi_j}{\pi_i}=q\pi_j$, and backwards $\pi_j\,q\cdot1$. Equal.`,
      ],
    },
  ],
};

const G = [
  [-0.05, 0.05],
  [0.2, -0.2],
] as const;

const generator: Section = {
  id: 'generator',
  title: 'Chains that move at any moment',
  plain:
    'Order books do not wait for the end of the day. In continuous time you describe a chain by its rates: how often it jumps from here to there. From the rates follow the chances for any length of time.',
  sources: [{ id: 'pishro-nik', at: '11.3' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Generator matrix',
      lines: [
        t`From state $i$ the chain waits an exponential time with rate $\lambda_i$, then jumps to $j$. Let $g_{ij}$ be the rate of jumps from $i$ to $j$, and $g_{ii}=-\sum_{j\ne i}g_{ij}=-\lambda_i$. Rows of $G=(g_{ij})$ add to zero.`,
        { tex: t`P(X_{t+h}=j\mid X_t=i)\approx g_{ij}\,h\quad(j\ne i,\ h\text{ small})` },
      ],
    },
    {
      kind: 'derive',
      id: 'kolmogorov',
      title: 'From rates to chances',
      steps: [
        {
          say: t`Let $P(t)$ be the table of chances over a time $t$. Over a short extra time $h$:`,
          tex: t`P(t+h)=P(t)\,P(h)\approx P(t)\,(I+hG)`,
        },
        {
          say: t`Subtract $P(t)$, divide by $h$, and let $h\to0$.`,
          tex: t`P'(t)=P(t)\,G`,
          ask: {
            prompt: 'What do you get?',
            options: [
              { tex: t`P'(t)=P(t)G` },
              { tex: t`P'(t)=G`, no: t`The rate of change depends on where the chain is by then.` },
              { tex: t`P'(t)=P(t)+G`, no: t`$P(t)\,hG$ is a product.` },
            ],
          },
        },
        {
          say: t`With $P(0)=I$ the solution looks as it would for numbers.`,
          tex: t`P(t)=e^{tG}=I+tG+\frac{t^2G^2}{2!}+\cdots`,
        },
        {
          say: t`In balance nothing changes.`,
          tex: t`\pi G=0`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: regimes with rates',
      ask: [
        t`Calm turns wild at rate $0.05$ a day and wild turns calm at rate $0.2$. How likely is it to be wild ten days after a calm start?`,
      ],
      work: [
        t`Balance: $\pi_w=\tfrac{0.05}{0.25}=0.2$. The gap fades like $e^{-(0.05+0.2)t}$: $0.2(1-e^{-2.5})=${f(flow(G, 10)[0]?.[1])}\%$.`,
      ],
    },
    { kind: 'head', title: 'A queue at the best price' },
    {
      kind: 'derive',
      id: 'queue',
      title: 'Birth and death',
      steps: [
        {
          say: t`Orders join at rate $\lambda$ and are removed at rate $\mu>\lambda$, one at a time. Let $\pi_n$ be the long-run chance of $n$ orders. The flow up from $n$ balances the flow down from $n+1$.`,
          tex: t`\pi_n\lambda=\pi_{n+1}\mu`,
        },
        {
          say: t`With $\rho=\tfrac\lambda\mu$ each state is $\rho$ times as likely as the one before. Make them add to one.`,
          tex: t`\pi_n=(1-\rho)\,\rho^n`,
          ask: {
            prompt: t`What is $\sum_{n\ge0}\rho^n$, for $\rho<1$?`,
            options: [
              { tex: t`\tfrac1{1-\rho}` },
              { tex: t`\tfrac\rho{1-\rho}`, no: t`That sum starts at $n=1$.` },
              { tex: t`1`, no: t`Only the first term is already $1$.` },
            ],
          },
        },
        {
          say: 'The mean length follows from the geometric distribution.',
          tex: t`L=\frac\rho{1-\rho}`,
        },
        {
          say: t`Little’s law links length, rate and time for any stable queue: $L=\lambda W$.`,
          tex: t`W=\frac L\lambda=\frac1{\mu-\lambda}`,
        },
      ],
    },
    { kind: 'widget', id: 'queue' },
    {
      kind: 'text',
      lines: [
        t`Look at $\tfrac1{\mu-\lambda}$. At $80\%$ load a system holds $4$ jobs on average, at $95\%$ it holds $19$. This is why an exchange or a matching engine that runs “almost full” stalls on a busy day. In a real order book each order can also be cancelled, so the removal rate grows with the length of the queue and long queues are held in check. Topic 17.4 uses such a book to find the chance that the next price move is up.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Orders arrive at $8$ a second and are handled at $10$ a second, both at random. Find the mean number in the system and the mean time.`,
      ],
      work: [t`$\rho=0.8$, $L=4$, $W=\tfrac12$ s.`],
    },
    {
      ask: [t`Both rates double. What happens to $L$ and $W$?`],
      work: [
        t`$L$ stays, $W$ halves. Two slow servers with separate queues are worse than one that is twice as fast.`,
      ],
    },
    {
      ask: [
        t`Your order is third in a queue. Trades take the front order at rate $2$ a minute, and each order ahead of you is cancelled at rate $0.5$ a minute. How long until you are filled, on average, if you do not cancel?`,
      ],
      work: [
        t`With $j$ ahead the queue moves at rate $2+0.5j$. $\tfrac1{2+1}+\tfrac1{2+0.5}+\tfrac12=0.333+0.4+0.5=1.23$ minutes.`,
      ],
    },
    {
      ask: [
        t`A borrower defaults at rate $h=2\%$ a year. Find the chance to survive $5$ years. What is the generator?`,
      ],
      work: [
        t`$e^{-0.1}=90.5\%$. $G=\begin{pmatrix}-0.02&0.02\\0&0\end{pmatrix}$. $h$ is the hazard rate of topic 14.8.`,
      ],
    },
    {
      ask: [
        t`Customers never wait: each of $n$ present leaves at rate $\mu$, and new ones come at rate $\lambda$. Find the long-run distribution.`,
      ],
      work: [
        t`$\pi_n\lambda=\pi_{n+1}(n+1)\mu$, so $\pi_n\propto\tfrac{(\lambda/\mu)^n}{n!}$: Poisson with mean $\tfrac\lambda\mu$.`,
      ],
    },
  ],
};

export const CHAINS: readonly Section[] = [chain, longRun];
export const RATES: readonly Section[] = [generator];

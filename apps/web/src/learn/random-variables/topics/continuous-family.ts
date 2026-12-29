/** 2.5 The continuous family: uniform and exponential, normal, gamma. */
import type { Section } from '../../course/types';
import { N } from '../maths';

const t = String.raw;
const f = (x: number, d = 3) => x.toFixed(d);

const exponential: Section = {
  id: 'exponential',
  title: 'Even spread, and memoryless waits',
  plain:
    'The uniform favours no place. The exponential is the wait for something that could happen at any moment, with no build-up. It is the only continuous wait that never ages.',
  sources: [{ id: 'pishro-nik', at: '4.2.1, 4.2.2' }],
  blocks: [
    {
      kind: 'result',
      title: 'Uniform on [a, b]',
      lines: [
        {
          tex: t`f(x)=\frac1{b-a},\qquad\E X=\frac{a+b}2,\qquad\operatorname{Var}X=\frac{(b-a)^2}{12}`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`The $12$ is worth remembering. Prices are rounded to a tick. If the rounding error is spread evenly over one tick $\delta$, its standard deviation is $\delta/\sqrt{12}\approx0.29\,\delta$.`,
      ],
    },
    { kind: 'head', title: 'The exponential wait' },
    {
      kind: 'derive',
      id: 'exponential',
      title: 'From tiny slices to a smooth wait',
      steps: [
        {
          say: t`Something happens at a steady rate of $\lambda$ per second. In a slice of length $dt$ it happens with chance about $\lambda\,dt$. Let $G(x)=P(T>x)$ be the chance of still waiting.`,
          tex: t`G(x+dx)=G(x)\,(1-\lambda\,dx)`,
        },
        {
          say: 'That is a differential equation.',
          tex: t`G'(x)=-\lambda\,G(x),\qquad G(0)=1`,
          ask: {
            prompt: t`Rearrange $G(x+dx)=G(x)-\lambda G(x)\,dx$.`,
            options: [
              { tex: t`G'(x)=-\lambda\,G(x)` },
              {
                tex: t`G'(x)=-\lambda`,
                no: t`Then the chance would fall in a straight line and go below zero. Only those still waiting can stop waiting.`,
              },
              {
                tex: t`G'(x)=\lambda\,(1-G(x))`,
                no: t`That describes growth of $1-G$ at the wrong rate. The change is in proportion to $G$ itself.`,
              },
            ],
          },
        },
        {
          say: 'Its solution falls by the same share in every second.',
          tex: t`P(T>x)=e^{-\lambda x}`,
        },
        {
          say: 'Differentiate the CDF for the density.',
          tex: t`f(x)=\lambda e^{-\lambda x},\qquad x\ge0`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Exponential',
      lines: [
        { tex: t`\E T=\frac1\lambda,\qquad\operatorname{Var}T=\frac1{\lambda^2}` },
        t`No memory: $P(T>s+t\mid T>s)=P(T>t)$, and no other continuous variable has this. If independent waits have rates $\lambda_1$ and $\lambda_2$, the first to finish has rate $\lambda_1+\lambda_2$, and it is number 1 with chance $\dfrac{\lambda_1}{\lambda_1+\lambda_2}$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: which quote goes first',
      ask: [
        t`Your bid is hit at rate $0.5$ per second and your offer at rate $0.3$, independently. How long until one is hit? What is the chance that it is the offer?`,
      ],
      work: [
        t`Together the rate is $0.8$, so $1.25$ seconds on average. The offer goes first with chance $\tfrac{0.3}{0.8}=0.375$.`,
        'The whole order book model of part 17 is built from this one example.',
      ],
    },
    {
      kind: 'example',
      title: 'Example: default intensity',
      ask: [
        t`A firm defaults at a steady rate of $2\%$ a year. What is the chance that it survives $5$ years? That it defaults in year $6$?`,
      ],
      work: [
        t`$e^{-0.1}=0.905$. In year six: $e^{-0.10}-e^{-0.12}=0.0179$. Credit traders quote exactly this rate, read from the price of default insurance.`,
      ],
    },
    { kind: 'widget', id: 'waits' },
  ],
  problems: [
    {
      ask: [t`Derive the variance of a uniform on $[0,1]$.`],
      work: [
        t`$\E[X^2]=\tfrac13$, so $\tfrac13-\tfrac14=\tfrac1{12}$. A width of $b-a$ multiplies it by $(b-a)^2$.`,
      ],
    },
    {
      ask: [
        t`Trades come at $4$ a minute. What is the chance that the next one takes more than $30$ seconds? What is the median wait?`,
      ],
      work: [
        t`$e^{-2}=0.135$. Median: $\tfrac{\ln2}4=0.173$ minutes, $10.4$ seconds, against a mean of $15$.`,
      ],
    },
    {
      ask: [
        t`Two clerks are busy, each with a service time that is exponential with the same rate. You are next in line. When one frees up you start. What is the chance that you are the last of the three to leave?`,
      ],
      work: [
        t`When you start, the other customer has no memory of how long they have been there. So you and they are in the same position: $\tfrac12$.`,
      ],
    },
    {
      ask: [
        t`Show that the minimum of independent exponentials with rates $\lambda$ and $\mu$ is exponential, and find $P(X<Y)$.`,
      ],
      work: [
        t`$P(\min>x)=e^{-\lambda x}e^{-\mu x}$. And`,
        {
          tex: t`P(X<Y)=\int_0^\infty\lambda e^{-\lambda x}e^{-\mu x}dx=\frac\lambda{\lambda+\mu}`,
        },
      ],
    },
    {
      ask: [
        t`Buses come with exponential gaps, $10$ minutes on average. You arrive at a random time. How long do you wait on average? How long, on average, is the gap you landed in?`,
      ],
      work: [
        t`You wait $10$ minutes, not $5$, because of no memory. By the same argument the last bus left $10$ minutes ago on average, so your gap is $20$ minutes. You are more likely to land in a long gap than in a short one.`,
      ],
    },
  ],
};

const normal: Section = {
  id: 'normal',
  title: 'The bell curve',
  plain:
    'Add many small independent pushes and you get the normal distribution, whatever each push looks like. Two numbers describe it completely: the centre and the width.',
  sources: [
    { id: 'pishro-nik', at: '4.2.3' },
    { id: 'deep-learning', at: '3.9.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Normal distribution',
      lines: [
        t`$Z\sim N(0,1)$ has density $\varphi(z)=\dfrac1{\sqrt{2\pi}}e^{-z^2/2}$. Its CDF is written $N(z)$ in finance, and $\Phi(z)$ elsewhere. There is no simple formula for it.`,
        t`$X=\mu+\sigma Z$ is $N(\mu,\sigma^2)$, with mean $\mu$ and variance $\sigma^2$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'root-two-pi',
      title: 'Where the square root of 2π comes from',
      steps: [
        {
          say: t`Call the area $I$. You cannot integrate $e^{-z^2/2}$ directly, but you can square the whole thing.`,
          tex: t`I=\int_{-\infty}^\infty e^{-x^2/2}dx,\qquad I^2=\iint e^{-(x^2+y^2)/2}\,dx\,dy`,
        },
        {
          say: t`$x^2+y^2$ is the squared distance from the centre. Go round in rings: a ring at distance $r$ with width $dr$ has area $2\pi r\,dr$.`,
          tex: t`I^2=\int_0^\infty e^{-r^2/2}\,2\pi r\,dr`,
          ask: {
            prompt: t`What is the area of a thin ring at distance $r$ with width $dr$?`,
            options: [
              { tex: t`2\pi r\,dr` },
              {
                tex: t`\pi r^2\,dr`,
                no: t`$\pi r^2$ is the area of the whole disc. A ring is its edge times its width.`,
              },
              { tex: t`2\pi\,dr`, no: 'The ring gets longer as it moves out.' },
            ],
          },
        },
        {
          say: t`The extra $r$ is just what was missing: $re^{-r^2/2}$ is the slope of $-e^{-r^2/2}$.`,
          tex: t`I^2=2\pi\Big[-e^{-r^2/2}\Big]_0^\infty=2\pi\;\Rightarrow\;I=\sqrt{2\pi}`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'How to use it',
      lines: [
        t`Measure everything in standard deviations: if $X\sim N(\mu,\sigma^2)$ then $P(X\le x)=N\!\left(\dfrac{x-\mu}\sigma\right)$, and $N(-z)=1-N(z)$.`,
        t`Within one, two and three $\sigma$ of the mean: $${f(100 * (2 * N(1) - 1), 1)}\%$, $${f(100 * (2 * N(2) - 1), 1)}\%$, $${f(100 * (2 * N(3) - 1), 1)}\%$. One-sided $5\%$: $1.645$. One-sided $1\%$: $2.326$.`,
        t`Independent normals add to a normal: $N(\mu_1,\sigma_1^2)+N(\mu_2,\sigma_2^2)=N(\mu_1+\mu_2,\sigma_1^2+\sigma_2^2)$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a bad day',
      ask: [
        t`A book’s daily profit is normal with mean $1$ lakh and $\sigma=4$ lakh. How often does it lose more than $6$ lakh? What loss is beaten on $1\%$ of days?`,
      ],
      work: [
        t`$\dfrac{-6-1}4=-1.75$, and $N(-1.75)=${f(N(-1.75), 3)}$: one day in $25$.`,
        t`$1-2.326\times4=-8.3$. On one day in a hundred it loses more than $8.3$ lakh.`,
      ],
    },
    { kind: 'widget', id: 'bell' },
    {
      kind: 'care',
      title: 'Real tails are fatter',
      lines: [
        t`Under a normal, a day of five $\sigma$ down comes once in $${(1 / N(-5) / 252 / 1000).toFixed(0)}{,}000$ years of trading. Real markets deliver one every few years. Use the bell for ordinary days and never for the worst ones. Topic 4.5 shows what goes wrong.`,
      ],
    },
    {
      kind: 'result',
      title: 'Two facts you will need for options',
      lines: [
        { tex: t`\varphi'(z)=-z\,\varphi(z),\qquad\E\big[e^{sZ}\big]=e^{s^2/2}` },
        t`For the second, complete the square: $sz-\tfrac{z^2}2=\tfrac{s^2}2-\tfrac{(z-s)^2}2$. What is left is a bell centred at $s$, whose area is $1$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Heights are $N(170,8^2)$. What share is above $186$? Between $162$ and $178$?`],
      work: [t`Two $\sigma$ up: $2.3\%$. Within one: $68.3\%$.`],
    },
    {
      ask: [t`Show that $\operatorname{Var}Z=1$.`],
      hint: t`Integrate by parts, using $\varphi'(z)=-z\varphi(z)$.`,
      work: [
        t`$\int z^2\varphi\,dz=-\int z\,\varphi'(z)\,dz=\int\varphi\,dz=1$, since $z\varphi(z)\to0$ at both ends.`,
      ],
    },
    {
      ask: [
        t`Two independent traders make $N(2,3^2)$ and $N(1,4^2)$. What is the chance that the second does better?`,
      ],
      work: [
        t`The difference is $N(1,25)$. $P(D<0)=N(-0.2)=${f(N(-0.2))}$. Being better on average is a long way from winning every day.`,
      ],
    },
    {
      ask: [
        t`Find $\E|Z|$. A trader uses the rule that a day’s typical move is $0.8\sigma$. Where does it come from?`,
      ],
      work: [
        t`$2\int_0^\infty z\varphi(z)\,dz=2\varphi(0)=\sqrt{2/\pi}=0.798$. The mean size of a move is $0.8\sigma$. And a call at the money, with no interest, costs half of that: $0.4\,\sigma S\sqrt T$.`,
      ],
    },
    {
      ask: [t`Find $\E[\max(X-K,0)]$ for $X\sim N(\mu,\sigma^2)$.`],
      hint: t`Put $d=(\mu-K)/\sigma$.`,
      work: [
        t`$\int_{-d}^\infty(\mu-K+\sigma z)\varphi(z)\,dz$, so`,
        { tex: t`\E[\max(X-K,0)]=(\mu-K)\,N(d)+\sigma\,\varphi(d)` },
        'This is Bachelier’s option formula of 1900, older than Black–Scholes by 73 years.',
      ],
    },
  ],
};

const gamma: Section = {
  id: 'gamma',
  title: 'The gamma, and its relatives',
  plain:
    'Wait for several events instead of one and you get the gamma. It also describes sums of squares, and so it turns up wherever a variance is measured from data.',
  sources: [{ id: 'pishro-nik', at: '4.2.4' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Gamma function',
      lines: [
        { tex: t`\Gamma(a)=\int_0^\infty x^{a-1}e^{-x}\,dx,\qquad a>0` },
        t`Integrating by parts gives $\Gamma(a+1)=a\,\Gamma(a)$, so $\Gamma(n)=(n-1)!$ for whole $n$. It fills in the factorial between whole numbers, and $\Gamma(\tfrac12)=\sqrt\pi$.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Gamma distribution',
      lines: [
        t`With shape $a$ and rate $\lambda$,`,
        {
          tex: t`f(x)=\frac{\lambda^a x^{a-1}e^{-\lambda x}}{\Gamma(a)},\qquad\E X=\frac a\lambda,\qquad\operatorname{Var}X=\frac a{\lambda^2}`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'gamma-wait',
      title: 'Waiting for the n-th trade',
      steps: [
        {
          say: t`Trades come at rate $\lambda$, and $T_n$ is the time of trade $n$. If it has not come by time $x$, there were at most $n-1$ trades.`,
          tex: t`P(T_n>x)=\sum_{k=0}^{n-1}e^{-\lambda x}\frac{(\lambda x)^k}{k!}`,
          ask: {
            prompt: t`What does $T_n>x$ say about the number of trades by time $x$?`,
            options: [
              { tex: t`\text{at most }n-1` },
              { tex: t`\text{exactly }n-1`, no: 'It could also be fewer.' },
              { tex: t`\text{at least }n`, no: t`Then trade $n$ would already have come.` },
            ],
          },
        },
        {
          say: t`Take minus the derivative. Each term cancels with the next, and only one survives.`,
          tex: t`f(x)=\lambda e^{-\lambda x}\frac{(\lambda x)^{n-1}}{(n-1)!}`,
          why: t`The derivative of term $k$ is $-\lambda e^{-\lambda x}\tfrac{(\lambda x)^k}{k!}+\lambda e^{-\lambda x}\tfrac{(\lambda x)^{k-1}}{(k-1)!}$. Add over $k$ and everything goes in pairs, except the first part of the last term.`,
        },
        {
          say: t`That is a gamma with shape $n$ and rate $\lambda$: a sum of $n$ independent exponential waits.`,
          tex: t`\E T_n=\frac n\lambda,\qquad\operatorname{Var}T_n=\frac n{\lambda^2}`,
        },
      ],
    },
    { kind: 'widget', id: 'gamma' },
    { kind: 'head', title: 'Sums of squares' },
    {
      kind: 'result',
      title: 'Chi-squared and Student’s t',
      lines: [
        t`If $Z_1,\dots,Z_n$ are independent $N(0,1)$, then $Q=Z_1^2+\cdots+Z_n^2$ is chi-squared with $n$ degrees of freedom. It is a gamma with shape $\tfrac n2$ and rate $\tfrac12$, so $\E Q=n$ and $\operatorname{Var}Q=2n$.`,
        t`$T=\dfrac Z{\sqrt{Q/n}}$, with $Z$ independent of $Q$, has Student’s $t$ distribution. Its tails fall like $|x|^{-n-1}$, far slower than a bell’s.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: how well can you measure volatility?',
      ask: [
        t`You have $21$ daily returns, normal with mean zero and true volatility $\sigma$. How far off is your estimate of the variance, typically?`,
      ],
      work: [
        t`$\hat\sigma^2=\tfrac{\sigma^2}{21}Q$ with $Q$ chi-squared, $21$ degrees. Its standard deviation is $\tfrac{\sqrt{42}}{21}\sigma^2\approx0.31\,\sigma^2$.`,
        t`So the variance is off by about $31\%$ and the volatility by about half that, $15\%$. A “20” from a month of data could easily be 17 or 23. No cleverness with the same $21$ numbers gets round it.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: fat tails from a moving variance',
      ask: ['Why would a t distribution appear in returns?'],
      work: [
        t`Draw today’s variance at random, then draw a normal with that variance. Calm days pile up in the middle and wild days fill the tails. If one over the variance is gamma, the mix is exactly a Student $t$. Daily share returns look like a $t$ with about $3$ to $5$ degrees of freedom.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find $\int_0^\infty x^4e^{-2x}\,dx$ without integrating by parts.`],
      work: [
        t`It is a gamma density without its constant: $\dfrac{\Gamma(5)}{2^5}=\dfrac{24}{32}=\tfrac34$.`,
      ],
    },
    {
      ask: [
        t`Trades come at $3$ a second. Find the mean and standard deviation of the time until the $12$th.`,
      ],
      work: [t`$\tfrac{12}3=4$ seconds and $\tfrac{\sqrt{12}}3=1.15$ seconds.`],
    },
    {
      ask: [t`Show that $Z^2$ has density $\dfrac1{\sqrt{2\pi y}}e^{-y/2}$, and name it.`],
      work: [
        t`Two values $\pm\sqrt y$ lead to $y$, each with slope of size $2\sqrt y$: $2\cdot\dfrac{\varphi(\sqrt y)}{2\sqrt y}$. This is a gamma with shape $\tfrac12$ and rate $\tfrac12$, chi-squared with one degree. Its constant shows that $\Gamma(\tfrac12)=\sqrt\pi$.`,
      ],
    },
    {
      ask: [t`Derive $\E X=a/\lambda$ for the gamma from $\Gamma(a+1)=a\Gamma(a)$.`],
      work: [
        {
          tex: t`\int_0^\infty x\,\frac{\lambda^ax^{a-1}e^{-\lambda x}}{\Gamma(a)}dx=\frac1\lambda\cdot\frac{\Gamma(a+1)}{\Gamma(a)}=\frac a\lambda`,
        },
      ],
    },
    {
      ask: [t`How many days of data do you need to know volatility to within about $5\%$?`],
      work: [
        t`The relative error of the variance is $\sqrt{2/n}$ and of the volatility about half, $\tfrac1{\sqrt{2n}}$. Set it to $0.05$: $n=200$ days. By then the volatility has probably changed. This tug of war is the subject of topic 12.1.`,
      ],
    },
  ],
};

export const CONTINUOUS_FAMILY: readonly Section[] = [exponential, normal, gamma];

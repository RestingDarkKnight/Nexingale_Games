/** 2.6 The lognormal: prices that multiply, average against typical, and the payoff of a call. */
import type { Section } from '../../course/types';
import { averageCall, endsAbove, meanPrice, medianPrice } from '../maths';

const t = String.raw;
const A = { s: 100, mu: 0.1, vol: 0.3, t: 1 } as const;
const LONG = { ...A, t: 20 } as const;
const f = (x: number, d = 2) => x.toFixed(d);

const product: Section = {
  id: 'lognormal',
  title: 'Prices multiply',
  plain:
    'A share that falls 10% and then rises 10% is not back where it started. Prices change by factors, so it is their logarithm that adds up. If the log is a bell curve, the price itself is lognormal: never negative, and with a long tail upwards.',
  sources: [
    { id: 'hull', at: '15.1' },
    { id: 'pishro-nik', at: '4.2.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Log return',
      lines: [
        t`From $S_0$ to $S_t$ the log return is $\ln\dfrac{S_t}{S_0}$. Over several periods log returns add: $\ln\dfrac{S_2}{S_0}=\ln\dfrac{S_1}{S_0}+\ln\dfrac{S_2}{S_1}$. For small moves it is close to the simple return: $\ln(1+r)\approx r-\tfrac{r^2}2$.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Lognormal distribution',
      lines: [
        t`$Y$ is lognormal if $\ln Y$ is normal: $Y=e^{m+sZ}$ with $Z\sim N(0,1)$. Note that $m$ and $s$ belong to $\ln Y$. They are not the mean and standard deviation of $Y$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'lognormal-density',
      title: 'Density and mean',
      steps: [
        {
          say: t`Change variables with $h(y)=\ln y$, so $h'(y)=\tfrac1y$.`,
          tex: t`f(y)=\frac1{y\,s\sqrt{2\pi}}\exp\left(-\frac{(\ln y-m)^2}{2s^2}\right),\quad y>0`,
          ask: {
            prompt: t`Which factor does the change of variable bring in?`,
            options: [
              { tex: t`\dfrac1y` },
              {
                tex: t`y`,
                no: t`The exponential stretches the line by $y$, so the density goes down by $y$.`,
              },
              { tex: t`\ln y`, no: t`You need the slope of $\ln y$, not $\ln y$.` },
            ],
          },
        },
        {
          say: t`For the mean, use $\E[e^{sZ}]=e^{s^2/2}$ from topic 2.5.`,
          tex: t`\E Y=e^m\,\E[e^{sZ}]=e^{m+s^2/2}`,
        },
        {
          say: t`For the square, $Y^2=e^{2m+2sZ}$ is lognormal too.`,
          tex: t`\E[Y^2]=e^{2m+2s^2}`,
          ask: {
            prompt: t`Put $2s$ in place of $s$. What is $\E[e^{2sZ}]$?`,
            options: [
              { tex: t`e^{2s^2}` },
              { tex: t`e^{s^2}`, no: t`$(2s)^2/2=2s^2$.` },
              { tex: t`e^{4s^2}`, no: t`Do not forget to divide $(2s)^2$ by $2$.` },
            ],
          },
        },
        {
          say: 'Subtract the squared mean.',
          tex: t`\operatorname{Var}Y=e^{2m+s^2}\left(e^{s^2}-1\right)`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Three middles',
      lines: [
        t`For $Y=e^{m+sZ}$: the most common value is $e^{m-s^2}$, the median is $e^m$ and the mean is $e^{m+s^2/2}$, always in this order. Products and powers of independent lognormals are lognormal. Sums are not.`,
      ],
    },
    { kind: 'widget', id: 'lognormal' },
  ],
  problems: [
    {
      ask: [t`A price falls $20\%$. What rise brings it back? What are the two log returns?`],
      work: [
        t`$25\%$. The logs are $\ln0.8=-0.223$ and $\ln1.25=+0.223$. In logs a round trip is symmetric.`,
      ],
    },
    {
      ask: [t`$\ln Y\sim N(0,0.5^2)$. Find the median, the mean and $P(Y>2)$.`],
      work: [
        t`Median $1$. Mean $e^{0.125}=1.133$. $P(Y>2)=P(Z>\tfrac{0.693}{0.5})=P(Z>1.386)=0.083$.`,
      ],
    },
    {
      ask: [t`Show that the most common value of a lognormal is $e^{m-s^2}$.`],
      hint: 'Maximise the log of the density.',
      work: [
        t`$\ln f=-\ln y-\tfrac{(\ln y-m)^2}{2s^2}+c$. Its slope is $-\tfrac1y\left(1+\tfrac{\ln y-m}{s^2}\right)$, zero at $\ln y=m-s^2$.`,
      ],
    },
    {
      ask: [
        t`You measure a lognormal price with mean $100$ and standard deviation $30$. Find $s$ and $m$.`,
      ],
      work: [t`$e^{s^2}-1=0.09$, so $s=\sqrt{\ln1.09}=0.294$. $m=\ln100-\tfrac{s^2}2=4.562$.`],
    },
    {
      ask: [
        t`Why is the sum of two lognormal prices not lognormal, and why does it matter for an index?`,
      ],
      work: [
        t`There is no rule that turns $\ln(e^A+e^B)$ into a normal. An index is a sum of prices, so if each share is lognormal the index is not. In practice people use a lognormal for each and accept that the two do not quite fit.`,
      ],
    },
  ],
};

const share: Section = {
  id: 'share-price',
  title: 'A share price in one line',
  plain:
    'Give a share an average growth and a volatility, and you can say where it will be: its average, its typical value, and the chance that it ends above any level. The average and the typical drift apart, and volatility is the reason.',
  sources: [
    { id: 'hull', at: '15.1 to 15.3' },
    { id: 'oosterlee', at: 'ch. 2' },
  ],
  blocks: [
    {
      kind: 'result',
      title: 'The model',
      lines: [
        {
          tex: t`S_T=S_0\exp\left(\left(\mu-\tfrac{\sigma^2}2\right)T+\sigma\sqrt T\,Z\right),\qquad Z\sim N(0,1)`,
        },
        t`$\mu$ is the growth of the average, since $\E S_T=S_0e^{\mu T}$. $\sigma$ is the volatility per year. Part 8 shows where the model comes from.`,
      ],
    },
    {
      kind: 'derive',
      id: 'drag',
      title: 'Where the half comes from',
      steps: [
        {
          say: t`We want $\E S_T=S_0e^{\mu T}$. Try a log with an unknown mean $a$ per year.`,
          tex: t`S_T=S_0\,e^{aT+\sigma\sqrt TZ}`,
        },
        {
          say: t`Take the mean, with $s=\sigma\sqrt T$.`,
          tex: t`\E S_T=S_0\,e^{aT+\sigma^2T/2}`,
          ask: {
            prompt: t`What is $\E\big[e^{\sigma\sqrt TZ}\big]$?`,
            options: [
              { tex: t`e^{\sigma^2T/2}` },
              {
                tex: t`1`,
                no: t`$\E Z=0$, but the exponential is convex, so its mean is above $e^0$. Jensen again.`,
              },
              { tex: t`e^{\sigma\sqrt T}`, no: t`$s=\sigma\sqrt T$ goes in as $s^2/2$.` },
            ],
          },
        },
        { say: 'Match the exponents.', tex: t`a=\mu-\tfrac{\sigma^2}2` },
        {
          say: 'So the typical path grows more slowly than the average one. The gap is called the volatility drag.',
          tex: t`\text{median}=S_0\,e^{(\mu-\sigma^2/2)T}`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: ten per cent a year',
      ask: [
        t`$S_0=100$, $\mu=10\%$, $\sigma=30\%$. Find the mean, the median and the chance of a loss after $1$ year and after $20$.`,
      ],
      work: [
        t`One year: mean $${f(meanPrice(A), 1)}$, median $${f(medianPrice(A), 1)}$, loss with chance $${f(1 - endsAbove(A, 100))}$.`,
        t`Twenty years: mean $${f(meanPrice(LONG), 0)}$, median $${f(medianPrice(LONG), 0)}$, loss with chance $${f(1 - endsAbove(LONG, 100))}$.`,
        'After twenty years the average is about two and a half times the typical result. Most investors get less than the average, and a few get far more.',
      ],
    },
    { kind: 'widget', id: 'share' },
    {
      kind: 'result',
      title: 'The chance to end above a level',
      lines: [
        {
          tex: t`P(S_T>K)=N(d),\quad d=\frac{\ln(S_0/K)+\left(\mu-\frac{\sigma^2}2\right)T}{\sigma\sqrt T}`,
        },
        t`$d$ counts how many standard deviations the typical log price lies above $\ln K$. With the interest rate in place of $\mu$ this is the famous $d_2$.`,
      ],
    },
    {
      kind: 'care',
      title: 'Leverage and drag',
      lines: [
        t`Borrow to double your position and both numbers change: average growth rises to about $2\mu-r$, but the drag becomes $\tfrac{(2\sigma)^2}2$, four times as large. Beyond some point more leverage makes the typical result worse while the average keeps getting better. Funds that promise twice the daily index suffer from exactly this.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$S_0=50$, $\mu=8\%$, $\sigma=20\%$. Find a range that holds $S_T$ after half a year with chance $95\%$.`,
      ],
      work: [
        t`$\ln S_T\sim N(\ln50+0.06\times0.5,\;0.2^2\times0.5)$, mean $3.942$ and $s=0.1414$. So $3.942\pm1.96\times0.1414$, which is from $${f(Math.exp(Math.log(50) + 0.03 - 1.96 * 0.2 * Math.SQRT1_2), 1)}$ to $${f(Math.exp(Math.log(50) + 0.03 + 1.96 * 0.2 * Math.SQRT1_2), 1)}$. It is not centred on $50$.`,
      ],
    },
    {
      ask: [
        t`A fund’s yearly returns are $+50\%$ and $-30\%$ in turn. What is the average return? What do you earn per year?`,
      ],
      work: [
        t`Average $+10\%$. But $\sqrt{1.5\times0.7}-1=+2.5\%$ a year. Ask any fund for its compound return.`,
      ],
    },
    {
      ask: [t`For which $\mu$ does a share with $\sigma=40\%$ have a typical growth of zero?`],
      work: [
        t`$\mu=\tfrac{0.16}2=8\%$. Its average grows at $8\%$ a year while the typical holder gets nowhere.`,
      ],
    },
    {
      ask: [
        t`With $\mu=10\%$ and $\sigma=30\%$, how long until the chance of a loss is below $10\%$?`,
      ],
      work: [
        t`Need $\tfrac{0.055T}{0.3\sqrt T}\ge1.2816$, so $\sqrt T\ge6.99$ and $T\approx49$ years. “Shares always win in the long run” takes a longer run than most people have.`,
      ],
    },
    {
      ask: [
        t`Find the leverage $L$ that makes the typical growth $r+L(\mu-r)-\tfrac{L^2\sigma^2}2$ largest.`,
      ],
      work: [
        t`$L=\dfrac{\mu-r}{\sigma^2}$. With $\mu-r=5\%$ and $\sigma=20\%$ that is $1.25$. This is the Kelly rule, and topic 14.12 is about when not to follow it.`,
      ],
    },
  ],
};

const call: Section = {
  id: 'average-payoff',
  title: 'The average payoff of a call',
  plain:
    'Put everything in this part together and you can work out what a call option pays on average. The answer has the exact shape of the Black–Scholes formula. Only one small thing is missing.',
  sources: [
    { id: 'hull', at: '15.8' },
    { id: 'black-scholes', at: 'the valuation formula' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'partial',
      title: 'Two integrals',
      steps: [
        {
          say: t`Write $S_T=e^{m+sZ}$. The call pays when $S_T>K$, which means $Z>-d_2$.`,
          tex: t`d_2=\frac{m-\ln K}s`,
        },
        {
          say: 'Split the payoff into what you receive and what you pay.',
          tex: t`\begin{aligned}\E[\max(S_T-K,0)]=\;&\E\big[S_T\mathbf 1_{\{S_T>K\}}\big]\\&-K\,P(S_T>K)\end{aligned}`,
        },
        { say: 'The second piece is easy.', tex: t`P(S_T>K)=P(Z>-d_2)=N(d_2)` },
        {
          say: 'For the first, complete the square inside the integral.',
          tex: t`\int_{-d_2}^\infty e^{m+sz}\varphi(z)\,dz=e^{m+s^2/2}\int_{-d_2}^\infty\varphi(z-s)\,dz`,
          ask: {
            prompt: t`Rewrite $e^{sz}\varphi(z)$.`,
            options: [
              { tex: t`e^{s^2/2}\,\varphi(z-s)` },
              {
                tex: t`e^{s^2/2}\,\varphi(z+s)`,
                no: t`$sz-\tfrac{z^2}2=\tfrac{s^2}2-\tfrac{(z-s)^2}2$. The bell moves right, towards high prices.`,
              },
              {
                tex: t`\varphi(z-s)`,
                no: t`Expand $(z-s)^2$ and you will find an $s^2$ left over.`,
              },
            ],
          },
        },
        {
          say: t`Shift the variable by $s$. The lower limit becomes $-(d_2+s)$.`,
          tex: t`\E\big[S_T\mathbf 1_{\{S_T>K\}}\big]=\E[S_T]\,N(d_1),\qquad d_1=d_2+s`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Average payoff of a call',
      lines: [
        { tex: t`\E[\max(S_T-K,0)]=\E[S_T]\,N(d_1)-K\,N(d_2)` },
        { tex: t`d_{1,2}=\frac{\ln(\E[S_T]/K)\pm\frac12\sigma^2T}{\sigma\sqrt T}` },
      ],
    },
    {
      kind: 'example',
      title: 'Example: put numbers in',
      ask: [
        t`$S_0=100$, $K=100$, $T=1$, $\sigma=20\%$. What does the call pay on average if $\mu=5\%$? If $\mu=12\%$?`,
      ],
      work: [
        t`$\mu=5\%$: $${f(averageCall({ s: 100, mu: 0.05, vol: 0.2, t: 1 }, 100))}$. $\mu=12\%$: $${f(averageCall({ s: 100, mu: 0.12, vol: 0.2, t: 1 }, 100))}$.`,
        t`Discount the first at $5\%$ and you get $${f(averageCall({ s: 100, mu: 0.05, vol: 0.2, t: 1 }, 100) * Math.exp(-0.05))}$, the Black–Scholes price.`,
      ],
    },
    { kind: 'widget', id: 'average-payoff' },
    {
      kind: 'care',
      title: 'The missing piece',
      lines: [
        t`This is an average, not yet a price. Nobody knows $\mu$, and two people with different $\mu$ would get different answers. The great discovery of 1973 is that the price does not depend on $\mu$ at all. You may use the interest rate in its place, because the option can be hedged. The Black–Scholes course, topic 10.4, proves it. Everything else in the formula, you have just derived.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find the average payoff of a put, $\E[\max(K-S_T,0)]$, without a new integral.`],
      work: [
        t`$\max(S-K,0)-\max(K-S,0)=S-K$. Take means:`,
        {
          tex: t`\begin{aligned}\E[\text{put}]&=\E[\text{call}]-\E[S_T]+K\\&=K\,N(-d_2)-\E[S_T]\,N(-d_1)\end{aligned}`,
        },
      ],
    },
    {
      ask: [
        t`A digital option pays $1$ if $S_T>K$. What is its average payoff? How does it follow from the call?`,
      ],
      work: [
        t`$N(d_2)$. It is also $-\tfrac{\partial}{\partial K}\E[\max(S_T-K,0)]$, as in topic 2.4.`,
      ],
    },
    {
      ask: [t`What are $\E[S_T\mid S_T>K]$ and the average payoff given that the call pays?`],
      work: [t`$\E[S_T]\dfrac{N(d_1)}{N(d_2)}$, which is above $K$. Take away $K$ for the payoff.`],
    },
    {
      ask: [t`Check the formula as $\sigma\to0$, for $\E S_T>K$ and for $\E S_T<K$.`],
      work: [
        t`If $\E S_T>K$ both $d$’s go to $+\infty$ and the result is $\E S_T-K$. If below, both go to $-\infty$ and it is $0$. With no doubt left, the payoff is just the payoff.`,
      ],
    },
    {
      ask: [
        t`At the money, with $\E S_T=K$ and small $s=\sigma\sqrt T$, show that the average payoff is about $0.4\,K\,s$.`,
      ],
      work: [
        t`$d_{1,2}=\pm\tfrac s2$, so it is $K\left[N(\tfrac s2)-N(-\tfrac s2)\right]\approx K\,s\,\varphi(0)=0.399\,K\,s$. For $K=100$, $\sigma=20\%$ and one year: $8.0$. The exact value is $7.97$.`,
      ],
    },
  ],
};

export const LOGNORMAL: readonly Section[] = [product, share, call];

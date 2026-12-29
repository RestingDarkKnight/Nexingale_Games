/** Part 2, Check: the same price by a different road, then by brute force. */
import type { Section } from '../../course/types';
import { EX, N, callAt, solve } from '../maths';

const t = String.raw;
const f = (x: number, d = 4) => x.toFixed(d).replace('-', '−');
const m = (x: number, d = 4) => x.toFixed(d);
const P = solve(EX);
const MU = 0.12;
const realChance = N((Math.log(EX.s / EX.k) + (MU - EX.vol ** 2 / 2) * EX.t) / EX.vol);
/** Discounted average payoff if you wrongly keep the real growth rate. */
const naive = Math.exp((MU - EX.r) * EX.t) * callAt({ ...EX, r: MU });
/** Variance of the discounted payoff, from E[(S−K)²; S>K]. */
const second =
  Math.exp(-2 * EX.r) *
  (EX.s ** 2 * Math.exp((2 * EX.r + EX.vol ** 2) * EX.t) * N(P.d1 + EX.vol) -
    2 * EX.k * EX.s * Math.exp(EX.r) * N(P.d1) +
    EX.k ** 2 * N(P.d2));
export const PAYOFF_SD = Math.sqrt(second - P.call ** 2);

const average: Section = {
  id: 'average',
  title: 'The price as an average',
  plain:
    'There is a second road to the same number, with no heat equation. Pretend every share grows at the bank’s rate, average the payoff, and discount it. The pretence sounds like cheating. This section shows why it is exact.',
  sources: [
    { id: 'hull', at: '13.2, 15.7, appendix to ch. 15' },
    { id: 'oosterlee', at: '3.1.3, 3.2, 7.2.3' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Look again at the Black–Scholes equation. The share’s real growth rate $\mu$ is not in it. So the answer is the same in every world, including an imaginary one where $\mu=r$. In that world the arithmetic is easy.`,
      ],
    },
    {
      kind: 'definition',
      term: 'The risk-neutral world',
      lines: [
        t`The imaginary world where every asset grows on average at the bank’s rate. Averages taken there are written $\E^{\Q}$. The real world is $\P$.`,
        { tex: t`\d S=rS\,\d t+\sigma S\,\d W^{\Q}` },
      ],
    },
    {
      kind: 'derive',
      id: 'feynman-kac',
      title: 'From the equation to an average',
      steps: [
        {
          say: t`Let $V$ solve the Black–Scholes equation. Follow its discounted value in the risk-neutral world.`,
          tex: t`Y_t=e^{-rt}\,V(S_t,t)`,
        },
        {
          say: t`Apply Itô’s lemma, with $r$ in place of $\mu$.`,
          tex: t`\d Y=e^{-rt}\left(V_t+rSV_S+\tfrac12\sigma^2S^2V_{SS}-rV\right)\d t+e^{-rt}\sigma SV_S\,\d W^{\Q}`,
        },
        {
          say: 'The bracket is the Black–Scholes equation itself, so it is zero.',
          tex: t`\d Y=e^{-rt}\sigma SV_S\,\d W^{\Q}`,
          ask: {
            prompt: t`$V$ solves the Black–Scholes equation. What is left of $\d Y$?`,
            options: [
              { tex: t`e^{-rt}\sigma SV_S\,\d W^{\Q}` },
              {
                tex: '0',
                no: t`Only the $\d t$ part vanishes. The discounted price still moves at random.`,
              },
              {
                tex: t`-rY\,\d t+e^{-rt}\sigma SV_S\,\d W^{\Q}`,
                no: t`The discounting term $-rV$ is already inside the bracket.`,
              },
            ],
          },
        },
        {
          say: t`$Y$ has no drift. Its average tomorrow is its value today: it is a martingale, a fair game.`,
          tex: t`Y_t=\E^{\Q}\left[\,Y_T\mid S_t=S\,\right]`,
          why: t`Each $\d W$ has mean zero and is independent of everything before it, so every small step adds zero on average.`,
        },
        {
          say: t`Put $V(S_T,T)=\max(S_T-K,0)$ in, and multiply by $e^{rt}$.`,
          tex: t`C=e^{-r(T-t)}\,\E^{\Q}\left[\max(S_T-K,0)\right]`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Risk-neutral pricing',
      lines: [
        { tex: t`\text{price}=e^{-r(T-t)}\;\E^{\Q}\left[\text{payoff}\right]` },
        'It works for any payoff at expiry, not only calls. This link between equations and averages is the Feynman–Kac theorem.',
      ],
    },
    {
      kind: 'derive',
      id: 'direct',
      title: 'The formula again, by averaging',
      steps: [
        {
          say: t`From section 3 with $\mu=r$ and $\theta=T-t$:`,
          tex: t`S_T=S\,e^{(r-\frac12\sigma^2)\theta+\sigma\sqrt\theta\,Z}`,
        },
        {
          say: t`When does the call pay? Solve $S_T>K$ for $Z$.`,
          tex: t`Z>-\frac{\ln(S/K)+(r-\frac12\sigma^2)\theta}{\sigma\sqrt\theta}=-d_2`,
          ask: {
            prompt: t`The call pays when $S_T>K$. For which $Z$ is that?`,
            options: [
              { tex: t`Z>-d_2` },
              {
                tex: t`Z>d_2`,
                no: t`A share far above the strike has a large $d_2$. It should pay for almost every $Z$, not almost none.`,
              },
              {
                tex: t`Z>-d_1`,
                no: t`The exponent has $r-\tfrac12\sigma^2$, which is the $d_2$ combination.`,
              },
            ],
          },
        },
        {
          say: 'Split the average into a share part and a strike part. The strike part is a plain probability.',
          tex: t`C=e^{-r\theta}\,\E^{\Q}\!\left[S_T\,;\,Z>-d_2\right]-Ke^{-r\theta}\underbrace{\Q(Z>-d_2)}_{N(d_2)}`,
        },
        {
          say: 'For the share part, complete the square once.',
          tex: t`e^{-r\theta}\,\E^{\Q}\!\left[S_T\,;\,Z>-d_2\right]=S\int_{-d_2}^{\infty}\frac{e^{-\frac12(z-\sigma\sqrt\theta)^2}}{\sqrt{2\pi}}\,\d z`,
          why: t`The exponent is $-\tfrac12\sigma^2\theta+\sigma\sqrt\theta z-\tfrac12z^2=-\tfrac12(z-\sigma\sqrt\theta)^2$.`,
        },
        {
          say: t`Shift by $\sigma\sqrt\theta$. The lower limit becomes $-d_2-\sigma\sqrt\theta=-d_1$.`,
          tex: t`=S\,N(d_1)`,
          ask: {
            prompt: t`Shift $z$ by $\sigma\sqrt\theta$. What is the integral?`,
            options: [
              { tex: t`N(d_2+\sigma\sqrt\theta)=N(d_1)` },
              { tex: t`N(d_2)`, no: 'The limit moves when you shift the variable.' },
              {
                tex: t`N(d_2-\sigma\sqrt\theta)`,
                no: t`The new variable is $z-\sigma\sqrt\theta$, so the lower limit goes down to $-d_2-\sigma\sqrt\theta$.`,
              },
            ],
          },
        },
        {
          say: 'The same formula, by a completely different road.',
          tex: t`C=S\,N(d_1)-Ke^{-r\theta}N(d_2)`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Now the two terms have a meaning. $N(d_2)$ is the risk-neutral chance that the option is used. $S\,N(d_1)$ is today’s value of receiving the share only if it is.`,
      ],
    },
    { kind: 'head', title: 'Why the pretence is allowed' },
    {
      kind: 'text',
      lines: [
        t`The two worlds contain the same possible futures. Only their weights differ. Let $\lambda=(\mu-r)/\sigma$, the reward per unit of risk, and give each real-world future $Z$ the weight`,
        { tex: t`L=e^{-\lambda\sqrt\theta\,Z-\frac12\lambda^2\theta}.` },
      ],
    },
    {
      kind: 'derive',
      id: 'girsanov',
      title: 'Moving between worlds',
      steps: [
        {
          say: t`Multiply the normal density by $L$ and complete the square.`,
          tex: t`\varphi(z)\,e^{-\lambda\sqrt\theta z-\frac12\lambda^2\theta}=\varphi\!\left(z+\lambda\sqrt\theta\right)`,
        },
        {
          say: t`So under the new weights $Z^{\Q}=Z+\lambda\sqrt\theta$ is standard normal. Put it into the real-world price.`,
          tex: t`(\mu-\tfrac12\sigma^2)\theta+\sigma\sqrt\theta\,Z=(r-\tfrac12\sigma^2)\theta+\sigma\sqrt\theta\,Z^{\Q}`,
          why: t`$\sigma\sqrt\theta Z=\sigma\sqrt\theta Z^{\Q}-\sigma\lambda\theta=\sigma\sqrt\theta Z^{\Q}-(\mu-r)\theta$.`,
        },
        {
          say: 'Re-weighting futures changes the growth rate and leaves the volatility alone.',
          tex: t`\E^{\Q}[\text{payoff}]=\E^{\P}[L\cdot\text{payoff}]`,
        },
      ],
    },
    {
      kind: 'care',
      title: 'A common mistake',
      lines: [
        t`$N(d_2)$ is not the real chance of finishing above the strike. If our share really grows at ${f(MU * 100, 0)}% a year, the real chance is ${f(realChance * 100, 0)}%, while $N(d_2)$ is ${f(N(P.d2) * 100, 0)}%. The gap is the reward for taking risk, not a mispricing.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A friend prices our call by averaging the real payoffs with $\mu=0.12$ and discounting at $5\%$. What do they get, and how do you profit?`,
      ],
      work: [
        { tex: t`e^{-0.05}\,\E^{\P}[\max(S_T-K,0)]=e^{\mu-r}\,C(r\to\mu)=${m(naive, 2)}` },
        t`They would pay ₹${f(naive, 2)}. Sell it to them, spend ₹${f(P.call, 2)} on the hedge from section 4, and keep ₹${f(naive - P.call, 2)} today whatever happens. Their average is right. Their discount rate is not: a call is riskier than the share, so 5% is far too low.`,
      ],
    },
    {
      ask: [t`Price a contract that pays $\ln S_T$ at expiry.`],
      work: [
        {
          tex: t`V=e^{-r\theta}\,\E^{\Q}[\ln S_T]=e^{-r\theta}\left[\ln S+(r-\tfrac12\sigma^2)\theta\right]`,
        },
        t`One line. Check it with the equation: with $a=\ln S+(r-\tfrac12\sigma^2)\theta$, $V_t=rV-e^{-r\theta}(r-\tfrac12\sigma^2)$, $rSV_S=re^{-r\theta}$ and $\tfrac12\sigma^2S^2V_{SS}=-\tfrac12\sigma^2e^{-r\theta}$. They sum to $rV$.`,
      ],
    },
    {
      ask: [t`Price a contract that pays $S_T^2$.`],
      hint: t`$\E[e^{aZ}]=e^{a^2/2}$ with $a=2\sigma\sqrt\theta$.`,
      work: [
        {
          tex: t`V=e^{-r\theta}S^2e^{2(r-\frac12\sigma^2)\theta}\,e^{2\sigma^2\theta}=S^2e^{(r+\sigma^2)\theta}`,
        },
        t`With our numbers it costs ₹${f(1e4 * Math.exp(0.09), 0)} for a payoff that would be ₹10,000 if the price never moved. The extra pays for the bend.`,
      ],
    },
  ],
};

const code: Section = {
  id: 'simulate',
  title: 'Make a computer agree',
  plain:
    'A third road, with no cleverness at all. Roll the dice a hundred thousand times, average what the option pays, and see whether the formula survives. You write the code.',
  sources: [
    { id: 'hull', at: '21.6' },
    { id: 'oosterlee', at: '9.1' },
    { id: 'manjunath', at: 'ch. 5, section 1; ch. 6, section 1' },
  ],
  blocks: [
    { kind: 'head', title: 'First, the formula' },
    { kind: 'code', id: 'bs-call' },
    { kind: 'head', title: 'Then, the dice' },
    {
      kind: 'text',
      lines: [
        t`Risk-neutral pricing says the price is an average. The law of large numbers says an average of many samples closes in on it:`,
        {
          tex: t`\hat C_n=e^{-r\theta}\,\frac1n\sum_{i=1}^{n}\max\!\left(S\,e^{(r-\frac12\sigma^2)\theta+\sigma\sqrt\theta\,Z_i}-K,\;0\right)`,
        },
      ],
    },
    { kind: 'code', id: 'mc-call' },
    { kind: 'head', title: 'How wrong can it be?' },
    {
      kind: 'derive',
      id: 'error',
      title: 'The error of an average',
      steps: [
        {
          say: t`Let one discounted payoff have standard deviation $s$. The samples are independent, so variances add.`,
          tex: t`\mathrm{Var}(\hat C_n)=\frac{1}{n^2}\cdot n\,s^2=\frac{s^2}n`,
        },
        {
          say: 'Take the square root. This is the standard error.',
          tex: t`\text{standard error}=\frac s{\sqrt n}`,
          ask: {
            prompt:
              'You want one more correct decimal, an error ten times smaller. How many more samples?',
            options: [
              { tex: t`100\text{ times as many}` },
              { tex: t`10\text{ times as many}`, no: t`The error falls with $\sqrt n$, not $n$.` },
              {
                tex: t`1000\text{ times as many}`,
                no: t`$\sqrt{1000}\approx32$. That is more than you need.`,
              },
            ],
          },
        },
        {
          say: t`By the central limit theorem the miss is close to normal, so about 95% of runs land within two standard errors.`,
          tex: t`\hat C_n\pm\frac{2s}{\sqrt n}`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`For our option $s=${m(PAYOFF_SD, 2)}$, larger than the price itself. So 10,000 futures give a standard error of ₹${f(PAYOFF_SD / 100, 2)}, and a million give ₹${f(PAYOFF_SD / 1000, 3)}.`,
      ],
    },
    { kind: 'widget', id: 'converge' },
    { kind: 'head', title: 'Last, the hedge itself' },
    {
      kind: 'text',
      lines: [
        t`The boldest claim was in section 4: a seller who starts with the formula’s price and holds $N(d_1)$ shares ends with exactly what they owe. Test it. Follow the self-financing rule step by step.`,
      ],
    },
    { kind: 'code', id: 'hedge-pnl' },
    {
      kind: 'care',
      title: 'What agreement proves',
      lines: [
        'Three roads gave one number, so the algebra is right. It does not prove the market behaves this way. All three share the same assumption about how prices move. That is what Part 3 attacks.',
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Your simulation of our call uses 40,000 futures and returns ₹10.71. Is the code wrong?`,
      ],
      work: [
        {
          tex: t`\text{standard error}=\frac{${m(PAYOFF_SD, 2)}}{\sqrt{40000}}=${m(PAYOFF_SD / 200, 3)}`,
        },
        {
          tex: t`\frac{10.71-${m(P.call, 2)}}{${m(PAYOFF_SD / 200, 3)}}=${m((10.71 - P.call) / (PAYOFF_SD / 200), 1)}\text{ standard errors}`,
        },
        'That happens by luck well under once in a hundred runs. Suspect the code. Run it again with new random numbers: luck changes, bugs do not.',
      ],
    },
    {
      ask: [
        t`Use each $Z$ twice, once as $Z$ and once as $-Z$, and average the two payoffs. Why does this cut the error for a call?`,
      ],
      work: [
        t`The variance of the pair’s average is $\tfrac12s^2(1+\rho)$, where $\rho$ is the correlation between the two payoffs. A call pays more when $Z$ is high, so its mirror pays less and $\rho<0$. The error is smaller than with two fresh samples, for free.`,
        'It would not help for a payoff that treats up and down moves alike, such as one that pays on any large move.',
      ],
    },
    {
      ask: [
        t`You can price a call by simulating the put and using parity. Why might that be better?`,
      ],
      work: [
        t`A put’s payoff is capped at $K$, so a few huge outcomes cannot dominate the average. Smaller $s$ means a smaller error for the same work. Then $C=P+S-Ke^{-r\theta}$ adds no noise.`,
      ],
    },
  ],
};

export const CHECK: readonly Section[] = [average, code];

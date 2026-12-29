/** Part 3, Break: three assumptions that fail in real markets, and what each one costs. */
import type { Section } from '../../course/types';
import { EX, callAt, jumpLoss, jumpPrice, lelandVol, solve } from '../maths';

const t = String.raw;
const f = (x: number, d = 2) => x.toFixed(d).replace('-', '−');
const m = (x: number, d = 2) => x.toFixed(d);
const P = solve(EX);
const FALL = callAt({ ...EX, s: 80 });
const JUMPY = { rate: 0.5, size: -0.15, spread: 0.1 };
const COST = 0.001;
const DAILY = lelandVol(EX.vol, COST, 1 / 252);

/** 400 simulated years of daily hedging at 20% while 30% happens. maths.test.ts runs them again. */
export const STORM = { mean: -4.044653, sd: 1.929922 };

const jumps: Section = {
  id: 'jumps',
  title: 'When the price jumps',
  plain:
    'The hedge works because the share moves in tiny steps. Real shares jump: on results, on elections, overnight. A jump goes straight past the hedge, and the seller loses whichever way it goes.',
  sources: [
    { id: 'merton-jumps' },
    { id: 'hull', at: '27.1' },
    { id: 'oosterlee', at: '5.1, 5.2' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Itô’s lemma kept two terms of Taylor’s series because each move was tiny. If the share leaps from $S$ to $SJ$ in an instant, every term matters. Look at the hedged seller, who owes a call and holds $C_S$ shares.`,
      ],
    },
    {
      kind: 'derive',
      id: 'jump-loss',
      title: 'What a jump does to a perfect hedge',
      steps: [
        {
          say: t`The share gains $S(J-1)$. The seller earns that on $C_S$ shares and owes the rise in the call.`,
          tex: t`\text{gain}=C_S\,S(J-1)-\left[C(SJ)-C(S)\right]`,
        },
        {
          say: t`The straight line that touches the curve at $S$ is $C(S)+C_S\,S(J-1)$. So the gain is line minus curve.`,
          tex: t`\text{gain}=\text{tangent}-\text{curve}`,
        },
        {
          say: 'A call’s price curve bends upwards, so it lies above its tangent everywhere else.',
          tex: t`\text{gain}<0\quad\text{for every }J\ne1`,
          ask: {
            prompt:
              'The call’s curve bends upwards. When does the hedged seller make money from a jump?',
            options: [
              { tex: t`\text{Never}` },
              {
                tex: t`\text{When it jumps down}`,
                no: 'The call falls, but the shares held against it fall by more. A tangent lies below an upward-bending curve on both sides.',
              },
              {
                tex: t`\text{When it jumps up}`,
                no: 'The shares gain, but the call gains more. Draw the tangent and look right.',
              },
            ],
          },
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a 20% fall overnight',
      ask: [t`Our seller holds ${f(P.delta)} shares against one call. The share opens at ₹80.`],
      work: [
        {
          tex: t`\text{shares: }${m(P.delta, 4)}\times(-20)=${m(P.delta * -20)},\qquad\text{call: }${m(P.call)}\to${m(FALL)}`,
        },
        { tex: t`\text{gain}=${m(P.delta * -20)}+${m(P.call - FALL)}=${m(jumpLoss(EX, -0.2))}` },
        t`That is ${f((-jumpLoss(EX, -0.2) / P.call) * 100, 0)}% of the premium gone in one night. A 20% jump up costs ₹${f(-jumpLoss(EX, 0.2))}. No amount of extra trading would have helped, because there was no moment to trade in.`,
      ],
    },
    { kind: 'head', title: 'Merton’s repair' },
    {
      kind: 'definition',
      term: 'Jump–diffusion',
      lines: [
        t`Between jumps the share follows the usual model. Jumps arrive at random, $\lambda$ a year on average. Each multiplies the price by $J$, where $\ln J$ is normal with standard deviation $\delta$, and $\E[J]=1+\kappa$.`,
        { tex: t`\frac{\d S}{S}=(r-\lambda\kappa)\,\d t+\sigma\,\d W+(J-1)\,\d N_t` },
        t`The $-\lambda\kappa$ makes up for the average effect of jumps, so the share still grows at $r$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'merton',
      title: 'A price with jumps in it',
      steps: [
        {
          say: t`Suppose exactly $n$ jumps happen. Each adds a normal to $\ln S_T$, with mean $\ln(1+\kappa)-\tfrac12\delta^2$ and variance $\delta^2$. The sum is still normal.`,
          tex: t`\sigma_n^2=\sigma^2+\frac{n\delta^2}\theta,\qquad r_n=r-\lambda\kappa+\frac{n\ln(1+\kappa)}\theta`,
          why: t`$\ln S_T$ has variance $\sigma^2\theta+n\delta^2=\sigma_n^2\theta$. Its mean is $\ln S+(r-\lambda\kappa-\tfrac12\sigma^2)\theta+n\ln(1+\kappa)-\tfrac12n\delta^2=\ln S+(r_n-\tfrac12\sigma_n^2)\theta$. That is the Black–Scholes setting with $r_n$ and $\sigma_n$.`,
        },
        {
          say: t`So for that $n$ the discounted average is Black–Scholes with $r_n$ and $\sigma_n$, corrected because we discount at $r$ and not $r_n$.`,
          tex: t`e^{-r\theta}\,\E[\text{payoff}\mid n]=e^{(r_n-r)\theta}\,C_{BS}(r_n,\sigma_n)`,
        },
        {
          say: t`The chance of $n$ jumps is Poisson.`,
          tex: t`p_n=e^{-\lambda\theta}\frac{(\lambda\theta)^n}{n!}`,
          ask: {
            prompt: t`Jumps arrive at rate $\lambda$ a year. What is the chance of exactly $n$ in time $\theta$?`,
            options: [
              { tex: t`e^{-\lambda\theta}\frac{(\lambda\theta)^n}{n!}` },
              { tex: t`\lambda^n e^{-\lambda\theta}`, no: t`These do not add up to $1$ over $n$.` },
              {
                tex: t`\frac{(\lambda\theta)^n}{n!}`,
                no: t`These add up to $e^{\lambda\theta}$. Divide by it.`,
              },
            ],
          },
        },
        {
          say: t`Average over $n$ and tidy up, with $\lambda'=\lambda(1+\kappa)$.`,
          tex: t`C=\sum_{n=0}^{\infty}e^{-\lambda'\theta}\frac{(\lambda'\theta)^n}{n!}\;C_{BS}(r_n,\sigma_n)`,
          why: t`$e^{(r_n-r)\theta}=e^{-\lambda\kappa\theta}(1+\kappa)^n$. The first factor joins $e^{-\lambda\theta}$ and the second joins $(\lambda\theta)^n$.`,
        },
      ],
    },
    { kind: 'widget', id: 'jumps' },
    {
      kind: 'text',
      lines: [
        t`If Black–Scholes were right the line would be flat. Jumps bend it: low strikes need a higher volatility, because crash protection is worth more than the formula thinks. Real index options have looked like this since the crash of 1987.`,
      ],
    },
    {
      kind: 'care',
      title: 'What this repair assumes',
      lines: [
        t`Jump risk cannot be hedged with the share alone, so the hedge no longer fixes the price. Merton had to assume that jump risk earns no reward. If buyers will pay extra to avoid crashes, the true price is higher still. The market is now “incomplete”, and logic alone gives a range, not a number.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Price our option with $\lambda=0.5$, an average jump of $-15\%$ and $\delta=0.1$. Compare it with Black–Scholes at 20%.`,
      ],
      work: [
        { tex: t`C=${m(jumpPrice(EX, JUMPY))}\quad\text{against}\quad${m(P.call)}` },
        t`A seller using the volatility they see on quiet days undercharges by ₹${f(jumpPrice(EX, JUMPY) - P.call)}.`,
      ],
    },
    {
      ask: [
        t`Two shares have the same total variance over a year. One moves smoothly, the other mostly in rare jumps. Which has the more expensive far out-of-the-money options?`,
      ],
      work: [
        'The jumpy one. For the same variance, jumps put more weight on very large moves and more on tiny ones. Far options only pay on very large moves. Near-the-money options can even be cheaper.',
      ],
    },
    {
      ask: [t`Which hedge would protect the seller against a jump?`],
      work: [
        t`One that bends the same way: other options. Buying a second option can match the curve and not only its slope. With enough strikes the loss from any jump size can be made small. The Hedging subject calls this buying options back.`,
      ],
    },
  ],
};

const volatility: Section = {
  id: 'volatility',
  title: 'When volatility is wrong',
  plain:
    'The formula needs one number nobody can see: how much the share will move from now on. Get it wrong and your hedge still runs smoothly, but it steadily makes or loses money. There is an exact formula for how much.',
  sources: [
    { id: 'hull', at: '19.4, 19.7, ch. 20' },
    { id: 'natenberg', at: 'ch. 8, 18' },
    { id: 'oosterlee', at: '3.3, 4.1' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`You sell a call at volatility $\sigma_i$ and hedge with the formula at $\sigma_i$. The share really moves with volatility $\sigma_r$. Follow the money left over.`,
      ],
    },
    {
      kind: 'derive',
      id: 'gamma-pnl',
      title: 'Where the profit comes from',
      steps: [
        {
          say: t`Let $X$ be your account, holding $V_S$ shares, and $V$ the option’s value by your formula. Your profit so far is $E=X-V$.`,
          tex: t`\d E=V_S\,\d S+r(X-SV_S)\,\d t-\d V`,
        },
        {
          say: t`The real share has $(\d S)^2=\sigma_r^2S^2\,\d t$, so Itô’s lemma for $V$ uses the real volatility.`,
          tex: t`\d V=V_t\,\d t+V_S\,\d S+\tfrac12\sigma_r^2S^2\,\Gamma\,\d t`,
          ask: {
            prompt: t`The formula uses $\sigma_i$. Which volatility goes into Itô’s lemma for $\d V$?`,
            options: [
              { tex: t`\sigma_r,\text{ what the share really does}` },
              {
                tex: t`\sigma_i,\text{ what the formula assumes}`,
                no: t`$\tfrac12V_{SS}(\d S)^2$ comes from the share’s actual moves. It does not know what you assumed.`,
              },
            ],
          },
        },
        {
          say: t`$V$ solves the Black–Scholes equation with $\sigma_i$. Use it to replace $V_t$.`,
          tex: t`V_t=rV-rSV_S-\tfrac12\sigma_i^2S^2\,\Gamma`,
        },
        {
          say: t`Substitute. The $\d S$ terms cancel, and so do most of the rest.`,
          tex: t`\d E=rE\,\d t+\tfrac12S^2\,\Gamma\left(\sigma_i^2-\sigma_r^2\right)\d t`,
        },
        {
          say: t`Add it up to expiry, with interest.`,
          tex: t`E_T=\int_0^T e^{r(T-t)}\,\tfrac12S_t^2\,\Gamma_t\left(\sigma_i^2-\sigma_r^2\right)\d t`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'The hedger’s profit',
      lines: [
        {
          tex: t`E_T=\tfrac12\int_0^T e^{r(T-t)}\,S_t^2\,\Gamma_t\,\left(\sigma_i^2-\sigma_r^2\right)\d t`,
        },
        t`For a call $\Gamma>0$, so the sign depends only on the volatilities. Sell at more than what happens and you win on every path. How much depends on the path: it pays most when the share stays near the strike, where $\Gamma$ is large.`,
      ],
    },
    { kind: 'widget', id: 'wrong-vol' },
    {
      kind: 'example',
      title: 'Example: a stormy year',
      ask: [t`Sell our call at 20%, hedge every day, and live through 30%.`],
      work: [
        t`Over 400 simulated years the average result is a loss of ₹${f(-STORM.mean)} on a premium of ₹${f(P.call)}, with a spread of ₹${f(STORM.sd)}.`,
        t`Compare the difference in price: a 30% call is worth ₹${f(callAt({ ...EX, vol: 0.3 }))}, so you undercharged by ₹${f(callAt({ ...EX, vol: 0.3 }) - P.call)}. With a year’s interest that is ₹${f((callAt({ ...EX, vol: 0.3 }) - P.call) * Math.exp(EX.r))}. The average has to match it, up to luck.`,
      ],
    },
    {
      kind: 'care',
      title: 'What the market does about it',
      lines: [
        t`Traders do not believe $\sigma$ is constant. They quote a different one for every strike and date, and use the formula as a translator between price and volatility. The formula is wrong and everyone uses it, the way everyone uses a flat map. The Volatility subject takes this further.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Suppose volatility is not constant but changes with time in a way everyone knows, $\sigma(t)$. Repair the formula.`,
      ],
      hint: t`Follow section 3 again. What is the variance of $\ln S_T$?`,
      work: [
        t`$\ln S_T$ is still normal, with variance $\int_t^T\sigma(u)^2\,\d u$. So the formula holds with`,
        { tex: t`\bar\sigma^2=\frac1{T-t}\int_t^T\sigma(u)^2\,\d u` },
        t`Average the variances, not the volatilities. Six months at 10% and six at 30% behave like ${f(Math.sqrt((0.01 + 0.09) / 2) * 100, 1)}%, not 20%.`,
      ],
    },
    {
      ask: [
        t`With zero rates, one day’s profit for a hedged seller is about $\tfrac12\Gamma S^2\left(\sigma_i^2\Delta t-(\Delta S/S)^2\right)$. How big a daily move breaks even at 20%?`,
      ],
      work: [
        {
          tex: t`\left|\frac{\Delta S}S\right|=\sigma_i\sqrt{\Delta t}=\frac{20\%}{\sqrt{252}}=${m(20 / Math.sqrt(252))}\%`,
        },
        'Smaller days pay you, larger ones cost you. Traders remember it as dividing by sixteen.',
      ],
    },
    {
      ask: [
        t`Volatility is random, but independent of the share’s moves. Show that an at-the-money call is worth about the formula at the average volatility, while far strikes are worth more.`,
      ],
      work: [
        t`Given the path of volatility, the formula holds with $\bar\sigma$. So the price is $\E[C_{BS}(\bar\sigma)]$. At the money $C_{BS}$ is nearly a straight line in $\sigma$ (section 7, problem 2), so the average passes through.`,
        t`Far from the money $C_{BS}$ bends upwards in $\sigma$, so by Jensen’s inequality the average of the prices beats the price at the average. Both wings rise: a smile.`,
      ],
    },
  ],
};

const costs: Section = {
  id: 'costs',
  title: 'When trading costs money',
  plain:
    'The derivation trades at every instant for free. Charge even a tenth of a percent and perfect hedging becomes infinitely expensive. The seller must choose: a rough hedge that is cheap, or a tight one that is not.',
  sources: [{ id: 'leland' }, { id: 'hull', at: '19.4' }, { id: 'oosterlee', at: '3.3' }],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Suppose every ₹1 of shares traded costs $c$ rupees, and you adjust the hedge every $\Delta t$. How much trading does the hedge need?`,
      ],
    },
    {
      kind: 'derive',
      id: 'leland',
      title: 'The bill for staying hedged',
      steps: [
        {
          say: t`At each adjustment you trade the change in $\Delta$. To leading order that is`,
          tex: t`|\text{shares traded}|\approx\Gamma\,|\Delta S|\approx\Gamma\,\sigma S\sqrt{\Delta t}\,|Z|`,
        },
        {
          say: t`Find the average of $|Z|$.`,
          tex: t`\E|Z|=2\int_0^\infty\frac{z\,e^{-z^2/2}}{\sqrt{2\pi}}\,\d z=\sqrt{\frac2\pi}`,
          ask: {
            prompt: t`What is $\E|Z|$ for a standard normal?`,
            options: [
              { tex: t`\sqrt{\tfrac2\pi}\approx0.80` },
              { tex: '1', no: t`That is $\sqrt{\E[Z^2]}$. The average size is a little less.` },
              { tex: '0', no: t`That is $\E[Z]$. Sizes are never negative.` },
            ],
          },
        },
        {
          say: t`Multiply by the price and by $c$. This is the average cost of one adjustment.`,
          tex: t`c\,S\cdot\Gamma\sigma S\sqrt{\Delta t}\sqrt{\tfrac2\pi}`,
        },
        {
          say: t`Divide by $\Delta t$ to get the cost per year.`,
          tex: t`\text{cost rate}=c\,\sigma S^2\,\Gamma\sqrt{\frac{2}{\pi\,\Delta t}}`,
          ask: {
            prompt: t`Now let $\Delta t\to0$, as the derivation in section 4 did. What happens to the cost rate?`,
            options: [
              { tex: t`\text{It grows without limit, like }1/\sqrt{\Delta t}` },
              {
                tex: t`\text{It goes to zero}`,
                no: 'Each trade gets smaller, but the number of trades grows faster.',
              },
              {
                tex: t`\text{It settles at a constant}`,
                no: t`That would need trades of size $\Delta t$. They are of size $\sqrt{\Delta t}$. Remember the infinitely long path in section 2.`,
              },
            ],
          },
        },
        {
          say: t`The cost has the same shape, $S^2\Gamma$, as the bend term. So the seller’s equation is Black–Scholes again, with a larger volatility.`,
          tex: t`\tfrac12\hat\sigma^2S^2\Gamma=\tfrac12\sigma^2S^2\Gamma+c\,\sigma S^2\Gamma\sqrt{\frac2{\pi\,\Delta t}}`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Leland’s volatility',
      lines: [
        {
          tex: t`\hat\sigma^2=\sigma^2\left(1+\frac{2c}{\sigma}\sqrt{\frac{2}{\pi\,\Delta t}}\right)`,
        },
        t`A seller who adjusts every $\Delta t$ should charge the formula’s price at $\hat\sigma$, and hedge with it too.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: daily hedging at 10 paise per ₹100',
      ask: [t`$c=0.001$, $\Delta t=1/252$, and our usual option.`],
      work: [
        { tex: t`\hat\sigma=0.2\sqrt{1+0.01\sqrt{\tfrac{2\cdot252}{\pi}}}=${m(DAILY * 100)}\%` },
        t`The price rises from ₹${f(P.call)} to ₹${f(callAt({ ...EX, vol: DAILY }))}. Hedging three times a day would push it to ₹${f(callAt({ ...EX, vol: lelandVol(EX.vol, COST, 1 / 756) }))}.`,
      ],
    },
    { kind: 'widget', id: 'costs' },
    {
      kind: 'text',
      lines: [
        t`Watch the spread and the average pull against each other. Trading more often makes results more certain and worse. There is no perfect hedge now, only a choice about how much risk you can live with.`,
      ],
    },
    {
      kind: 'care',
      title: 'Where the repair itself breaks',
      lines: [
        t`The first purchase of shares and the final sale are not counted: buying ${f(P.delta)} shares alone costs ₹${f(P.delta * 100 * COST, 3)}. The argument also uses averages, so it needs costs that are small next to a typical move, $c\ll\sigma\sqrt{\Delta t}$. A buyer hedging the opposite way needs a lower volatility, and if costs are large enough $\hat\sigma^2$ would go negative, which means the recipe has stopped making sense.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`What does the owner of an option, who hedges by selling shares, use instead?`],
      work: [
        t`Costs hurt the owner as well, so the cost term changes sign relative to the bend they earn:`,
        { tex: t`\check\sigma^2=\sigma^2\left(1-\frac{2c}\sigma\sqrt{\frac2{\pi\Delta t}}\right)` },
        t`In our daily example that is ${f(EX.vol * Math.sqrt(1 - ((2 * COST) / EX.vol) * Math.sqrt((2 * 252) / Math.PI)) * 100)}%. Between the two volatilities lies a band where neither side wants to trade. That is one reason options have a gap between their buying and selling prices.`,
      ],
    },
    {
      ask: [
        t`Without costs, hedging error over the life of the option shrinks like $\sqrt{\Delta t}$. Explain why.`,
      ],
      hint: t`One step’s error is about $\tfrac12\Gamma S^2\sigma^2\Delta t\,(Z^2-1)$.`,
      work: [
        t`Each step’s error has mean zero and size proportional to $\Delta t$. There are $T/\Delta t$ independent steps, so the variances add to something proportional to $\Delta t^2\cdot\frac1{\Delta t}=\Delta t$. The spread is its square root.`,
        t`So four times as many trades halve the error, while the bill doubles, because it grows like $1/\sqrt{\Delta t}$.`,
      ],
    },
    {
      ask: [
        t`A bank has sold calls to one client and bought similar calls from another. How should it count hedging costs?`,
      ],
      work: [
        t`On the whole book, not option by option. The bends cancel, so the net $\Gamma$ is small and there is little to trade. This is why large desks can quote tighter prices than you can.`,
      ],
    },
  ],
};

const blank: Section = {
  id: 'blank-page',
  title: 'From a blank page',
  plain:
    'Reading a derivation is not the same as owning it. Close everything else. Put the argument in order, then take a pen and do it for real.',
  sources: [{ id: 'black-scholes' }, { id: 'hull', at: 'ch. 15' }],
  blocks: [
    { kind: 'widget', id: 'blank' },
    { kind: 'head', title: 'Say it out loud' },
    {
      kind: 'text',
      lines: [
        'These are the questions an interviewer asks after you write the formula down. Answer each in two sentences before you open it.',
      ],
    },
  ],
  problems: [
    {
      ask: [t`Why does the expected return $\mu$ not appear in the price?`],
      work: [
        t`The hedge removes the share’s randomness, and the drift goes with it, because both enter through the same $\d S$. The option is priced relative to the share, and the share’s own price already contains everyone’s view of $\mu$.`,
      ],
    },
    {
      ask: [t`What is the difference between $N(d_1)$ and $N(d_2)$?`],
      work: [
        t`$N(d_2)$ is the risk-neutral chance that the option is used. $N(d_1)$ is the hedge, the number of shares per call. $N(d_1)$ is larger, because when the option is used the share tends to be worth more, and the share part is weighted by its value.`,
      ],
    },
    {
      ask: [t`Which assumption would you drop first, and why?`],
      work: [
        t`There is no single right answer, but a good one names a cost. Constant volatility fails every day and is repaired by quoting a surface. Jumps fail rarely, but they cannot be hedged with shares. In our numbers one 20% fall costs ₹${f(-jumpLoss(EX, -0.2))} on a ₹${f(P.call)} option.`,
      ],
    },
    {
      ask: [t`If the formula is wrong, why does everyone use it?`],
      work: [
        t`Because it turns a price into one comparable number, the implied volatility. It also gives a hedge that is roughly right, and you know exactly how it fails: $\tfrac12S^2\Gamma(\sigma_i^2-\sigma_r^2)$ per unit of time. A model whose errors you can write down is worth more than one that hides them.`,
      ],
    },
    {
      ask: [
        t`Price a call on a share that pays a steady dividend yield $q$, without solving anything again.`,
      ],
      hint: 'Problem 4.2 gave the new equation.',
      work: [
        t`Try $V(S,t)=C(Se^{-q(T-t)},t)$. The holder of an option misses the dividends, so it behaves like an option on a share that is already smaller. Substituting shows it solves the equation with $(r-q)$, and at expiry it has the right payoff:`,
        { tex: t`V=Se^{-q(T-t)}N(d_1)-Ke^{-r(T-t)}N(d_2)` },
        { tex: t`d_{1,2}=\frac{\ln(S/K)+(r-q\pm\frac12\sigma^2)(T-t)}{\sigma\sqrt{T-t}}` },
      ],
    },
  ],
};

export const BREAK: readonly Section[] = [jumps, volatility, costs, blank];

/** Exotic Options and Interest Rate Models, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'beyond/jumps': {
    intro:
      'Jump-diffusion models add sudden price changes to Brownian motion. This lesson derives Merton’s price as an average of Black–Scholes prices, explains the steep smile of short options, and introduces Lévy processes.',
    heads: {
      'Jump diffusion': 'The jump-diffusion model',
      'A price from Black–Scholes prices': 'Merton’s formula',
      'Example: one crash every two years': 'Example: pricing with crash risk',
      'Jumps rule the short end': 'Skewness and kurtosis by horizon',
      'Example: two smiles': 'Example: one-month and one-year smiles',
      'Example: on the desk, can you hedge a jump?': 'Example: hedging jump risk',
      'Lévy process': 'Lévy processes',
    },
    swaps: [
      [', topic 6.3. A jump', ' (see “The Poisson Process”). A jump'],
      [
        'The market is incomplete, topic 11.5.',
        'The market is incomplete (see “Incomplete Markets and Model Uncertainty”).',
      ],
    ],
    summary: [
      t`Jumps arrive as a Poisson process and multiply the price by $1+J$.`,
      t`The drift contains $-\lambda m$, so that the share still grows at $r$ on average.`,
      t`Merton’s price is $\sum_n e^{-\lambda T}\dfrac{(\lambda T)^n}{n!}C_{BS}(r_n,\sigma_n)$.`,
      'The effect of jumps on the smile is largest for short expiries. Jump risk cannot be hedged with shares alone.',
    ],
    checks: [
      q(
        t`Jumps arrive at rate $0.5$ a year. What is the probability of at least one within three months?`,
        ['11.8%', '12.5%', '50%', '39%'],
        t`$1-e^{-0.125}=0.1175$.`,
      ),
      q(
        t`$\lambda=0.4$ and the mean jump is $-10\%$. What drift correction $-\lambda m$ is added?`,
        ['+4% a year', '−4% a year', '+10% a year', '0'],
        t`$-0.4\times(-0.10)=+0.04$, which offsets the average fall.`,
      ),
      q(
        'How does the smile caused by jumps change with expiry?',
        [
          'It flattens as expiry grows',
          'It steepens as expiry grows',
          'It does not depend on expiry',
        ],
        t`Skewness falls like $1/\sqrt T$ and excess kurtosis like $1/T$.`,
      ),
    ],
  },
  'beyond/stochastic-volatility': {
    intro:
      'The Heston model gives volatility its own random process, correlated with the share. This lesson explains what each parameter does to the smile, derives the pricing equation, and shows why the characteristic function has a closed form.',
    heads: {
      'Heston model': 'The Heston model',
      'What each number does to the smile': 'Effect of the parameters on the smile',
      'The equation, with one new worry': 'Deriving the pricing equation',
      'Why it can be solved': 'The characteristic function',
      'Example: read the parameters': 'Example: interpreting a set of parameters',
      'Example: a mean over the life': 'Example: the variance swap strike',
      'Example: on the desk, fitting five numbers': 'Example: calibration',
      'Careful when you simulate it': 'Simulating the variance',
    },
    swaps: [
      ['of topic 8.5: it never', 'of the lesson “Stochastic Differential Equations”: it never'],
      ['in topic 13.7', 'in the lesson “Short-Rate Models: Vasicek and CIR”'],
      [
        'from its exact law, topic 8.5.',
        'from its exact law (see “Stochastic Differential Equations”).',
      ],
      [
        'minimum-variance delta again, topic 12.3.',
        'minimum-variance delta again (see “Volatility Smiles and Surfaces”).',
      ],
    ],
    summary: [
      t`The variance follows $dv=\kappa(\theta-v)\,dt+\xi\sqrt v\,dW_2$, with correlation $\rho$ to the share.`,
      t`$\rho$ tilts the smile and $\xi$ bends it.`,
      'Volatility is not traded, so a second option is needed for hedging, and a market price of volatility risk appears.',
      t`Calibration cannot separate $\kappa$ and $\xi$ well, so desks often fix $\kappa$.`,
    ],
    checks: [
      q(
        'Which parameter produces a downward skew?',
        [t`A negative $\rho$`, t`A large $\kappa$`, t`A large $\theta$`, t`A small $v_0$`],
        'Volatility then rises when the share falls, which makes low strikes dearer.',
      ),
      q(
        t`$\kappa=3$, $\theta=0.05$ and $\xi=0.5$. Can the variance reach zero?`,
        [t`No, because $0.30\ge0.25$`, t`Yes, because $0.15<0.25$`, 'Yes, always'],
        t`The Feller condition is $2\kappa\theta\ge\xi^2$.`,
      ),
      q(
        t`$\kappa=2$. How long does it take for half of a variance shock to fade?`,
        ['About 0.35 years', '2 years', '0.5 years', '1 year'],
        t`$\ln2/\kappa=0.347$.`,
      ),
    ],
  },
  'beyond/fourier-pricing': {
    intro:
      'Many models have a known characteristic function but no known density. This lesson derives the COS method and the Carr–Madan transform, which turn the characteristic function into option prices quickly and accurately.',
    heads: {
      'Characteristic function': 'Characteristic function of the log price',
      'The other classic: Carr and Madan': 'The Carr–Madan method',
      'Example: the first term by hand': 'Example: the first term of the series',
      'Example: one method, three models': 'Example: one method for several models',
      'Example: on the desk, a price that explodes': 'Example: choosing the truncation range',
    },
    swaps: [
      [', topic 3.5. It always exi', ' (see “Characteristic Functions”). It always exi'],
      ['the crashes of topic 13.1', 'the crashes of the lesson “Jump-Diffusion Models”'],
    ],
    summary: [
      t`The characteristic function $\phi(u)=\tilde{\E}e^{iuX}$ determines the distribution.`,
      t`COS method: expand the density in cosines, with coefficients read directly from $\phi$.`,
      'The coefficients split into one factor from the model and one from the contract.',
      'Carr–Madan damps the call price in the log strike and uses the fast Fourier transform for many strikes.',
    ],
    checks: [
      q(
        'You move from Black–Scholes to Heston in a COS program for European options. What must change?',
        ['Only the characteristic function', 'The payoff coefficients', 'Everything'],
        'The payoff coefficients depend on the contract, not on the model.',
      ),
      q(
        'Why does the COS method need so few terms for one-year options?',
        [
          'The density is smooth, so its high-frequency terms are tiny',
          'Options have few strikes',
          'It uses random numbers',
        ],
        t`For a normal density $\phi$ falls like $e^{-\sigma^2u^2T/2}$.`,
      ),
      q(
        t`Why does the Carr–Madan method multiply the call price by $e^{\alpha k}$?`,
        [
          t`The call price does not vanish as $k\to-\infty$`,
          'To speed up the transform',
          'To make the price positive',
        ],
        t`Without damping the integral over $k=\ln K$ does not converge.`,
      ),
    ],
  },
  'beyond/path-options': {
    intro:
      'Barrier, lookback and Asian options depend on the whole price path. This lesson prices a barrier option by reflection, gives a static hedge, and discusses monitoring frequency and the risk near a barrier.',
    heads: {
      'Three payoffs that remember': 'Barrier, lookback and Asian payoffs',
      'The barrier call with one mirror': 'Pricing a down-and-out call by reflection',
      'Example: how much cheaper?': 'Example: price of a down-and-out call',
      'Hedge it and go on holiday': 'Static hedging',
      'Example: check the hedge': 'Example: checking the static hedge',
      'Who looks, and when?': 'Discrete and continuous monitoring',
      'Example: on the desk, a barrier at the wrong side':
        'Example: an up-and-out call near its barrier',
    },
    swaps: [
      [
        'gives the law of the minimum, topic 8.1, and',
        'gives the law of the minimum (see “Hitting Times and the Running Maximum”) and',
      ],
      [
        'Topics 10.7 and 10.8 price it',
        'The lessons “Finite Difference Methods” and “Monte Carlo Option Pricing” price it',
      ],
    ],
    summary: [
      'Knock-in plus knock-out equals the plain option.',
      t`With zero rates a down-and-out call is $C(S)-\tfrac SH\,C(H^2/S)$ for $K\ge H$.`,
      t`A static hedge: one call minus $K/H$ puts with strike $H^2/K$, closed when the barrier is hit.`,
      'Discrete monitoring makes a knock-out worth more than continuous monitoring does.',
    ],
    checks: [
      q(
        t`A plain call costs $10$ and the down-and-out call costs $7$. What does the down-and-in call cost?`,
        ['3', '17', '7', '10'],
        'One of the two always pays, so they add up to the plain call.',
      ),
      q(
        'The barrier of a knock-out is checked once a week instead of continuously. Its value',
        ['rises', 'falls', 'stays the same'],
        'Some paths that touch the barrier between checks survive.',
      ),
      q(
        t`A lookback call pays $S_T-\min S$. How does it compare with an at-the-money call struck today?`,
        ['It is worth more', 'It is worth less', 'It is worth the same'],
        'The minimum is never above today’s price, so the payoff is always at least as large.',
      ),
    ],
  },
  'beyond/exotic-family': {
    intro:
      'Many exotic contracts can be broken into simpler pieces. This lesson decomposes choosers, forward starts, baskets, shout options and a structured note, and ends with a general way to analyse any new payoff.',
    heads: {
      'The chooser is not exotic at all': 'Decomposing a chooser option',
      'Forward start and cliquet': 'Forward-start options and cliquets',
      'Example: the price of deciding later': 'Example: pricing a chooser',
      'Example: a basket and its correlation': 'Example: a basket option',
      'Example: a shout': 'Example: a shout option',
      'Example: on the desk, a note for savers': 'Example: a capital-protected note',
      'Three questions for any new contract': 'Analysing a new contract',
    },
    swaps: [
      [
        'This is why topic 12.4 warned',
        'This is why the lesson “Local Volatility and Dupire’s Formula” warned',
      ],
      ['as in topic 10.6', 'as in the lesson “American Options”'],
    ],
    summary: [
      t`A chooser option is a call plus a put with strike $Ke^{-r(T-t_1)}$ and expiry $t_1$.`,
      'A forward-start option at the money costs a fixed multiple of today’s share price in Black–Scholes.',
      'A basket has lower volatility than its members. Its option gains value when correlation rises.',
      'A capital-protected note is a zero-coupon bond plus a number of calls.',
    ],
    checks: [
      q(
        'The time of choice of a chooser moves from today to expiry. Its value goes from',
        [
          'the more expensive of call and put to a straddle',
          'a straddle to a call',
          'zero to a call',
        ],
        'Choosing today gives the better single option. Choosing at expiry gives the better payoff in every case.',
      ),
      q(
        t`Two shares each have volatility $30\%$ and correlation $1$. What is the volatility of an equal basket?`,
        ['30%', '21%', '15%', '60%'],
        'With perfect correlation nothing is diversified away.',
      ),
      q(
        'A note guarantees ₹100 in five years. The zero-coupon bond costs ₹70, and a call on the index costs ₹30 for full participation. The bank keeps ₹6. What participation can it offer?',
        ['80%', '100%', '70%', '94%'],
        t`$100-70-6=24$ is left, and $24/30=80\%$.`,
      ),
    ],
  },
  'beyond/numeraire': {
    intro:
      'Prices can be measured in units of any positive traded asset, and each choice has its own martingale measure. This lesson derives the change of numéraire, prices an exchange option, and values a quanto.',
    heads: {
      Numéraire: 'Numéraires and their measures',
      'From one to the other': 'Changing the numéraire',
      'Swap one share for another': 'The exchange option: Margrabe’s formula',
      'Example: the better of two': 'Example: the better of two shares',
      'Two numéraires you will use daily': 'Forward measure and swap measure',
      'Example: two countries, two truths': 'Example: domestic and foreign measures',
      'Example: on the desk, a quanto': 'Example: a quanto forward',
      'What may not be a numéraire': 'Which assets qualify',
    },
    swaps: [
      [
        'That is all a change of measure needs, topic 7.4.',
        'That is all a change of measure needs (see “The Radon–Nikodym Theorem”).',
      ],
      ['Topic 13.9 lives on these two.', 'The lesson “Caps, Floors and Swaptions” uses both.'],
      [
        'Siegel’s paradox from topic 4.1',
        'Siegel’s paradox from the lesson “Jensen’s Inequality and Chernoff Bounds”',
      ],
    ],
    summary: [
      t`For a numéraire $N$: $V_0/N_0=\E^N[V_T/N_T]$ for every traded price $V$.`,
      t`The measure changes with weight $\dfrac{N_T/N_0}{B_T/B_0}$.`,
      t`With the $T$-bond as numéraire, forward prices are martingales. With an annuity, swap rates are.`,
      'The exchange option depends only on the volatility of the ratio, not on interest rates.',
    ],
    checks: [
      q(
        t`Two shares have volatilities $30\%$ and $40\%$ and are independent. Which volatility enters the exchange option?`,
        ['50%', '70%', '35%', '10%'],
        t`$\sigma^2=0.09+0.16-0=0.25$.`,
      ),
      q(
        t`Which numéraire makes a payoff at time $T$ easiest when interest rates are random?`,
        [t`The bond that matures at $T$`, 'The bank account', 'The share'],
        t`$P(T,T)=1$, so the discount factor comes out of the expectation.`,
      ),
      q(
        'Which of these can serve as a numéraire?',
        ['A zero-coupon bond', 'An interest rate', 'The volatility of a share'],
        'A numéraire must be a traded asset with a positive price.',
      ),
    ],
  },
  'beyond/short-rate-models': {
    intro:
      'Short-rate models describe the whole yield curve through one random interest rate. This lesson solves the bond price in the Vasicek model, compares it with CIR and Hull–White, and prices an option on a bond.',
    heads: {
      'Three short-rate models': 'The Vasicek, CIR and Hull–White models',
      'The bond price in Vasicek’s model': 'Deriving the Vasicek bond price',
      'What the formula says': 'Interpreting the bond price',
      'Example: a curve from four numbers': 'Example: a Vasicek yield curve',
      'Example: can the rate be negative?': 'Example: negative interest rates',
      'Hull–White: hit today’s curve exactly': 'Fitting today’s curve with Hull–White',
      'Example: on the desk, an option on a bond': 'Example: an option on a zero-coupon bond',
      'What one factor cannot do': 'Limits of one-factor models',
    },
    swaps: [
      ['by Feynman–Kac, topic 8.7.', 'by Feynman–Kac (see “The Feynman–Kac Formula”).'],
      ['a duration, topic 9.2. It cannot', 'a duration (see “Duration and Convexity”). It cannot'],
      [
        'or model the whole curve, topic 13.8.',
        'or model the whole curve (see “The HJM and LIBOR Market Models”).',
      ],
    ],
    summary: [
      t`Bond prices are $P(t,T)=\tilde{\E}_t\left[e^{-\int_t^Tr_s\,ds}\right]$.`,
      t`In Vasicek $P=e^{A(\tau)-B(\tau)r}$ with $B(\tau)=\dfrac{1-e^{-a\tau}}a$.`,
      'Vasicek allows negative rates. CIR does not.',
      'Hull–White lets the target depend on time, so it fits today’s curve exactly.',
    ],
    checks: [
      q(
        t`$a=0.5$. What is the largest possible value of $B(\tau)$?`,
        ['2', '0.5', '1', 'It has no limit'],
        t`$B(\tau)=(1-e^{-a\tau})/a\to1/a$.`,
      ),
      q(
        'Why do trading desks prefer Hull–White to Vasicek?',
        ['It reproduces today’s yield curve', 'It has no volatility', 'It keeps rates positive'],
        t`The function $\theta(t)$ is chosen to match the observed curve. Rates can still be negative.`,
      ),
      q(
        'In any one-factor model of this kind, changes in short and long yields are',
        ['perfectly correlated', 'independent', 'negatively correlated'],
        'One source of noise moves the whole curve, so a trade on its slope is badly priced.',
      ),
    ],
  },
  'beyond/forward-rate-models': {
    intro:
      'Instead of one rate, these models describe the whole forward curve. This lesson derives the HJM drift condition, builds the LIBOR market model from tradable rates, and explains why futures rates exceed forward rates.',
    heads: {
      'Instantaneous forward rate': 'Instantaneous forward rates',
      'The drift is not yours to choose': 'The HJM drift condition',
      'Example: two choices of volatility': 'Example: Ho–Lee and Hull–White as HJM models',
      'The market model: rates you can trade': 'The LIBOR market model',
      'Example: how big is that drift?': 'Example: size of the drift correction',
      'Futures are not forwards': 'Futures and forward rates',
      'Example: on the desk, which model for which deal?': 'Example: choosing a model',
    },
    swaps: [
      ['into a drift, topic 13.6.', 'into a drift (see “Change of Numéraire”).'],
      [
        'a barbell against a bullet, topic 9.2.',
        'a barbell against a bullet (see “Duration and Convexity”).',
      ],
      [
        'Level, slope and bend, topic 14.3.',
        'Level, slope and curvature (see “Factor Models and Arbitrage Pricing”).',
      ],
    ],
    summary: [
      t`$P(t,T)=e^{-\int_t^Tf(t,u)\,du}$, and the short rate is $r_t=f(t,t)$.`,
      t`No-arbitrage fixes the drift: $\alpha(t,T)=\sigma(t,T)\int_t^T\sigma(t,u)\,du$.`,
      'In the LIBOR market model each forward rate is lognormal under its own forward measure.',
      t`Futures rates exceed forward rates by a convexity adjustment, about $\tfrac12\sigma^2T_1T_2$ in Ho–Lee.`,
    ],
    checks: [
      q(
        t`In the Ho–Lee model $\sigma=1\%$. What is the drift of the forward rate ten years ahead?`,
        ['0.10% a year', '1% a year', '0', '0.01% a year'],
        t`$\sigma^2(T-t)=0.0001\times10=0.001$.`,
      ),
      q(
        'What are you free to choose in an HJM model?',
        ['The volatility of the forward rates', 'The drift of the forward rates', 'Both'],
        'The drift then follows from the absence of arbitrage.',
      ),
      q(
        t`Ho–Lee has $\sigma=1\%$. What is the futures–forward gap for $T_1=4$ and $T_2=4.25$ years?`,
        ['About 0.085%', 'About 0.85%', 'About 0.17%', '0'],
        t`$\tfrac12\times0.0001\times4\times4.25=0.00085$.`,
      ),
    ],
  },
  'beyond/rate-options': {
    intro:
      'Caps, floors and swaptions protect against changes in interest rates. This lesson prices them with Black’s formula under the right measure, introduces the normal volatility, and derives a convexity adjustment.',
    heads: {
      'Cap, floor, swaption': 'Caps, floors and swaptions',
      'Black’s formula, twice': 'Black’s formula for caplets and swaptions',
      'Example: one caplet': 'Example: pricing a caplet',
      'Parity for rates': 'Put–call parity for rates',
      'Normal volatility': 'Normal volatility and Bachelier’s formula',
      'Example: a swaption': 'Example: pricing a payer swaption',
      'A swap rate paid at the wrong time': 'The convexity adjustment',
      'Example: on the desk, why is this quote so high?': 'Example: a constant-maturity swap rate',
      'Two formulas that contradict each other': 'Inconsistent lognormal assumptions',
    },
    summary: [
      'A cap is a row of calls on a rate. A floor is a row of puts.',
      t`Caplet: $\delta P(0,T_2)[F\,N(d_1)-K\,N(d_2)]$ with the forward rate $F$.`,
      'Swaptions use the annuity in place of the discount factor.',
      'Cap minus floor equals a payer swap with the same strike.',
    ],
    checks: [
      q(
        t`A borrower with a floating rate wants the rate never to exceed $8\%$. What should they buy?`,
        ['A cap at 8%', 'A floor at 8%', 'A receiver swaption'],
        t`Each caplet pays the part of the rate above $8\%$.`,
      ),
      q(
        t`The forward rate is $5\%$ and the lognormal volatility $20\%$. About what is the normal volatility at the money?`,
        ['100 basis points', '20 basis points', '400 basis points', '25 basis points'],
        t`$\sigma_N\approx\sigma F=0.2\times5\%=1\%$.`,
      ),
      q(
        'Which numéraire turns the swap rate into a martingale?',
        ['The annuity', 'The bank account', 'A single zero-coupon bond'],
        'The swap rate is a difference of bonds divided by the annuity.',
      ),
    ],
  },
  'beyond/sabr': {
    intro:
      'The SABR model gives a smooth volatility smile for one expiry with four parameters. This lesson derives Hagan’s approximation in steps, explains the role of each parameter, and shows that a good fit does not fix the hedge.',
    heads: {
      SABR: 'The SABR model',
      'Hagan’s formula, piece by piece': 'Hagan’s formula',
      'Reading the smile': 'The smile near the money',
      'Example: compute a smile': 'Example: computing a SABR smile',
      'Example: on the desk, two traders, two hedges': 'Example: the effect of β on the hedge',
      'Where the formula breaks': 'Limits of the approximation',
      'Example: a quick fit by eye': 'Example: a quick calibration',
    },
    swaps: [
      ['Topic 12.4:', 'The lesson “Local Volatility and Dupire’s Formula”:'],
      [
        'cost at least nothing, topic 12.3.',
        'cost at least nothing (see “Volatility Smiles and Surfaces”).',
      ],
    ],
    summary: [
      t`$dF=\alpha F^\beta\,dW_1$ and $d\alpha=\nu\alpha\,dW_2$, with correlation $\rho$.`,
      t`At the money the volatility is about $\alpha/F^{1-\beta}$.`,
      t`Both $\rho$ and $\beta$ create a skew, so $\beta$ is usually fixed in advance.`,
      t`Different $\beta$ can fit the same prices and still give different hedges.`,
    ],
    checks: [
      q(
        t`$F=4\%$, $\beta=0.5$ and $\alpha=0.04$. What is the volatility at the money, without the time correction?`,
        ['20%', '4%', '100%', '0.8%'],
        t`$0.04/\sqrt{0.04}=0.2$.`,
      ),
      q(
        'Which parameter mainly controls the curvature of the smile?',
        [t`$\nu$`, t`$\alpha$`, t`$\beta$`],
        'More volatility of volatility lifts both wings.',
      ),
      q(
        t`With $\beta=1$ and $\rho=0$, what does the smile look like near the money?`,
        ['Symmetric, with no skew', 'Steeply falling', 'Steeply rising'],
        t`The slope is $\tfrac12[\rho\nu-(1-\beta)\sigma]=0$.`,
      ),
    ],
  },
};

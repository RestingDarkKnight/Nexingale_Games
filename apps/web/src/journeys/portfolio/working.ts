/** The two derivations of the portfolio journey: the best mix, and how much to bet on it. */
import type { Working } from '../journey-frame';

const t = String.raw;

export const FOLIO_WORKINGS: readonly Working[] = [
  {
    id: 'mix',
    title: 'Where the best mix comes from',
    lead: 'Stage 7 says one mix is best for everyone, and gives a formula for it. The whole argument is one derivative.',
    sources: [{ id: 'ruppert', at: '16.4, 16.6' }],
    steps: [
      {
        say: t`Put weights $w$ in the holdings and the rest, $1-\sum_i w_i$, in cash at rate $r$. Write $m_i=\mu_i-r$ for what each holding earns above cash.`,
        tex: t`\E[R]=r+w^{\top}m`,
        why: t`$\E[R]=\sum_i w_i\mu_i+\left(1-\sum_i w_i\right)r=r+\sum_i w_i(\mu_i-r)$. The weights no longer need to add up to one, because cash takes up the slack.`,
      },
      {
        say: t`Cash has no variance and no covariance with anything, so all the risk comes from the holdings.`,
        tex: t`\operatorname{Var}(R)=w^{\top}\Sigma\,w=\sum_{i,j}w_iw_j\,\Sigma_{ij}`,
        ask: {
          prompt: t`$\Sigma_{ij}$ is the covariance of holdings $i$ and $j$. What is the variance of the mix?`,
          options: [
            { tex: t`\operatorname{Var}(R)=w^{\top}\Sigma\,w=\sum_{i,j}w_iw_j\,\Sigma_{ij}` },
            {
              tex: t`\operatorname{Var}(R)=\sum_i w_i\,\Sigma_{ii}`,
              no: t`Weights are squared in a variance, and this leaves out how holdings move together.`,
            },
            {
              tex: t`\operatorname{Var}(R)=\sum_i w_i^2\,\Sigma_{ii}`,
              no: t`Right only if every pair is uncorrelated. The cross terms are the whole point of a portfolio.`,
            },
          ],
        },
      },
      {
        say: t`Someone who dislikes risk picks $w$ to make return minus a penalty for variance as large as possible. The number $\gamma$ says how strong the dislike is.`,
        tex: t`\max_w\;\; w^{\top}m-\tfrac{\gamma}{2}\,w^{\top}\Sigma\,w`,
      },
      {
        say: t`Set the slope in every direction to zero.`,
        tex: t`m-\gamma\,\Sigma\,w=0`,
        ask: {
          prompt: t`Differentiate $w^{\top}m-\frac{\gamma}{2}w^{\top}\Sigma w$ with respect to $w$. Remember that $\Sigma$ is symmetric.`,
          options: [
            { tex: t`m-\gamma\,\Sigma\,w=0` },
            {
              tex: t`m-\tfrac{\gamma}{2}\,\Sigma\,w=0`,
              no: t`Each $w_i$ appears in two places in $w^{\top}\Sigma w$, so its gradient is $2\Sigma w$ and the half cancels.`,
            },
            {
              tex: t`m-\gamma\,w=0`,
              no: t`This treats every holding as if it had variance 1 and no links to the others.`,
            },
          ],
        },
        why: t`The surface is a dome: its second derivative is $-\gamma\Sigma$, and variances are never negative. So the flat point is the top, and there is only one.`,
      },
      {
        say: t`Solve for the weights.`,
        tex: t`w=\frac1\gamma\,\Sigma^{-1}m`,
      },
      {
        say: t`Look at what $\gamma$ does. It multiplies every weight by the same number. So how bold you are changes how much you hold, but not what you hold.`,
        tex: t`\frac{w_i}{w_j}=\frac{(\Sigma^{-1}m)_i}{(\Sigma^{-1}m)_j}`,
        ask: {
          prompt: t`One investor has $\gamma=2$ and another $\gamma=8$. How do their ratios $w_i/w_j$ compare?`,
          options: [
            { tex: t`\frac{w_i}{w_j}=\frac{(\Sigma^{-1}m)_i}{(\Sigma^{-1}m)_j}` },
            {
              tex: t`\frac{w_i}{w_j}=\gamma\,\frac{(\Sigma^{-1}m)_i}{(\Sigma^{-1}m)_j}`,
              no: t`The factor $1/\gamma$ is in both $w_i$ and $w_j$, so it cancels.`,
            },
            {
              tex: t`\frac{w_i}{w_j}=\frac{m_i}{m_j}`,
              no: t`That would ignore risk. A holding that pays well but repeats the risk of another deserves less.`,
            },
          ],
        },
      },
      {
        say: t`If the holdings are uncorrelated, $\Sigma^{-1}$ is simple and the rule can be read off: weight each by its excess return over its variance.`,
        tex: t`w_i\;\propto\;\frac{\mu_i-r}{\sigma_i^2}`,
        why: t`With $\gamma=1$ this is also the Kelly bet for each holding, which is the next derivation. The two ideas meet: someone with log utility holds the best mix at Kelly size.`,
      },
    ],
  },
  {
    id: 'kelly',
    title: 'Why the best bet is edge over variance',
    lead: 'Stage 9 has a ridge, and stage 10 a price for standing on it. Both follow from watching the logarithm of your money.',
    sources: [
      { id: 'thorp', at: '7.1, 7.3' },
      { id: 'ruppert', at: '16.8' },
    ],
    steps: [
      {
        say: t`Keep a share $f$ of your money $V$ in something with return $\mu$ and volatility $\sigma$, and the rest in cash at $r$. Over a short time $\d t$`,
        tex: t`\frac{\d V}{V}=\big(r+f(\mu-r)\big)\d t+f\sigma\,\d W`,
      },
      {
        say: t`Money multiplies, so look at its logarithm. Itô’s formula brings a correction: half the variance comes off.`,
        tex: t`\d\ln V=\big(r+f(\mu-r)-\tfrac12f^2\sigma^2\big)\d t+f\sigma\,\d W`,
        ask: {
          prompt: t`Use $\d\ln V=\frac{\d V}{V}-\frac12\left(\frac{\d V}{V}\right)^2$ with $(\d W)^2=\d t$. What is $\d\ln V$?`,
          options: [
            { tex: t`\d\ln V=\big(r+f(\mu-r)-\tfrac12f^2\sigma^2\big)\d t+f\sigma\,\d W` },
            {
              tex: t`\d\ln V=\big(r+f(\mu-r)\big)\d t+f\sigma\,\d W`,
              no: t`This is the ordinary chain rule. The squared term is $f^2\sigma^2\,\d t$ and does not vanish.`,
            },
            {
              tex: t`\d\ln V=\big(r+f(\mu-r)-\tfrac12f\sigma^2\big)\d t+f\sigma\,\d W`,
              no: t`The deviation is $f\sigma$, so its square is $f^2\sigma^2$.`,
            },
          ],
        },
        why: t`A feel for it: lose 10% and then gain 10%, and you are at 99%. The shortfall of 1% is the square of 10%, and half of it is charged to each step.`,
      },
      {
        say: t`Over a long time the random part averages away. What remains is your growth rate, a parabola in $f$.`,
        tex: t`g(f)=r+f(\mu-r)-\tfrac12f^2\sigma^2`,
      },
      {
        say: t`Set $g'(f)=0$.`,
        tex: t`f^*=\frac{\mu-r}{\sigma^2},\qquad g(f^*)-r=\frac12\left(\frac{\mu-r}{\sigma}\right)^2`,
        ask: {
          prompt: t`Solve $g'(f)=0$ for the best share, and put it back into $g$.`,
          options: [
            {
              tex: t`f^*=\frac{\mu-r}{\sigma^2},\qquad g(f^*)-r=\frac12\left(\frac{\mu-r}{\sigma}\right)^2`,
            },
            {
              tex: t`f^*=\frac{\mu-r}{\sigma},\qquad g(f^*)-r=\frac12(\mu-r)`,
              no: t`$g'(f)=\mu-r-f\sigma^2$, so divide by the variance and not by the deviation.`,
            },
            {
              tex: t`f^*=\frac{2(\mu-r)}{\sigma^2},\qquad g(f^*)-r=0`,
              no: t`That is where the parabola comes back down to cash: twice the best size, and no extra growth.`,
            },
          ],
        },
      },
      {
        say: t`Bet $c$ times that. The extra growth is a share $2c-c^2$ of the best, so half Kelly keeps three quarters of it.`,
        tex: t`g(cf^*)-r=(2c-c^2)\cdot\frac12\left(\frac{\mu-r}{\sigma}\right)^2`,
      },
      {
        say: t`Now the falls. With $r=0$, $\ln V$ is a random walk with drift $a=(c-\frac{c^2}{2})\frac{\mu^2}{\sigma^2}$ and variance $s^2=c^2\frac{\mu^2}{\sigma^2}$ a year. The chance that such a walk ever drops by $\ln\frac1b$ is known:`,
        tex: t`P=\exp\!\left(-\frac{2a}{s^2}\ln\frac1b\right)=b^{\,2a/s^2}`,
        why: t`The process $e^{-2aX/s^2}$, with $X=\ln V$, is a martingale: its drift is $-\frac{2a}{s^2}a+\frac12\frac{4a^2}{s^4}s^2=0$. It starts at 1 and equals $b^{-2a/s^2}$ when the walk touches $\ln b$. If it never touches, $X$ runs off to infinity and the process goes to 0. So $1=P\cdot b^{-2a/s^2}$.`,
      },
      {
        say: t`Put in $a$ and $s^2$. The holding itself drops out. Only the size of the bet is left.`,
        tex: t`P(\text{ever falling to }b)=b^{\,\frac2c-1}`,
        ask: {
          prompt: t`Work out $\frac{2a}{s^2}$ with $a=(c-\frac{c^2}{2})\frac{\mu^2}{\sigma^2}$ and $s^2=c^2\frac{\mu^2}{\sigma^2}$.`,
          options: [
            { tex: t`P(\text{ever falling to }b)=b^{\,\frac2c-1}` },
            {
              tex: t`P(\text{ever falling to }b)=b^{\,2c-1}`,
              no: t`Then bigger bets would be safer. Check $c=2$: the growth is zero, so every fall must happen sooner or later.`,
            },
            {
              tex: t`P(\text{ever falling to }b)=b^{\,\frac1c}`,
              no: t`Right at $c=1$, but the correction $-\frac{c^2}{2}$ in the drift got lost.`,
            },
          ],
        },
      },
    ],
  },
];

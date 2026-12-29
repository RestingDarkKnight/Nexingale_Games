/** The two derivations of the order journey: who wins the race, and how fast to slice. */
import type { Working } from '../journey-frame';

const t = String.raw;

export const ORDER_WORKINGS: readonly Working[] = [
  {
    id: 'race',
    title: 'Why the race is an angle',
    lead: 'Stage 6 says the chance of a step up is an arctan. Here is where it comes from. The only assumption is that the two queues grow and shrink at random, equally fast and independently.',
    sources: [
      { id: 'cont-de-larrard', at: 'theorem 3' },
      { id: 'trades-quotes', at: '7.3.1' },
    ],
    steps: [
      {
        say: t`Let $x$ be the bid queue, $y$ the ask queue, and $p(x,y)$ the chance that the ask empties first. A moment later both queues have changed a little. Your chance now is the average of your chances then.`,
        tex: t`p(x,y)=\E\big[p(x+\d X,\;y+\d Y)\big]`,
        why: t`This is the rule of total probability: sort the futures by what the queues do in the next instant, and average. It holds at every point where neither queue is empty.`,
      },
      {
        say: t`Expand to second order. The steps average zero, have variance $s^2\,\d t$ each and are independent, so only two terms survive.`,
        tex: t`0=\tfrac12 s^2\left(\pdd{p}{x}+\pdd{p}{y}\right)\d t`,
        ask: {
          prompt: t`Expand to second order. $\d X$ and $\d Y$ average zero, have variance $s^2\,\d t$ and are independent. What is left?`,
          options: [
            { tex: t`0=\tfrac12 s^2\left(\pdd{p}{x}+\pdd{p}{y}\right)\d t` },
            {
              tex: t`0=s\left(\pd{p}{x}+\pd{p}{y}\right)\d t`,
              no: t`These terms are multiplied by $\E[\d X]$ and $\E[\d Y]$, and both are zero.`,
            },
            {
              tex: t`0=s^2\,\frac{\partial^2 p}{\partial x\,\partial y}\,\d t`,
              no: t`This one is multiplied by $\E[\d X\,\d Y]$, which is zero because the queues are independent.`,
            },
          ],
        },
      },
      {
        say: t`Divide by the constant. This is Laplace’s equation, the one that describes steady heat in a metal plate. Our plate is the corner $x>0$, $y>0$.`,
        tex: t`\pdd{p}{x}+\pdd{p}{y}=0`,
      },
      {
        say: t`On the edges the race is over. If the ask is empty the price has stepped up, and if the bid is empty it has stepped down.`,
        tex: t`p(x,0)=1,\qquad p(0,y)=0`,
        ask: {
          prompt: t`What is $p$ on the two edges, where one queue is already empty?`,
          options: [
            { tex: t`p(x,0)=1,\qquad p(0,y)=0` },
            {
              tex: t`p(x,0)=0,\qquad p(0,y)=1`,
              no: t`That is the chance of a step down. When $y=0$ the sellers are gone, so the price goes up.`,
            },
            {
              tex: t`p(x,0)=\tfrac12,\qquad p(0,y)=\tfrac12`,
              no: t`Nothing is uncertain on an edge: one side has already lost.`,
            },
          ],
        },
      },
      {
        say: t`Doubling both queues changes how long the race takes, not who wins. So $p$ depends only on direction. Measure that by the angle $\theta$ from the $y$ axis, and write Laplace’s equation in polar form.`,
        tex: t`\theta=\arctan\frac{x}{y},\qquad \frac{1}{r^2}\,\frac{\d^2p}{\d\theta^2}=0`,
        why: t`In polar coordinates Laplace’s equation is $p_{rr}+p_r/r+p_{\theta\theta}/r^2=0$. The first two terms vanish because $p$ does not depend on $r$.`,
      },
      {
        say: t`A second derivative of zero means a straight line in $\theta$. The bid-empty edge is $\theta=0$ and the ask-empty edge is $\theta=\pi/2$.`,
        tex: t`p=\frac{2}{\pi}\,\theta`,
        ask: {
          prompt: t`$p$ is a straight line in $\theta$. It is 0 at $\theta=0$ and 1 at $\theta=\pi/2$. Which line?`,
          options: [
            { tex: t`p=\frac{2}{\pi}\,\theta` },
            {
              tex: t`p=\frac{\pi}{2}\,\theta`,
              no: t`At $\theta=\pi/2$ this gives $\pi^2/4$, which is more than 1.`,
            },
            {
              tex: t`p=1-\frac{2}{\pi}\,\theta`,
              no: t`This is 1 when the bid is empty, which is the wrong way round.`,
            },
          ],
        },
      },
      {
        say: t`Put the queues back. Equal queues give $\arctan 1=\pi/4$ and so one half, as they must.`,
        tex: t`P(\text{up})=\frac{2}{\pi}\arctan\frac{\text{bid queue}}{\text{ask queue}}`,
        why: t`A bounded solution with these edges is unique, so this is the only answer. If the queues are correlated, the corner is squeezed or stretched first and the formula gains a term. Real queues also refill faster when short, so the model is a guide and not a promise.`,
      },
    ],
  },
  {
    id: 'schedule',
    title: 'Why the best schedule is a sinh',
    lead: 'Stage 10 trades cost against surprise. Almgren and Chriss turned that into one integral. The shape of the schedule falls out of it.',
    sources: [
      { id: 'almgren-chriss', at: 'section 2' },
      { id: 'trades-quotes', at: '21.2' },
    ],
    steps: [
      {
        say: t`You start with $X$ shares to buy and must have none left at $T$. Let $x(t)$ be what is still to buy, so you trade at speed $-\dot x$. Each share costs $\eta$ times the speed in impact, so impact costs`,
        tex: t`C=\int_0^T \eta\,\dot x^2\,\d t`,
        why: t`Cost per share is $\eta\,|\dot x|$ and you buy $|\dot x|\,\d t$ shares in each instant. Multiply the two.`,
      },
      {
        say: t`What you have not bought yet is exposed to the price, which moves with volatility $\sigma$. The variance adds up over time.`,
        tex: t`V=\int_0^T \sigma^2x^2\,\d t`,
        ask: {
          prompt: t`While $x$ shares are still to buy, a price move of $\d S$ costs you $x\,\d S$. With $\operatorname{Var}(\d S)=\sigma^2\,\d t$, what is the variance over the day?`,
          options: [
            { tex: t`V=\int_0^T \sigma^2x^2\,\d t` },
            {
              tex: t`V=\int_0^T \sigma x\,\d t`,
              no: t`Variances add, standard deviations do not. Square $\sigma x$ first.`,
            },
            {
              tex: t`V=\sigma^2X^2T`,
              no: t`That is the risk of waiting with the whole order until the end. Yours shrinks as you buy.`,
            },
          ],
        },
      },
      {
        say: t`Let $\lambda$ say how much you dislike variance. Choose the path that makes the total smallest.`,
        tex: t`\min_x\int_0^T\left(\eta\,\dot x^2+\lambda\sigma^2x^2\right)\d t`,
      },
      {
        say: t`The Euler–Lagrange equation says that along the best path, no small bend can lower the total.`,
        tex: t`\ddot x=\kappa^2x,\qquad \kappa^2=\frac{\lambda\sigma^2}{\eta}`,
        ask: {
          prompt: t`For $L=\eta\dot x^2+\lambda\sigma^2x^2$, use $\frac{\d}{\d t}\frac{\partial L}{\partial\dot x}=\frac{\partial L}{\partial x}$. What do you get?`,
          options: [
            { tex: t`\ddot x=\kappa^2x,\qquad \kappa^2=\frac{\lambda\sigma^2}{\eta}` },
            {
              tex: t`\ddot x=-\kappa^2x,\qquad \kappa^2=\frac{\lambda\sigma^2}{\eta}`,
              no: t`Check the sign: $2\eta\ddot x=2\lambda\sigma^2x$. A minus would make the holding swing like a pendulum.`,
            },
            {
              tex: t`\ddot x=\kappa^2x,\qquad \kappa^2=\frac{\eta}{\lambda\sigma^2}`,
              no: t`Upside down. More fear or more volatility should mean more hurry.`,
            },
          ],
        },
      },
      {
        say: t`The solutions are growing and shrinking exponentials. Only one mixture starts at $X$ and ends at zero.`,
        tex: t`x(t)=X\,\frac{\sinh\kappa(T-t)}{\sinh\kappa T}`,
        ask: {
          prompt: t`Which solution of $\ddot x=\kappa^2x$ has $x(0)=X$ and $x(T)=0$?`,
          options: [
            { tex: t`x(t)=X\,\frac{\sinh\kappa(T-t)}{\sinh\kappa T}` },
            {
              tex: t`x(t)=X\,e^{-\kappa t}`,
              no: t`It starts right but never reaches zero, so the order is not finished at $T$.`,
            },
            {
              tex: t`x(t)=X\,\frac{\cosh\kappa(T-t)}{\cosh\kappa T}`,
              no: t`At $t=T$ this is $X/\cosh\kappa T$, which is not zero.`,
            },
          ],
        },
      },
      {
        say: t`When you do not fear risk, $\kappa\to0$ and $\sinh z\approx z$. The curve becomes a straight line: the same number of shares every minute.`,
        tex: t`x(t)\to X\left(1-\frac{t}{T}\right)`,
        why: t`This even schedule is called TWAP. It is the cheapest plan of all, and the riskiest of this family.`,
      },
    ],
  },
];

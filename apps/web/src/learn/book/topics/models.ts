/** 17.4 Queues as Markov chains, 17.5 order flow that remembers, 17.6 the limit, 17.7 simulation. */
import type { Section } from '../../course/types';

const t = String.raw;

const queues: Section = {
  id: 'queues',
  title: 'Which queue runs dry first?',
  plain:
    'Two queues stand face to face, buyers on the left and sellers on the right. People join, people are served, people lose patience and leave. When the right queue is empty the price goes up a tick. When the left one is empty it goes down. So the question where the price goes next is a race between two queues. And you can see their lengths.',
  sources: [
    { id: 'trades-quotes', at: 'ch. 5 and 7' },
    { id: 'cont-stoikov-talreja', at: 'sections 3 and 4' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'The queue model',
      lines: [
        t`At the best price, orders of equal size join at rate $\lambda$. Market orders take the first in line at rate $\mu$. Each waiting order is cancelled at rate $\theta$. All of it is Poisson, topic 6.3. So the length $n$ is a chain in continuous time, topic 6.4, which goes`,
        { tex: t`n\to n+1\ \text{at rate }\lambda,\qquad n\to n-1\ \text{at rate }\mu+\theta n` },
      ],
    },
    {
      kind: 'derive',
      id: 'empty',
      title: 'How long does one queue live?',
      steps: [
        {
          say: t`First without cancellations, and with $\mu>\lambda$. Let $T_n$ be the mean time until a queue of $n$ is empty. To get to zero it must first lose one, then another one, and so on, and each such step is the same problem.`,
          tex: t`T_n=n\,T_1`,
        },
        {
          say: t`Look at $T_1$. The first event comes after a mean time of $\tfrac1{\lambda+\mu}$. With chance $\tfrac{\lambda}{\lambda+\mu}$ it was a new order. What then?`,
          tex: t`T_1=\frac1{\lambda+\mu}+\frac\lambda{\lambda+\mu}\,2T_1`,
          ask: {
            prompt: 'Now the queue has two orders. How long from there?',
            options: [
              { tex: t`2T_1` },
              { tex: t`T_1`, no: 'It has two orders to lose, not one.' },
              { tex: t`0`, no: 'It is not empty.' },
            ],
          },
        },
        {
          say: t`Solve.`,
          tex: t`T_1=\frac1{\mu-\lambda},\qquad T_n=\frac n{\mu-\lambda}`,
          why: t`Water runs out at $\mu-\lambda$ and there are $n$ litres. When $\lambda$ comes near $\mu$ the time grows without limit: a queue can stay for very long although it is always about to end.`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'race',
      title: 'The race',
      steps: [
        {
          say: t`Let $u(b,a)$ be the chance that the ask queue of $a$ orders empties before the bid queue of $b$. That is the chance that the price moves up next. The ends are clear.`,
          tex: t`u(b,0)=1,\qquad u(0,a)=0`,
        },
        {
          say: t`In between, look at the next event. Call $r_n=\mu+\theta n$ the rate at which a queue of $n$ loses one. There are four things that can happen.`,
          tex: t`\begin{aligned}u(b,a)=\tfrac1R\big[&r_a\,u(b,a-1)+r_b\,u(b-1,a)\\&+\lambda\,u(b,a+1)+\lambda\,u(b+1,a)\big]\end{aligned}`,
          ask: {
            prompt: 'What is R, so that the weights are chances?',
            options: [
              { tex: t`r_a+r_b+2\lambda` },
              { tex: t`r_a+r_b`, no: 'New orders happen too.' },
              { tex: t`4`, no: 'The four events have different rates.' },
            ],
          },
          why: t`Each value is a mean of its four neighbours, as in the gambler’s ruin of topic 6.1. A computer starts with any guess and repeats this line until nothing changes. That takes a few thousandths of a second.`,
        },
      ],
    },
    { kind: 'widget', id: 'race' },
    {
      kind: 'example',
      title: 'Example: check it against Tokyo',
      ask: [
        t`Rama Cont, Sasha Stoikov and Rishi Talreja measured $\lambda=1.85$, $\mu=0.94$ and $\theta=0.71$ for a share in Tokyo, at one tick of spread. What does the model say for one order at the bid and two at the ask? For five and one? What really happened?`,
      ],
      work: [
        t`The model gives $u(1,2)=34\%$ and $u(5,1)=81\%$. In the data the price rose in $30\%$ and $82\%$ of such cases. Three rates, measured by counting, and the chain predicts the next move about right.`,
      ],
    },
    {
      kind: 'result',
      title: 'The micro-price',
      lines: [
        t`If the bid queue is long and the ask queue short, the next move is probably up. So the fair price is not in the middle. With sizes $b$ and $a$, a simple and good correction is`,
        { tex: t`P=\frac{b\cdot\text{ask}+a\cdot\text{bid}}{a+b}` },
        t`A long bid queue pulls the price towards the ask. It uses $\tfrac b{a+b}$ as the chance to go up, which is exact for two queues that take turns, one losing what the other gains.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, will I be filled?',
      ask: [
        t`Rates as in Tokyo. Three orders wait at the ask. You join the bid as number $8$, or you are already number $1$. What is the chance to trade before the ask is gone?`,
      ],
      work: [
        t`For you only the people ahead count. Those who join later stand behind. Your place moves up at rate $\mu+\theta(m-1)$, since each of the $m-1$ ahead may also leave. The same kind of table gives $38\%$ at place $8$ and $79\%$ at place $1$. With the rule from topic 17.2, which needed $50\%$, the first order is worth keeping and the other one is not.`,
      ],
    },
    {
      kind: 'care',
      title: 'Everyone sees the same queues',
      lines: [
        t`If the bid is long, everyone wants to buy at the ask before it goes, so it goes faster. And whoever wants the price up may post large bids without meaning them. That is spoofing, and it is a crime in India as in most places. A signal that everyone sees is weak, gets quick, and gets faked. The gain from it is mostly smaller than the spread. It is good for deciding when to trade, and hardly ever a reason to trade.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$\mu=2$ and $\lambda=1.9$ per second, no cancellations. How long does a queue of $30$ live on average?`,
      ],
      work: [t`$\tfrac{30}{0.1}=300$ seconds, though $30$ orders alone would be served in $15$.`],
    },
    {
      ask: [
        t`With $\mu=1$, $\lambda=6$ and $\theta=0.1$, at which length does a queue neither grow nor shrink?`,
      ],
      work: [
        t`$\lambda=\mu+\theta n$ gives $n=50$. Cancellations are like a spring: a long queue loses more. It hovers around $50$ and empties only by rare bad luck.`,
      ],
    },
    {
      ask: [t`Compute $u(1,1)$ without a computer. Then say why $u(b,a)+u(a,b)=1$.`],
      work: [
        t`$\tfrac12$. Swap the names of buyers and sellers: the rules stay the same, and up becomes down. One of the two queues must empty first, so the chances add to one.`,
      ],
    },
    {
      ask: [t`Bid ₹100.00 with $900$ shares, ask ₹100.05 with $100$. What is the micro-price?`],
      work: [
        t`$\tfrac{900\cdot100.05+100\cdot100.00}{1000}$ is ₹100.045. If you want to buy one share, take it now.`,
      ],
    },
    {
      ask: [
        t`Your order is one of $n$ at the bid, no cancellations and none join the ask. The ask has $a$ orders. Both sides are hit at rate $\mu$. When is your chance to be filled above $\tfrac12$?`,
      ],
      work: [
        t`Each event is a hit on the bid or the ask, like a fair coin. You win if $n$ heads come before $a$ tails, so for $n<a$. For $n=a$ it is $\tfrac12$.`,
      ],
    },
  ],
};

const flow: Section = {
  id: 'order-flow',
  title: 'Orders come in families',
  plain:
    'Raindrops fall without knowing of each other. Trades do not. One trade wakes ten machines, their trades wake others, and then it is quiet again. And after a buy the next order is more often a buy, not only for seconds but for days. The first is a fever, the second is somebody large, hiding.',
  sources: [{ id: 'trades-quotes', at: 'ch. 9 and 10' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Hawkes process',
      lines: [
        t`Events come at a rate that rises with each event and then fades. With a calm rate $\phi_0$, a strength $g$ and a fading speed $\omega$:`,
        { tex: t`\phi(t)=\phi_0+\sum_{t_i<t}g\,\omega\,e^{-\omega(t-t_i)}` },
        t`Each event adds $g$ events on average, since the area under $g\omega e^{-\omega t}$ is $g$. So $g$ is the number of children, and it must be below $1$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'families',
      title: 'How much is echo?',
      steps: [
        {
          say: t`Events that come by themselves are parents. Each has $g$ children, each child has $g$ children, and so on. How large is a family?`,
          tex: t`1+g+g^2+\dots=\frac1{1-g}`,
          ask: {
            prompt: 'Sum the generations.',
            options: [
              { tex: t`\tfrac1{1-g}` },
              { tex: t`1+g`, no: 'Children have children.' },
              { tex: t`\tfrac g{1-g}`, no: 'Count the parent too.' },
            ],
          },
        },
        {
          say: t`So the mean rate is that of the parents times the size of a family.`,
          tex: t`\bar\phi=\frac{\phi_0}{1-g}`,
          why: t`The share of events that are answers to other events is just $g$. For many markets the estimates are near $0.8$ or higher. News makes one trade in five. The market makes the rest itself.`,
        },
        {
          say: t`And the bursts? Count events in long windows. Each family of size $S$ comes at once, so the variance over the mean is that of a sum of random size.`,
          tex: t`\frac{\operatorname{Var}}{\text{mean}}=\frac{\E[S^2]}{\E[S]}=\frac1{(1-g)^2}`,
          why: t`For Poisson it is $1$. For $g=0.8$ it is $25$. It uses $\E[S^2]=\tfrac1{(1-g)^3}$, which you prove in a problem below. You can also read it backwards: count, divide, and get $g$ with one line of code.`,
        },
      ],
    },
    { kind: 'widget', id: 'hawkes' },
    {
      kind: 'example',
      title: 'Example: how feverish is this share?',
      ask: [
        t`A share has $40$ trades a minute on average. Over windows of ten minutes the count has a variance of $6400$. Estimate $g$ and the rate of parents.`,
      ],
      work: [
        t`The mean is $400$, so variance over mean is $16$ and $1-g=\tfrac14$. So $g=0.75$, and $10$ trades a minute come by themselves. First take out the daily rhythm, busy open and quiet lunch, or it will look like fever.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Now the direction. Write $+1$ for each buy that takes and $-1$ for each sell. Measured on real shares, the correlation between two signs $\ell$ trades apart falls like $\ell^{-\gamma}$ with $\gamma$ near $\tfrac12$. That is slow: the sum of all these correlations is infinite. This is long memory. Why should the market remember a buy from yesterday?`,
      ],
    },
    {
      kind: 'derive',
      id: 'split',
      title: 'The elephant in small steps',
      steps: [
        {
          say: t`Someone wants to buy far more than the book holds, so they split it into $L$ small orders. Suppose such sizes have a power law, topic 16.4.`,
          tex: t`P(L>\ell)\approx\ell^{-\zeta}`,
        },
        {
          say: t`Pick a random small order. It is more likely to come from a large job, in proportion to $L$. How likely does its job go on for another $\ell$ orders?`,
          tex: t`\propto\int_\ell^\infty L\cdot L^{-1-\zeta}\,dL\propto\ell^{\,1-\zeta}`,
          ask: {
            prompt: 'Integrate the power.',
            options: [
              { tex: t`\ell^{1-\zeta}` },
              {
                tex: t`\ell^{-\zeta}`,
                no: 'Weighting by size makes the tail heavier by one power.',
              },
              { tex: t`e^{-\ell}`, no: 'A power stays a power.' },
            ],
          },
        },
        {
          say: t`Two orders of one job have the same sign, others are unrelated. So the correlation of signs falls with the same power.`,
          tex: t`C(\ell)\sim\ell^{-\gamma},\qquad\gamma=\zeta-1`,
          why: t`Large jobs were found to have $\zeta$ near $1.5$. That gives $\gamma=0.5$, just as measured! The argument is by Fabrizio Lillo, Szabolcs Mike and Doyne Farmer. Where broker codes are public you can even see that it is the same broker who keeps buying, not a herd.`,
        },
      ],
    },
    { kind: 'widget', id: 'splits' },
    {
      kind: 'example',
      title: 'Example: what is the next order?',
      ask: [
        t`$C(\ell)=0.5\,\ell^{-1/2}$. You see a buy. How likely is the order $100$ trades later a buy? And $10{,}000$ trades later?`,
      ],
      work: [
        t`$C(100)=0.05$, and the chance is $\tfrac{1+0.05}2=52.5\%$. After $10{,}000$ trades, hours or days later, it is $50.25\%$. Tiny, and yet far from nothing: with many past signs added up, the next one can be guessed well.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, why split at all?',
      ask: [
        t`You want ₹200 crore of a share that trades ₹100 crore a day, with $2\%$ daily volatility. You take $20\%$ of the volume. How long does it take and what is the danger? What would happen if you showed the whole order?`,
      ],
      work: [
        t`Ten days, in which the price typically moves $2\sqrt{10}=6.3\%$. But the book shows perhaps ₹2 crore. If you show ₹200 crore, every seller waits for a better price and others buy ahead of you. So everyone large hides and works slowly. That is where the long memory comes from. How to do it best is topic 18.5.`,
      ],
    },
    {
      kind: 'care',
      title: 'If orders can be foretold, why not the price?',
      lines: [
        t`Here is the most beautiful puzzle of this subject. Signs are easy to predict, buys push the price up, and yet returns are nearly unpredictable. So a buy that everyone expects must push less than one that surprises. Sellers line up in advance. Topic 18.4 turns this into a formula.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$g=0.9$ and the mean rate is $5$ trades a second. How many come by themselves? How large is variance over mean?`,
      ],
      work: [t`$5\cdot0.1=0.5$ a second. $\tfrac1{0.01}=100$.`],
    },
    {
      ask: [
        t`Prove $\E[S^2]=\tfrac1{(1-g)^3}$ if each event has a Poisson number of children with mean $g$.`,
      ],
      work: [
        t`$S=1+\sum_{i=1}^KS_i$ with $K$ Poisson. The variance of such a sum is $g\,\E[S^2]$, topic 3.2. So with $x=\E[S^2]$: $x-\tfrac1{(1-g)^2}=g\,x$, which gives $x=\tfrac1{(1-g)^3}$.`,
      ],
    },
    {
      ask: [t`What happens for $g=1.05$? Could a market be there for a short while?`],
      work: [
        t`Each generation is larger than the last, so activity explodes. For a short time that is a good picture of a panic. It ends since money or patience runs out, or an exchange stops trading.`,
      ],
    },
    {
      ask: [t`Sizes of large jobs had $\zeta=2.2$. What would $\gamma$ be? Is that long memory?`],
      work: [
        t`$\gamma=1.2$. The sum of $\ell^{-1.2}$ is finite, so it is not. Long memory needs $\gamma<1$.`,
      ],
    },
    {
      ask: [
        t`How long does the memory of a family last, if one event excites others for about $\tfrac1\omega=2$ seconds and $g=0.9$?`,
      ],
      work: [
        t`About $\tfrac1{\omega(1-g)}=20$ seconds. The excess of the rate decays at speed $\omega(1-g)$, since the family keeps renewing it.`,
      ],
    },
  ],
};

const limit: Section = {
  id: 'limit',
  title: 'Step back until the orders blur',
  plain:
    'A photo in a newspaper is made of dots. Up close you see dots, from an arm’s length a face. The same helps here. In a busy share thousands of orders arrive in ten seconds. Step back and a queue is no longer a count but a wandering level, a Brownian motion. And the whole book is no longer a list but a curve that follows an equation like that of heat.',
  sources: [
    { id: 'cont-de-larrard', at: 'sections 4 and 5' },
    { id: 'trades-quotes', at: 'ch. 7.3 and 8.7' },
    { id: 'order-book-framework', at: 'sections 2 and 5' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Rama Cont and Adrien de Larrard count for Citigroup in June 2008: $4469$ orders in ten seconds, and $12{,}499$ price changes a day. That is one change every two seconds, with over eight hundred orders in between. By the central limit theorem, topic 4.4, it hardly matters how single orders are distributed. The two best queues become a point $(b,a)$ that wanders in a quarter of a plane, until it hits an edge. Then the price moves a tick and the point starts afresh inside.`,
      ],
    },
    {
      kind: 'derive',
      id: 'angle',
      title: 'The race as an angle',
      steps: [
        {
          say: t`Both queues wander without drift, equally fast and independently. The chance $u(b,a)$ that the ask empties first is a martingale along the path. By Itô, topic 8.4:`,
          tex: t`\frac{\partial^2u}{\partial b^2}+\frac{\partial^2u}{\partial a^2}=0`,
          ask: {
            prompt: 'No drift allowed. Which equation remains?',
            options: [
              { tex: t`u_{bb}+u_{aa}=0` },
              {
                tex: t`u_b+u_a=0`,
                no: 'There is no drift in the queues, so no first derivatives.',
              },
              { tex: t`u_{ba}=0`, no: 'That one belongs to the correlation, which is zero here.' },
            ],
          },
          why: t`This is Laplace’s equation. It also describes the heat in a metal plate whose edges are kept at fixed temperatures. Here one edge is at $1$ and the other at $0$.`,
        },
        {
          say: t`On the edge $a=0$ it must be $1$, on the edge $b=0$ it must be $0$. The edges are two rays from the corner. Which function is constant along every ray and satisfies the equation?`,
          tex: t`\varphi=\arctan\frac ba`,
          why: t`The angle. You can check that its two second derivatives cancel: they are $\mp\tfrac{2ab}{(a^2+b^2)^2}$.`,
        },
        {
          say: t`The angle runs from $0$ to $\tfrac\pi2$. Scale it.`,
          tex: t`u(b,a)=\frac2\pi\arctan\frac ba`,
        },
        {
          say: t`If the queues have correlation $\rho$, stretch the plane until they are independent. The corner gets a new angle, and`,
          tex: t`\begin{aligned}u&=\frac12-\frac{\arctan\!\big(k\,\frac{a-b}{a+b}\big)}{2\arctan k},\\k&=\sqrt{\tfrac{1+\rho}{1-\rho}}\end{aligned}`,
          why: t`For $\rho\to-1$ it becomes the plain share $\tfrac b{a+b}$. That is the micro-price of topic 17.4.`,
        },
      ],
    },
    { kind: 'widget', id: 'wedge' },
    {
      kind: 'example',
      title: 'Example: three hundred against nine hundred',
      ask: [
        t`$300$ lots wait at the bid and $900$ at the ask. How likely does the price rise next, for independent queues, and for $\rho=-0.7$?`,
      ],
      work: [
        t`$\tfrac2\pi\arctan\tfrac13=20.5\%$. With $\rho=-0.7$ it is $24\%$, and the plain share is $25\%$. When you see only sizes and not the orders themselves, you can still say this much.`,
      ],
    },
    {
      kind: 'derive',
      id: 'wait',
      title: 'How long until the price moves?',
      steps: [
        {
          say: t`A queue of size $v$ wanders with variance $\sigma^2$ per second. The chance that it has not hit zero by time $t$ is known from the reflection of topic 8.2. For long times it is`,
          tex: t`P(T_v>t)\approx\frac{v}{\sigma}\sqrt{\frac2{\pi t}}`,
        },
        {
          say: t`The price waits as long as both queues live. Multiply.`,
          tex: t`P(T>t)\approx\frac{2\,a\,b}{\pi\sigma^2\,t}`,
          ask: {
            prompt: 'The two roots of t multiply. What is the mean of T?',
            options: [
              { tex: t`\text{Infinite}` },
              { tex: t`\tfrac{2ab}{\pi\sigma^2}`, no: 'Integrate one over t up to infinity.' },
              { tex: t`0`, no: 'The price does wait.' },
            ],
          },
          why: t`The area under $\tfrac1t$ has no end. So waiting times between price moves are very uneven: mostly short, sometimes very long. In data the waits are like that. In real books cancellations and drift cut the longest ones off.`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'curve',
      title: 'The book as a curve',
      steps: [
        {
          say: t`Now all prices. Let $v(x)$ be the number of sell orders at distance $x$ from the price. New ones arrive at rate $\lambda$ everywhere, each is cancelled at rate $\nu$, and the price wanders below them, which smears the curve with strength $D$. In balance:`,
          tex: t`D\,v''+\lambda-\nu\,v=0`,
        },
        {
          say: t`At the price itself orders are eaten, $v(0)=0$. Far away the curve is flat. Solve.`,
          tex: t`v(x)=\frac\lambda\nu\Big(1-e^{-x/\ell}\Big),\qquad\ell=\sqrt{\tfrac D\nu}`,
          ask: {
            prompt: 'Far away v is flat, so its second derivative is zero. Which level is that?',
            options: [
              { tex: t`\tfrac\lambda\nu` },
              { tex: t`\lambda\nu`, no: 'Arrivals must equal cancellations.' },
              { tex: t`0`, no: 'New orders keep coming.' },
            ],
          },
        },
        {
          say: t`Close to the price it is a straight line. How much stands within a distance $x$?`,
          tex: t`Q(x)\approx\int_0^x\frac{\lambda}{\nu\ell}\,y\,dy=\frac{\lambda}{2\nu\ell}\,x^2`,
        },
        {
          say: t`So to buy $Q$ you must push the price by`,
          tex: t`x=\sqrt{\frac{2\nu\ell}{\lambda}\,Q}`,
          why: t`A square root! Near the price the book is a V, thin exactly where everyone looks. Twice the size costs only $41\%$ more push. This is one of the best explanations for the law that we meet in topic 18.4.`,
        },
      ],
    },
    { kind: 'widget', id: 'deep' },
    {
      kind: 'example',
      title: 'Example: on the desk, which picture for which clock?',
      ask: [
        t`Name a good model for a market maker who thinks in milliseconds, for an algorithm that buys over an hour, and for an option hedger.`,
      ],
      work: [
        t`Milliseconds: single orders and queues, topic 17.4. An hour: queues as Brownian motion, or only a price with impact, topic 18.5. A day: the price alone, part 8. No picture is the true one. Choose the coarsest one that still shows what you decide on.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Many such models exist. Rama Cont, Pierre Degond and Lifan Xuan put them into one frame with two parts. The order flow says at random what arrives where. The clearing rule then matches all buys and sells that cross, and that part has no chance in it. Chains, Brownian queues and curves differ only in the first part. It is also a good way to write a program, as we do next.`,
      ],
    },
    {
      kind: 'care',
      title: 'What blurs away',
      lines: [
        t`In the blur nobody has a place in the queue, no order is hidden, and no one reacts to anyone. The formula for $u$ also assumes that queues have no pull towards a usual length. Real curves of $u$ against the share $\tfrac b{a+b}$ are flatter in the middle and steeper at the ends. Bouchaud and co-authors trace that to cancellations, which pull long queues back.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$b=2a$, independent queues. What is the chance to go up? Compare with the plain share.`,
      ],
      work: [t`$\tfrac2\pi\arctan2=70.5\%$ against $66.7\%$.`],
    },
    {
      ask: [t`Show that $u(b,a)+u(a,b)=1$ in the angle formula.`],
      work: [t`$\arctan x+\arctan\tfrac1x=\tfrac\pi2$ for $x>0$. The two angles fill the corner.`],
    },
    {
      ask: [
        t`Orders arrive twice as fast at each price and are cancelled as before. How much less does buying the same size push the price?`,
      ],
      work: [
        t`$x$ goes with $\tfrac1{\sqrt\lambda}$, so by a factor $\tfrac1{\sqrt2}$: $29\%$ less.`,
      ],
    },
    {
      ask: [
        t`A price moves by one tick $\delta$ up or down like a coin, $N$ times a day. What is the daily volatility? For ₹0.05 and $10{,}000$ moves?`,
      ],
      work: [
        t`$\delta\sqrt N$ = ₹5. So volatility over a day comes from the speed at which queues empty. That is how Cont and de Larrard link the two.`,
      ],
    },
    {
      ask: [t`Verify that $v=\tfrac\lambda\nu(1-e^{-x/\ell})$ solves $Dv''+\lambda-\nu v=0$.`],
      work: [
        t`$v''=-\tfrac{\lambda}{\nu\ell^2}e^{-x/\ell}$ and $D=\nu\ell^2$, so $Dv''=-\lambda e^{-x/\ell}$. And $\lambda-\nu v=\lambda e^{-x/\ell}$. They cancel.`,
      ],
    },
  ],
};

const simulate: Section = {
  id: 'simulate',
  title: 'A market without a single thought',
  plain:
    'Let people post, take and cancel completely at random, like monkeys at keyboards. Do you get chaos? No. You get a spread, a book with a shape, and a price that wanders like a real one. So part of what looks like the wisdom of the market is only the wisdom of its rules. And what the monkeys get wrong shows where the thinking is.',
  sources: [
    { id: 'trades-quotes', at: 'ch. 8' },
    { id: 'jax-lob', at: 'sections 3 to 6' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'The zero-intelligence model',
      lines: [
        t`At each price up to $K$ ticks from the other side, new limit orders arrive at rate $\lambda$. Market orders arrive at rate $\mu$ on each side. Each waiting order is cancelled at rate $\nu$. All have size one, and nothing depends on anything else. It is also called the Santa Fe model, after the institute where Doyne Farmer and others built it.`,
      ],
    },
    {
      kind: 'derive',
      id: 'balance',
      title: 'How many orders wait?',
      steps: [
        {
          say: t`Let $N$ be the number of waiting orders, both sides together. What comes in per second?`,
          tex: t`2K\lambda`,
        },
        {
          say: t`And what goes out?`,
          tex: t`2\mu+\nu N`,
          ask: {
            prompt: 'Trades on both sides, and cancellations.',
            options: [
              { tex: t`2\mu+\nu N` },
              { tex: t`2\mu+\nu`, no: 'Each of the N orders may be cancelled.' },
              { tex: t`2\mu`, no: 'Most orders are cancelled and never trade.' },
            ],
          },
        },
        {
          say: t`In the long run both are equal.`,
          tex: t`N=\frac{2\,(K\lambda-\mu)}{\nu}`,
          why: t`With $K=12$, $\lambda=0.5$, $\mu=1$, $\nu=0.1$ this is $100$. Our simulation finds $99.6$. Always look for such a balance before you trust a simulator. It finds most bugs.`,
        },
      ],
    },
    {
      kind: 'definition',
      term: 'The simulation in four lines',
      lines: [
        t`Add up all rates: $R=2K\lambda+2\mu+\nu N$. Wait an exponential time with rate $R$. Pick one event with chance equal to its rate over $R$. Hand it to the matching engine, and start again. It is exact, with no small time steps. This is the method of topic 6.4.`,
      ],
    },
    { kind: 'widget', id: 'market' },
    {
      kind: 'example',
      title: 'Example: turn one knob at a time',
      ask: [
        t`Start from $\lambda=0.5$, $\mu=1$, $\nu=0.1$ with $K=12$. What does each change do to the mean spread?`,
      ],
      work: [
        t`At the start it is $1.8$ ticks with $100$ orders waiting. Half the limit orders: $3.0$. Twice the market orders: $2.7$. Half as many: $1.3$. Three times the cancellations: $2.3$. So a spread needs no greed and no fear to exist. It is where posting and taking balance.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: where the monkeys fail',
      ask: [
        t`In that market the volatility of the mid, per event, is $0.19$ ticks measured from event to event, and $0.10$ over a thousand events. What does this mean? What would a clever trader do?`,
      ],
      work: [
        t`The signature plot falls, so moves tend to turn back. In real markets it is nearly flat. A trader could buy after a fall, sell after a rise, and earn. In reality many already do, and that has made prices unpredictable. The gap between the monkeys and the market is the work of the thinkers.`,
      ],
    },
    {
      kind: 'table',
      head: ['', 'Random traders', 'Real markets'],
      rows: [
        ['Spread and depth', 'About right, from three rates', 'Yes'],
        ['Volatility over short times', 'Too much bounce', 'Nearly flat'],
        ['Fat tails', 'No', 'Yes'],
        ['Bursts and memory in signs', 'No', 'Yes'],
        ['Reaction to your order', 'None, except through the book', 'Others see you, and move'],
      ],
    },
    {
      kind: 'text',
      lines: [
        t`How do you test a trading machine then? You can replay a recorded day, but nobody in the recording reacts to you. You can simulate, but the simulated traders are too simple. Or you can mix both, and train on very many books at once. Sascha Frey and co-authors rebuilt the matching engine so that a graphics card runs a thousand books side by side. Each price level loses its clever structure and becomes a plain list of fixed length, which is slower for one book and far faster for a thousand.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, is it fast enough?',
      ask: [
        t`Their engine needs $2.6$ millionths of a second for a limit order when $1000$ books run together, against $5.3$ on one ordinary core. Your machine must see $200$ million orders to learn. How long is that? What limits you after that?`,
      ],
      work: [
        t`$520$ seconds against $1060$. The larger gain comes from learning on the same card, with nothing copied back and forth: they report training at least $7$ times faster. After that the limit is not speed. It is that all these orders come from a model that is wrong somewhere, and the machine will find that place first.`,
      ],
    },
    {
      kind: 'care',
      title: 'Test the engine like a bank tests its vault',
      lines: [
        t`Check after each event: the bid is below the ask, no size is negative, shares bought equal shares sold, the older order went first. Then check averages against a balance like the one above. Then run it backwards against a recorded day. A matching engine with one small bug produces beautiful profits.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$K=10$, $\lambda=1$, $\mu=2$, $\nu=0.2$. How many orders wait? What share of new orders is ever traded?`,
      ],
      work: [
        t`$N=\tfrac{2(10-2)}{0.2}=80$. Trades are $2\mu=4$ of $20$ per second, so $20\%$. The other $80\%$ are cancelled. In real markets it is even more.`,
      ],
    },
    {
      ask: [t`All three rates double. What happens to the mean spread? To volatility per second?`],
      work: [
        t`The spread stays: it is the same film, played twice as fast. The variance per second doubles, so volatility grows by $41\%$. Only ratios of rates can decide about sizes in ticks.`,
      ],
    },
    {
      ask: [
        t`Why is it wrong to simulate with fixed steps of one second and at most one event in each?`,
      ],
      work: [
        t`In a busy second many events happen, and you would lose all but one. In a quiet one you waste work. And orders within one step would have no order in time, which is what priority is about.`,
      ],
    },
    {
      ask: [
        t`You replay a recorded day and buy $30\%$ of all volume. Your test shows a small cost. What is wrong?`,
      ],
      work: [
        t`In the recording the sellers come back as if you had never bought. In reality they would see you and ask for more. The replay has no impact in it. For $0.1\%$ of the volume it may be fine.`,
      ],
    },
    {
      ask: [
        t`Draw a waiting time with rate $R=4$ from the even number $U=0.8647$. Which formula, which value?`,
      ],
      work: [
        t`$-\tfrac{\ln(1-U)}R=\tfrac{2.0}{4}=0.5$ seconds, by the inverse method of topic 6.6.`,
      ],
    },
  ],
};

export const QUEUES = [queues];
export const FLOW = [flow];
export const LIMIT = [limit];
export const SIMULATE = [simulate];

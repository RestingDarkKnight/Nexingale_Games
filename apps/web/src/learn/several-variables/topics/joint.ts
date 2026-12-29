/** 3.1 Joint distributions: two numbers at once, and what one says about the other. */
import type { Section } from '../../course/types';

const t = String.raw;

const joint: Section = {
  id: 'joint',
  title: 'Two numbers at once',
  plain:
    'Knowing how each of two shares behaves is not enough. You must know how they behave together. A joint distribution is a table, or a landscape, that holds everything about the pair.',
  sources: [{ id: 'pishro-nik', at: '5.1.1, 5.2.1' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Joint distribution',
      lines: [
        t`For discrete $X$ and $Y$ the joint PMF is $p(x,y)=P(X=x,\,Y=y)$. For continuous ones the joint density $f(x,y)$ gives chances as volumes:`,
        { tex: t`P\big((X,Y)\in A\big)=\iint_Af(x,y)\,dx\,dy` },
      ],
    },
    {
      kind: 'table',
      head: ['', 'B falls', 'B flat', 'B rises', 'A alone'],
      rows: [
        ['A falls', '0.20', '0.05', '0.05', '0.30'],
        ['A flat', '0.05', '0.15', '0.10', '0.30'],
        ['A rises', '0.05', '0.10', '0.25', '0.40'],
        ['B alone', '0.30', '0.30', '0.40', '1.00'],
      ],
    },
    {
      kind: 'result',
      title: 'Marginals: read the edges',
      lines: [
        t`Add along a row or column, and the other variable is gone:`,
        { tex: t`p_X(x)=\sum_yp(x,y),\qquad f_X(x)=\int_{-\infty}^\infty f(x,y)\,dy` },
        t`The joint gives the marginals. The marginals do not give the joint. Many tables have the same edges.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the edges hide the risk',
      ask: [t`Two loans each default with chance $0.1$. What can the chance be that both do?`],
      work: [
        t`The edges are fixed, so one number $c=P(\text{both})$ fills the whole table: $c$, $0.1-c$, $0.1-c$, $0.8+c$. All must be at least zero, so $0\le c\le0.1$.`,
        t`If independent, $c=0.01$. If they always fail together, $c=0.1$, ten times as much. Nothing you learn about each loan alone can tell you which it is.`,
      ],
    },
    { kind: 'widget', id: 'table' },
    { kind: 'head', title: 'A continuous pair' },
    {
      kind: 'derive',
      id: 'triangle-joint',
      title: 'Buy before you sell',
      steps: [
        {
          say: t`A trader buys at time $X$ and sells at a later time $Y$, both within one hour. The pair is spread evenly over the triangle $0<x<y<1$. Its area is $\tfrac12$.`,
          tex: t`f(x,y)=2,\qquad0<x<y<1`,
          ask: {
            prompt: 'What is the height of an even density on a triangle of area one half?',
            options: [
              { tex: '2' },
              { tex: '1', no: t`Then the volume would be $1\times\tfrac12$. It must be $1$.` },
              { tex: t`\tfrac12`, no: 'Height times area must be one.' },
            ],
          },
        },
        {
          say: t`The marginal of $X$: for a given $x$, $y$ runs from $x$ to $1$.`,
          tex: t`f_X(x)=\int_x^12\,dy=2(1-x)`,
          ask: {
            prompt: t`For a fixed $x$, over which $y$ do you integrate?`,
            options: [
              { tex: t`x<y<1` },
              {
                tex: t`0<y<1`,
                no: t`The density is zero for $y<x$. You cannot sell before you buy.`,
              },
              { tex: t`0<y<x`, no: t`That is the part where the sale comes first.` },
            ],
          },
        },
        {
          say: t`In the same way for $Y$.`,
          tex: t`f_Y(y)=\int_0^y2\,dx=2y`,
        },
        {
          say: 'How long is the position held on average? Use the mean of a function of two variables.',
          tex: t`\E[Y-X]=\tfrac23-\tfrac13=\tfrac13`,
          why: t`$\E Y=\int_0^12y^2dy=\tfrac23$ and $\E X=\int_0^12x(1-x)dx=\tfrac13$. Means subtract whether or not the two are independent.`,
        },
      ],
    },
  ],
  problems: [
    {
      ask: [
        'From the table above, find the chance that A and B move the same way (both fall, both flat or both rise), and the chance that at least one falls.',
      ],
      work: [t`Same way: $0.20+0.15+0.25=0.60$. At least one falls: $0.30+0.30-0.20=0.40$.`],
    },
    {
      ask: [t`$f(x,y)=c(x+y)$ on the unit square. Find $c$ and the marginal of $X$.`],
      work: [t`$\iint(x+y)=1$, so $c=1$. $f_X(x)=\int_0^1(x+y)\,dy=x+\tfrac12$.`],
    },
    {
      ask: [t`For that density find $P(X+Y<1)$.`],
      work: [{ tex: t`\int_0^1\int_0^{1-x}(x+y)\,dy\,dx=\int_0^1\frac{1-x^2}2\,dx=\frac13` }],
    },
    {
      ask: [t`Two fair coins. Build two different joint tables whose edges are both fair.`],
      work: [
        t`Independent: all four cells $\tfrac14$. Glued together: $\tfrac12$ on HH and $\tfrac12$ on TT. Or opposite: $\tfrac12$ on HT and $\tfrac12$ on TH. Any mix of these works too.`,
      ],
    },
    {
      ask: [
        t`$X$ and $Y$ are the smaller and larger of two dice. Find $P(X=x,Y=y)$ and the marginal of $X$.`,
      ],
      work: [
        t`$\tfrac2{36}$ if $x<y$, $\tfrac1{36}$ if $x=y$, otherwise $0$. For the marginal add over $y\ge x$: $\tfrac{1+2(6-x)}{36}=\tfrac{13-2x}{36}$, which is $\tfrac{11}{36}$ at $x=1$ and $\tfrac1{36}$ at $x=6$.`,
      ],
    },
  ],
};

const conditional: Section = {
  id: 'conditional-distributions',
  title: 'What one says about the other',
  plain:
    'Fix the value of one variable and look at the slice that is left. Scale the slice so that it adds to one, and you have the distribution of the other, given the news. If every slice looks the same, the two are independent.',
  sources: [{ id: 'pishro-nik', at: '5.1.3, 5.2.3' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Conditional distribution',
      lines: [
        {
          tex: t`p_{X\mid Y}(x\mid y)=\frac{p(x,y)}{p_Y(y)},\qquad f_{X\mid Y}(x\mid y)=\frac{f(x,y)}{f_Y(y)}`,
        },
        t`In the continuous case $P(Y=y)=0$, so this is not the old definition. It is its limit: condition on $Y$ lying in a thin strip around $y$, and let the strip shrink.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: read a slice',
      ask: [
        'In the table of A and B from the last section, B has just fallen. What do you now expect of A?',
      ],
      work: [
        t`Take the column and divide by $0.30$: A falls with chance $\tfrac23$, is flat with $\tfrac16$ and rises with $\tfrac16$. Before the news it fell with chance $0.30$.`,
      ],
    },
    {
      kind: 'result',
      title: 'Independence',
      lines: [
        t`$X$ and $Y$ are independent when the joint is the product of the edges, $f(x,y)=f_X(x)f_Y(y)$ for all $x,y$. Then every slice has the same shape.`,
        t`A quick test: the density must split into a part with only $x$ times a part with only $y$, and the region where it is positive must be a rectangle.`,
      ],
    },
    {
      kind: 'derive',
      id: 'random-rate',
      title: 'A rate that is itself random',
      steps: [
        {
          say: t`The waiting time $T$ is exponential with rate $\Lambda$, but the rate differs from day to day. Say $\Lambda$ is itself exponential with rate $\beta$. Write the joint density as slice times edge.`,
          tex: t`f(t,\lambda)=\lambda e^{-\lambda t}\cdot\beta e^{-\beta\lambda}`,
          ask: {
            prompt: t`How do you build the joint density of $T$ and $\Lambda$?`,
            options: [
              { tex: t`f_{T\mid\Lambda}(t\mid\lambda)\,f_\Lambda(\lambda)` },
              {
                tex: t`f_T(t)\,f_\Lambda(\lambda)`,
                no: t`That needs independence, but a high rate means short waits.`,
              },
              {
                tex: t`f_{T\mid\Lambda}(t\mid\lambda)`,
                no: 'You also need to know how likely each rate is.',
              },
            ],
          },
        },
        {
          say: t`Integrate the rate out, using $\int_0^\infty\lambda e^{-a\lambda}d\lambda=\tfrac1{a^2}$.`,
          tex: t`f_T(t)=\frac\beta{(t+\beta)^2},\qquad P(T>t)=\frac\beta{\beta+t}`,
        },
        {
          say: 'Every slice has a thin exponential tail. The mix has a fat one, a power law, and not even a finite mean.',
          tex: t`P(T>t)\approx\frac\beta t\quad\text{for large }t`,
        },
        {
          say: 'Turn it round. After a wait of length t, what do we believe about the rate?',
          tex: t`f(\lambda\mid t)\propto\lambda e^{-(\beta+t)\lambda}`,
          why: t`That is a gamma with shape $2$ and rate $\beta+t$. Its mean is $\tfrac2{\beta+t}$. A long wait makes us believe in a slow rate. This is Bayes’ rule with densities, and topic 5.6 builds on it.`,
        },
      ],
    },
    { kind: 'widget', id: 'slice' },
    {
      kind: 'care',
      title: 'Mixing makes tails',
      lines: [
        'This is one of the main reasons why markets have fat tails. Each calm or wild spell may be tame inside. The mixture is not. If you measure over many days and forget that the rate changes, you see a power law and wonder where it came from.',
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`For the trader who buys at $X$ and sells at $Y$, even on $0<x<y<1$, find the distribution of $X$ given $Y=y$.`,
      ],
      work: [
        t`$\dfrac2{2y}=\dfrac1y$ on $(0,y)$. Given the sale time, the buy time is even over the time before it.`,
      ],
    },
    {
      ask: [t`Is $f(x,y)=4xy$ on the unit square independent? Is $f(x,y)=8xy$ on $0<x<y<1$?`],
      work: [
        t`The first is $(2x)(2y)$ on a square: yes. The second also looks like a product, but the region is a triangle. If $x=0.9$ then $y>0.9$. Not independent.`,
      ],
    },
    {
      ask: [
        t`A share’s daily volatility is $1\%$ with chance $0.9$ and $4\%$ with chance $0.1$. Given the volatility, returns are normal with mean zero. A fall of more than $4\%$ occurs. How likely is it that this was a wild day?`,
      ],
      work: [
        t`Wild: $0.1\times N(-1)=0.1\times0.1587=0.01587$. Calm: $0.9\times N(-4)=0.9\times0.0000317=0.0000285$. So $99.8\%$. Nearly every large fall comes from the wild kind of day.`,
      ],
    },
    {
      ask: [
        t`The number of trades is Poisson($\lambda$), and each is a buy with chance $p$. Given that there were $b$ buys, what is the distribution of the number of sells?`,
      ],
      work: [
        t`Poisson($\lambda(1-p)$), whatever $b$ is. We showed in topic 2.3 that the two counts are independent, so the slice does not depend on the news.`,
      ],
    },
    {
      ask: [
        t`Pick $X$ even on $(0,1)$, then $Y$ even on $(0,X)$. Find the joint density and the marginal of $Y$.`,
      ],
      work: [t`$f(x,y)=\tfrac1x$ for $0<y<x<1$. $f_Y(y)=\int_y^1\tfrac{dx}x=-\ln y$.`],
    },
  ],
};

export const JOINT: readonly Section[] = [joint, conditional];

/** The two derivations of the market-maker journey: where to quote, and what a trade teaches. */
import type { Working } from '../journey-frame';

const t = String.raw;

export const MAKER_WORKINGS: readonly Working[] = [
  {
    id: 'quotes',
    title: 'Where the two quotes go',
    lead: 'Stages 2, 5 and 6 are one calculation. Price the risk of the pile, then let each quote earn as much as it can after paying for it.',
    sources: [
      { id: 'avellaneda-stoikov', at: '2.2, 3.2' },
      { id: 'krause', at: '3.1.1' },
    ],
    steps: [
      {
        say: t`You hold $q$ shares with time $\tau=T-t$ to go. Their value at the close has variance $q^2\sigma^2\tau$. Someone who dislikes risk marks the pile down by half of $\gamma$ times that variance.`,
        tex: t`v(q)=q\,s-\tfrac12\gamma\,\sigma^2\tau\,q^2`,
        why: t`For an exponential utility $-e^{-\gamma W}$ and a normal $W$, the certain amount you would swap for $W$ is exactly mean minus $\tfrac{\gamma}{2}$ times variance. So this is not an approximation when you hold to the close.`,
      },
      {
        say: t`What is the lowest price at which you would sell one share? The one that leaves you no worse off.`,
        tex: t`r^a=v(q)-v(q-1)=s-\tfrac12\gamma\sigma^2\tau\,(2q-1)`,
        ask: {
          prompt: t`Selling one share takes you from $v(q)$ to $v(q-1)$. Work out $r^a=v(q)-v(q-1)$.`,
          options: [
            { tex: t`r^a=v(q)-v(q-1)=s-\tfrac12\gamma\sigma^2\tau\,(2q-1)` },
            {
              tex: t`r^a=v(q)-v(q-1)=s-\tfrac12\gamma\sigma^2\tau\,q^2`,
              no: t`Only the change matters: $q^2-(q-1)^2=2q-1$, not $q^2$.`,
            },
            {
              tex: t`r^a=v(q)-v(q-1)=s+\tfrac12\gamma\sigma^2\tau\,(2q-1)`,
              no: t`Check the sign with $q=5$. Selling removes risk, so you should accept less than $s$.`,
            },
          ],
        },
      },
      {
        say: t`Buying one share works the same way. The average of the two is the reservation price: the mid, shifted against the pile.`,
        tex: t`r^b=s-\tfrac12\gamma\sigma^2\tau\,(2q+1),\qquad r=\tfrac12(r^a+r^b)=s-q\,\gamma\sigma^2\tau`,
      },
      {
        say: t`Now quote an ask at $p$. Orders reach it at rate $Ae^{-k(p-s)}$, and each one gains you $p-r^a$. Maximise the product.`,
        tex: t`\max_p\;A\,e^{-k(p-s)}\,(p-r^a)`,
      },
      {
        say: t`Set the slope to zero. The best ask sits a fixed distance above the price that would leave you no worse off.`,
        tex: t`p^a=r^a+\frac1k`,
        ask: {
          prompt: t`Differentiate $e^{-kp}(p-r^a)$ with respect to $p$ and set it to zero.`,
          options: [
            { tex: t`p^a=r^a+\frac1k` },
            {
              tex: t`p^a=s+\frac1k`,
              no: t`The arrival rate is centred on $s$, but the gain is measured from $r^a$. The slope is $e^{-kp}\,[1-k(p-r^a)]$.`,
            },
            {
              tex: t`p^a=r^a+k`,
              no: t`Units give it away: $k$ is one over rupees. When customers are pickier, $k$ is larger and the quote must be closer.`,
            },
          ],
        },
      },
      {
        say: t`The bid is the mirror image, $p^b=r^b-\frac1k$. Subtract to get the gap. The pile $q$ has disappeared: it moves the quotes but does not widen them.`,
        tex: t`p^a-p^b=\gamma\sigma^2\tau+\frac2k`,
        ask: {
          prompt: t`Subtract $p^b=r^b-\frac1k$ from $p^a=r^a+\frac1k$. What is the gap?`,
          options: [
            { tex: t`p^a-p^b=\gamma\sigma^2\tau+\frac2k` },
            {
              tex: t`p^a-p^b=2q\,\gamma\sigma^2\tau+\frac2k`,
              no: t`$r^a-r^b=\tfrac12\gamma\sigma^2\tau\,[(2q+1)-(2q-1)]$, and the $q$ cancels.`,
            },
            {
              tex: t`p^a-p^b=\frac2k`,
              no: t`The two indifference prices are not equal. They differ by $\gamma\sigma^2\tau$, the risk of one share.`,
            },
          ],
        },
      },
      {
        say: t`Avellaneda and Stoikov also price the risk of not knowing when the next customer comes. That turns $\frac1k$ into a logarithm.`,
        tex: t`p^a-p^b=\gamma\sigma^2\tau+\frac2\gamma\ln\!\left(1+\frac\gamma k\right)`,
        why: t`With exponential utility the ask solves $\max_p e^{-k(p-s)}\big(1-e^{-\gamma(p-r^a)}\big)$, whose answer is $p^a=r^a+\frac1\gamma\ln(1+\frac\gamma k)$. For small $\gamma$ the logarithm is $\frac\gamma k$ and you are back at $\frac1k$. With $\gamma=0.1$ and $k=1.5$ the two are ₹0.645 and ₹0.667. The paper gets here by keeping the first terms of an expansion in $q$, so far from zero it is a good rule and not an exact one.`,
      },
    ],
  },
  {
    id: 'honest',
    title: 'What a trade teaches',
    lead: 'Stages 8 and 9 use one idea from Glosten and Milgrom: quote what the share is worth after you know which way the customer traded.',
    sources: [
      { id: 'glosten-milgrom', at: 'section 2' },
      { id: 'krause', at: '3.2.1' },
    ],
    steps: [
      {
        say: t`The share will be worth $H$ with chance $p$ and $L$ otherwise. A share $\alpha$ of callers know which. The rest flip a coin.`,
        tex: t`\E[V]=p\,H+(1-p)\,L`,
      },
      {
        say: t`If the truth is $H$, everyone who knows buys, and so do half of the others.`,
        tex: t`P(\text{buy}\mid H)=\alpha+\frac{1-\alpha}{2}=\frac{1+\alpha}{2},\qquad P(\text{buy}\mid L)=\frac{1-\alpha}{2}`,
        ask: {
          prompt: t`If the truth is $H$, how likely is the next caller to buy? And if it is $L$?`,
          options: [
            {
              tex: t`P(\text{buy}\mid H)=\alpha+\frac{1-\alpha}{2}=\frac{1+\alpha}{2},\qquad P(\text{buy}\mid L)=\frac{1-\alpha}{2}`,
            },
            {
              tex: t`P(\text{buy}\mid H)=\alpha,\qquad P(\text{buy}\mid L)=1-\alpha`,
              no: t`This forgets the coin flippers. They buy half the time whatever the truth is.`,
            },
            {
              tex: t`P(\text{buy}\mid H)=\tfrac12,\qquad P(\text{buy}\mid L)=\tfrac12`,
              no: t`That is the case with nobody informed, $\alpha=0$. Then a trade teaches nothing.`,
            },
          ],
        },
      },
      {
        say: t`Someone buys. Bayes’ rule turns the two chances into a new belief.`,
        tex: t`p^+=\frac{p\,(1+\alpha)}{p\,(1+\alpha)+(1-p)(1-\alpha)}`,
        why: t`Bayes: $P(H\mid\text{buy})=\frac{P(\text{buy}\mid H)\,p}{P(\text{buy})}$. The halves cancel from top and bottom.`,
      },
      {
        say: t`Divide by the chance of $L$ and it is simpler. In odds, a buy is one multiplication.`,
        tex: t`\frac{p^+}{1-p^+}=\frac{p}{1-p}\cdot\frac{1+\alpha}{1-\alpha}`,
        ask: {
          prompt: t`Write the same rule in odds, $\frac{p^+}{1-p^+}$.`,
          options: [
            { tex: t`\frac{p^+}{1-p^+}=\frac{p}{1-p}\cdot\frac{1+\alpha}{1-\alpha}` },
            {
              tex: t`\frac{p^+}{1-p^+}=\frac{p}{1-p}+\frac{1+\alpha}{1-\alpha}`,
              no: t`Evidence multiplies odds. It is the logarithm of the odds that adds.`,
            },
            {
              tex: t`\frac{p^+}{1-p^+}=\frac{p}{1-p}\cdot\frac{1-\alpha}{1+\alpha}`,
              no: t`That is the update after a sale. A buy must raise the odds of $H$.`,
            },
          ],
        },
      },
      {
        say: t`Competition pushes the maker’s average profit on each trade to zero. So the ask is the value given a buy, and the bid is the value given a sale.`,
        tex: t`\text{ask}=L+(H-L)\,p^+,\qquad \text{bid}=L+(H-L)\,p^-`,
        why: t`If the ask were lower you would lose on average to whoever buys. If it were higher a rival would undercut you. No fees and no fear of risk are in here, so this gap comes from information alone.`,
      },
      {
        say: t`At $p=\frac12$ the beliefs are $\frac{1\pm\alpha}{2}$. The gap is the share of callers who know, times what they know.`,
        tex: t`\text{ask}-\text{bid}=\alpha\,(H-L)`,
        ask: {
          prompt: t`Put $p=\frac12$, so $p^\pm=\frac{1\pm\alpha}{2}$. How wide is the gap?`,
          options: [
            { tex: t`\text{ask}-\text{bid}=\alpha\,(H-L)` },
            {
              tex: t`\text{ask}-\text{bid}=\tfrac12\alpha\,(H-L)`,
              no: t`That is half the gap: the distance from the mid to one quote.`,
            },
            {
              tex: t`\text{ask}-\text{bid}=(1-\alpha)(H-L)`,
              no: t`With nobody informed this would be the widest gap. It should be zero.`,
            },
          ],
        },
      },
    ],
  },
];

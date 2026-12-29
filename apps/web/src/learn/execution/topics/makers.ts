/** 18.1 Why there is a spread, 18.2 quoting both sides, 18.3 is market making profitable, 18.4 price impact. */
import type { Section } from '../../course/types';

const t = String.raw;

const spread: Section = {
  id: 'spread',
  title: 'Who pays the spread, and for what',
  plain:
    'A shop buys old phones for ₹4000 and sells them for ₹5000. Part of the difference pays the rent. Part pays for the risk that prices fall while the phones lie there. And part is there because some sellers know that their phone is broken. A market maker lives from the same three things. The third is the interesting one: it alone would make a spread, even with no rent and no fear.',
  sources: [
    { id: 'trades-quotes', at: 'ch. 15 and 16' },
    { id: 'krause', at: 'ch. 2 and 3' },
    { id: 'glosten-milgrom', at: 'sections 1 and 2' },
    { id: 'aldridge', at: 'ch. 10 and 11' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Three parts of the spread',
      lines: [
        t`Costs: machines, fees, people. Inventory risk: what you hold may move before you are rid of it. Adverse selection: whoever trades with you may know more than you do.`,
      ],
    },
    {
      kind: 'derive',
      id: 'glosten',
      title: 'The price of not knowing',
      steps: [
        {
          say: t`A share is worth $H$ or $L$, each with chance $\tfrac12$. A share $\pi$ of traders knows which one. The others buy or sell by a coin. Someone wants to buy. How likely was that, if the value is $H$, and if it is $L$?`,
          tex: t`P(\text{buy}\mid H)=\pi+\tfrac{1-\pi}2,\quad P(\text{buy}\mid L)=\tfrac{1-\pi}2`,
        },
        {
          say: t`Use Bayes, topic 1.5. How likely is $H$ after a buy?`,
          tex: t`P(H\mid\text{buy})=\frac{\tfrac{1+\pi}2}{\tfrac{1+\pi}2+\tfrac{1-\pi}2}=\frac{1+\pi}2`,
          ask: {
            prompt: 'The two chances before the trade were equal, so they cancel.',
            options: [
              { tex: t`\tfrac{1+\pi}2` },
              { tex: t`\pi`, no: 'Uninformed people buy as well.' },
              { tex: t`\tfrac12`, no: 'A buy is news: those who know buy only at H.' },
            ],
          },
        },
        {
          say: t`With many rivals the maker earns nothing on average. So the ask is the mean value, given that someone buys. The bid is the same with a sale.`,
          tex: t`\begin{aligned}a&=\E[V\mid\text{buy}]=L+(H-L)\tfrac{1+\pi}2\\b&=\E[V\mid\text{sell}]=L+(H-L)\tfrac{1-\pi}2\end{aligned}`,
        },
        {
          say: t`Subtract.`,
          tex: t`a-b=\pi\,(H-L)`,
          why: t`The spread is the share of people who know, times how much there is to know. Lawrence Glosten and Paul Milgrom, 1985. Read the first line again: the ask is a fair price, but fair given that you want it.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: two quotes',
      ask: [
        t`The value is ₹90 or ₹110, and $20\%$ of the traders know. What are bid and ask at the start? And after one buy?`,
      ],
      work: [
        t`The spread is $0.2\cdot20$, so ₹98 and ₹102. After a buy at ₹102 the maker believes in the high value with $60\%$. The new quotes are ₹100 and ₹103.85. Nobody announced anything, and the price rose since one person bought. This is how a market learns.`,
      ],
    },
    { kind: 'widget', id: 'informed' },
    {
      kind: 'derive',
      id: 'kyle',
      title: 'How hard should the one who knows trade?',
      steps: [
        {
          say: t`Now one trader knows the value $v$ exactly. It has mean $p_0$ and standard deviation $\sigma_v$. Others trade a random amount $u$ with mean zero and deviation $\sigma_u$. The maker sees only the sum $x+u$, and sets`,
          tex: t`p=p_0+\lambda\,(x+u)`,
        },
        {
          say: t`The one who knows expects to pay $p_0+\lambda x$, and earns $x\,(v-p_0-\lambda x)$. Which $x$ is best?`,
          tex: t`x=\frac{v-p_0}{2\lambda}`,
          ask: {
            prompt: 'Set the derivative to zero: v − p₀ − 2λx = 0.',
            options: [
              { tex: t`\tfrac{v-p_0}{2\lambda}` },
              {
                tex: t`\tfrac{v-p_0}{\lambda}`,
                no: 'Then the price moves all the way and nothing is left.',
              },
              { tex: t`\text{as much as possible}`, no: 'Each share makes the next one dearer.' },
            ],
          },
        },
        {
          say: t`The maker knows this. The best guess of $v$ from the flow is a line through the points, topic 5.5. With $\beta=\tfrac1{2\lambda}$:`,
          tex: t`\lambda=\frac{\beta\sigma_v^2}{\beta^2\sigma_v^2+\sigma_u^2}`,
        },
        {
          say: t`Put $\beta$ in and solve.`,
          tex: t`\lambda=\frac{\sigma_v}{2\sigma_u},\qquad\beta=\frac{\sigma_u}{\sigma_v}`,
          why: t`Kyle’s lambda, 1985: how much the price moves per share. It is large if there is much to know and few to hide behind. Those who trade for no reason make the market deep. The one who knows hides in their crowd, and gives away just half of the secret: after the trade the variance of $v$ is $\tfrac12\sigma_v^2$.`,
        },
      ],
    },
    { kind: 'widget', id: 'kyle' },
    {
      kind: 'example',
      title: 'Example: on the desk, what is a secret worth?',
      ask: [
        t`Before results, a share may be off by ₹5, and ordinary orders have a deviation of $1000$ shares. You know that the share is worth ₹8 more than its price. What do you do and what do you earn?`,
      ],
      work: [
        t`$\lambda=\tfrac5{2000}$, so $0.25$ paise a share. You buy $\tfrac{1000}5\cdot8=1600$ shares and push the price by ₹4 on average, half way. You earn $1600\cdot4$ = ₹6400. Over all secrets the mean is $\tfrac{\sigma_v\sigma_u}2$ = ₹2500, paid by the ordinary traders. If your secret came from inside the company it is a crime, and exchanges look for just such trades.`,
      ],
    },
    {
      kind: 'care',
      title: 'You are the other people',
      lines: [
        t`In this model the maker breaks even, the informed gain, and all the rest pay. Which one are you when you press “buy”? If you cannot name what you know that others do not, you are paying the spread to someone who can live from it.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`The value is ₹480 or ₹520 with equal chance, and $5\%$ of traders know. What is the spread? And $30\%$, an hour before results?`,
      ],
      work: [t`₹2 and ₹12. Spreads widen before news, though nothing has happened yet.`],
    },
    {
      ask: [t`In the example, a buy is followed by a sell. Where are the quotes now?`],
      work: [
        t`Back at ₹98 and ₹102. The odds were multiplied by $\tfrac{1+\pi}{1-\pi}$ and then divided by it. Only the difference between buys and sells matters.`,
      ],
    },
    {
      ask: [
        t`After $n$ more buys than sells the odds of the high value are $\left(\tfrac{1+\pi}{1-\pi}\right)^n$. How many does it take to reach $99\%$ with $\pi=0.2$?`,
      ],
      work: [t`$1.5^n\ge99$ gives $n\ge\tfrac{4.6}{0.405}=11.3$, so $12$.`],
    },
    {
      ask: [
        t`The number of ordinary traders doubles their deviation $\sigma_u$. What happens to $\lambda$, to the profit of the one who knows, and to how much the price reveals?`,
      ],
      work: [
        t`$\lambda$ halves. The profit $\tfrac{\sigma_v\sigma_u}2$ doubles. The price still reveals half, since the one who knows simply trades twice as much.`,
      ],
    },
    {
      ask: [t`What does the maker do if everyone who comes is informed, $\pi=1$?`],
      work: [
        t`Quotes ₹90 and ₹110, and nobody trades. A market in which everybody knows is closed. That is the no-trade idea of topic 16.2.`,
      ],
    },
  ],
};

const quoting: Section = {
  id: 'quoting',
  title: 'Two prices, all day long',
  plain:
    'You stand in the market and shout two prices: one at which you buy and one at which you sell. If you are lucky, both are hit and you keep the difference. If not, you own a pile of something that is falling. So your prices must do two jobs at once: earn, and push your pile back to zero. Marco Avellaneda and Sasha Stoikov found, in 2008, a formula for both.',
  sources: [
    { id: 'avellaneda-stoikov', at: 'sections 2 and 3' },
    { id: 'hf-market-making', at: 'sections 2 to 4' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`The model: the mid price $s$ wanders with volatility $\sigma$ rupees per root of a day. You hold $q$ shares and time $\tau$ is left until the close. You dislike risk with strength $\gamma$: you value an uncertain sum $W$ by $-\E\,e^{-\gamma W}$. For a bell curve that is the same as mean less $\tfrac\gamma2$ times variance.`,
      ],
    },
    {
      kind: 'derive',
      id: 'reservation',
      title: 'Step one: what is it worth to you?',
      steps: [
        {
          say: t`If you just hold $q$ shares until the close, their value has mean $qs$ and variance $q^2\sigma^2\tau$. So to you they are worth`,
          tex: t`w(q)=qs-\tfrac\gamma2q^2\sigma^2\tau`,
        },
        {
          say: t`What would you pay for one more?`,
          tex: t`r_b=w(q+1)-w(q)=s-(2q+1)\tfrac{\gamma\sigma^2\tau}2`,
          ask: {
            prompt: 'Which difference is (q + 1)² − q²?',
            options: [
              { tex: t`2q+1` },
              { tex: t`1`, no: 'Squares grow faster the more you hold.' },
              { tex: t`2q`, no: 'One more is missing.' },
            ],
          },
        },
        {
          say: t`And for one less you ask $r_a=w(q)-w(q-1)$. The middle of the two is your own price.`,
          tex: t`r=s-q\,\gamma\,\sigma^2\,\tau,\qquad r_a-r_b=\gamma\sigma^2\tau`,
          why: t`This is the reservation price. With a pile in your hands the share is worth less to you than to the market, so you lower both prices. That draws buyers, and keeps sellers away. All of inventory management is in this line.`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'distance',
      title: 'Step two: how far away do you stand?',
      steps: [
        {
          say: t`Orders reach your price at a rate that falls with its distance $\delta$ from the mid. In data an exponential fits well.`,
          tex: t`\text{rate}=A\,e^{-k\delta}`,
        },
        {
          say: t`If you sell at a distance $y$ above your $r_a$, you gain $y$. To someone who dislikes risk it is worth $1-e^{-\gamma y}$, up to a factor. Rate times gain:`,
          tex: t`f(y)=e^{-ky}\,\big(1-e^{-\gamma y}\big)`,
        },
        {
          say: t`Farther away you earn more but trade less. Set the derivative to zero.`,
          tex: t`-k\,(1-e^{-\gamma y})+\gamma\,e^{-\gamma y}=0`,
        },
        {
          say: t`Solve for $y$.`,
          tex: t`y=\frac1\gamma\ln\Big(1+\frac\gamma k\Big)`,
          ask: {
            prompt: 'First find the exponential: it equals k/(k + γ).',
            options: [
              { tex: t`\tfrac1\gamma\ln\big(1+\tfrac\gamma k\big)` },
              { tex: t`\tfrac1k`, no: 'That is the limit when you do not mind risk at all.' },
              {
                tex: t`\ln\tfrac k\gamma`,
                no: 'Take the logarithm of k/(k + γ), and divide by minus gamma.',
              },
            ],
          },
          why: t`For small $\gamma$ it is $\tfrac1k$, the distance at which the exponential has fallen to $37\%$.`,
        },
        {
          say: t`Add both sides, and the gap $r_a-r_b$.`,
          tex: t`\text{ask}-\text{bid}=\gamma\sigma^2\tau+\frac2\gamma\ln\Big(1+\frac\gamma k\Big)`,
          why: t`The first part is pay for risk, and is gone at the close. The second is pay for patience. The two prices stand evenly around $r$, not around the mid.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: three shares too many',
      ask: [
        t`$s$ = ₹100, $\sigma=2$, $\gamma=0.1$, $k=1.5$, a whole day left, and you hold $3$. What do you quote?`,
      ],
      work: [
        t`$r=100-3\cdot0.1\cdot4=98.80$. The spread is $0.4+20\ln(1.0667)=0.4+1.29=1.69$. So you quote ₹97.95 and ₹99.65. Your ask is below the mid! You pay people to take the pile. With only an hour left $\tau$ is small, and you would quote almost evenly.`,
      ],
    },
    { kind: 'widget', id: 'maker' },
    {
      kind: 'example',
      title: 'Example: what does leaning cost?',
      ask: [
        t`Run a thousand days with the numbers of the paper: $\sigma=2$, $\gamma=0.1$, $k=1.5$, $A=140$, a spread of $1.29$. Compare leaning quotes with even quotes around the mid.`,
      ],
      work: [
        t`Ours: leaning earns $64.5$ with a deviation of $5.9$, even quotes earn $68.6$ with $13.1$. The paper has $62.9$ and $5.9$ against $67.2$ and $13.4$. You give up $6\%$ of the income and lose more than half of the risk. What is left at the close has a deviation of $2.9$ shares instead of $9.1$.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Takahiro Fushimi, Christian González Rojas and Molly Herman tested the idea on five American shares, and let the size of the orders lean as well: with a pile in hand they bid for less. A real desk goes on from there. It adds the micro-price of topic 17.4 in place of the mid, a guess of where the price drifts, hard limits for $q$, and wider quotes before news.`,
      ],
    },
    {
      kind: 'care',
      title: 'What the formula does not know',
      lines: [
        t`In this model those who hit you know nothing. The price does not move against you after a fill. In reality it does, and the next topic measures it. The model also lets you quote any price, while a real book has ticks and queues. For a large-tick share the question is not how far away to stand, but where in the line.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`You are short $5$ shares with half a day left, $\sigma=2$, $\gamma=0.1$, mid ₹100. What is your reservation price?`,
      ],
      work: [t`$100+5\cdot0.1\cdot4\cdot0.5$ = ₹101. You lift both prices to buy back.`],
    },
    {
      ask: [
        t`Volatility doubles in the middle of the day. What happens to the lean and to the spread?`,
      ],
      work: [
        t`The lean per share is multiplied by four, and so is the first part of the spread. The second part stays. A maker without this reflex buys all the way down.`,
      ],
    },
    {
      ask: [t`Show that the spread for patience tends to $\tfrac2k$ when $\gamma\to0$.`],
      work: [
        t`$\ln(1+x)\approx x$ for small $x$, so $\tfrac2\gamma\cdot\tfrac\gamma k=\tfrac2k$. For $k=1.5$ it is $1.33$.`,
      ],
    },
    {
      ask: [
        t`Someone with no risk aversion maximises $\delta\,e^{-k\delta}$. Find $\delta$ and compare with a shop that sets a price.`,
      ],
      work: [
        t`$e^{-k\delta}(1-k\delta)=0$, so $\delta=\tfrac1k$. A shop does the same: a higher margin with fewer customers. The more sharply customers react, the smaller the best margin.`,
      ],
    },
    {
      ask: [
        t`Two shares move together with correlation $\rho$. You hold $q_1$ of the first and none of the second. How should your quote in the second lean?`,
      ],
      work: [
        t`The variance of the pair holds the term $2\rho\sigma_1\sigma_2q_1q_2$, so $r_2=s_2-\gamma\rho\sigma_1\sigma_2q_1\tau$. A pile in one bank share lowers your price for all bank shares. Option makers do this across a whole surface, topic 18.7.`,
      ],
    },
  ],
};

const makersAccount: Section = {
  id: 'account',
  title: 'The accounts of a market maker',
  plain:
    'Buy at 99.95, sell at 100.05, repeat ten thousand times a day. It sounds like a machine that prints money. If it were, everybody would run one, and in fact many do. So let us open the books. The income is the spread. The cost is that the people who trade with you are right a little too often.',
  sources: [
    { id: 'trades-quotes', at: 'ch. 16 and 17' },
    { id: 'aldridge', at: 'ch. 10' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Response and realised spread',
      lines: [
        t`After a trade with sign $\varepsilon$, the mid moves on average by $R(\ell)$ in the direction of the trade within the next $\ell$ trades:`,
        { tex: t`R(\ell)=\E\big[\varepsilon_t\,(m_{t+\ell}-m_t)\big]` },
        t`The maker got the half spread at first, and what is left of it later is the realised half spread $\tfrac s2-R(\ell)$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'per-trade',
      title: 'Profit per share',
      steps: [
        {
          say: t`Someone buys from you at the ask, $m_t+\tfrac s2$. You are short one share and buy it back at the mid, $\ell$ trades later. What do you earn?`,
          tex: t`m_t+\tfrac s2-m_{t+\ell}`,
        },
        {
          say: t`Take the mean, and do the same for a sale.`,
          tex: t`G=\frac s2-R(\ell)`,
          ask: {
            prompt: 'After a buy the mid moves up by R on average.',
            options: [
              { tex: t`\tfrac s2-R(\ell)` },
              { tex: t`\tfrac s2+R(\ell)`, no: 'The move is against you.' },
              { tex: t`s-R(\ell)`, no: 'One trade earns only half of the spread.' },
            ],
          },
          why: t`If you wait long, all of the response counts. If you are quick, only its first part. So a maker needs to get rid of the share before the news in the trade has worked through. But others are in the same hurry.`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Measured on real shares, spread and response are almost equal. Where people trade on more information, the spread is wider by just as much. Competition does this. If $\tfrac s2$ were larger than $R$, new makers would come. If it were smaller, some would leave. Bouchaud and co-authors find that simple strategies which always stand at the best price lose a little.`,
      ],
    },
    { kind: 'widget', id: 'account' },
    {
      kind: 'example',
      title: 'Example: one trader in five',
      ask: [
        t`The spread is $10$ paise. One trade in five comes just before a move of $30$ paise in its direction, the others mean nothing. What do you earn per share? At which share of informed trades do you break even?`,
      ],
      work: [
        t`$5-0.2\cdot30=-1$ paisa. You lose, though you win four times out of five. You break even at $\tfrac5{30}=16.7\%$. Many small wins and few large losses: this is the shape of selling insurance, topic 14.6.`,
      ],
    },
    {
      kind: 'derive',
      id: 'fill-news',
      title: 'Being filled is bad news',
      steps: [
        {
          say: t`A large-tick share: the spread is one tick, $2h$. You wait at the bid. Next, the price moves a tick up or down with equal chance. If it goes down, everyone at your price was hit, you too. What do you hold then, against what you paid?`,
          tex: t`(m-2h)-(m-h)=-h`,
        },
        {
          say: t`If it goes up, you were hit before that only with chance $f$. What do you have in that case?`,
          tex: t`(m+2h)-(m-h)=3h`,
          ask: {
            prompt: 'You bought at the bid, m − h, and the mid is now two h higher.',
            options: [
              { tex: t`3h` },
              { tex: t`h`, no: 'The mid moved up as well.' },
              { tex: t`2h`, no: 'Do not forget the half spread that you saved.' },
            ],
          },
        },
        {
          say: t`Weigh both.`,
          tex: t`\tfrac12f\cdot3h-\tfrac12h>0\iff f>\tfrac13`,
          why: t`You always get the bad fills, and the good ones only with a good place in the queue. That is adverse selection without any secret. The early order lives, the late one pays. It is why speed is worth so much in shares with a large tick.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a year of accounts',
      ask: [
        t`You trade $20$ lakh shares a day with a half spread of $2.5$ paise. The response is $2.2$ paise, fees and taxes are $0.2$. What is left in a year of $250$ days? What if the response grows by $5\%$?`,
      ],
      work: [
        t`$0.1$ paisa a share, so ₹2000 a day and ₹5 lakh a year, from trading $50$ crore shares. If the response is $2.31$ you lose $0.01$ paisa a share instead. A business on a knife’s edge: all of the profit is in being a little better than average at when not to quote.`,
      ],
    },
    {
      kind: 'care',
      title: 'A calm chart is not a safe one',
      lines: [
        t`Makers often earn on $19$ days out of $20$. Then comes the day on which everyone sells. The formula for a normal day says keep quoting. Those who survive have limits which say stop: a largest pile, a largest loss, a widest spread. And so the makers vanish on the very day when the market needs them. That is topic 18.9.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Half spread $4$ paise, response $1$ paisa after one trade, $3$ after ten, $4.5$ in the long run. When do you make money?`,
      ],
      work: [
        t`If you can turn the share around within about ten trades. After one trade you keep $3$, after ten $1$, and in the long run you lose half a paisa.`,
      ],
    },
    {
      ask: [
        t`An exchange pays makers $0.3$ paise a share and charges takers $0.35$. What happens to spreads, and who gains?`,
      ],
      work: [
        t`Makers can live with a smaller half spread, about $0.3$ less, so the quoted spread shrinks. Takers pay less spread and more fee. In sum little changes, except in shares with one tick of spread, where queues get longer, and for the exchange, which keeps $0.05$.`,
      ],
    },
    {
      ask: [
        t`In the queue model the price goes up with chance $u$ instead of $\tfrac12$. Which $f$ do you need?`,
      ],
      work: [
        t`$u\,f\cdot3h>(1-u)h$, so $f>\tfrac{1-u}{3u}$. For $u=0.7$ it is $14\%$, for $u=0.3$ it is $78\%$. So cancel when the queue behind you melts. That is what most cancellations are.`,
      ],
    },
    {
      ask: [
        t`Each day the mean profit is ₹1 lakh with a deviation of ₹4 lakh. What is the yearly Sharpe ratio, and how often does a day lose, for a bell curve?`,
      ],
      work: [
        t`$0.25\sqrt{250}=3.95$. A day loses with chance $N(-0.25)=40\%$. A large Sharpe ratio is made of many days that are hardly better than a coin.`,
      ],
    },
    {
      ask: [
        t`Why can a maker who trades with small private clients live with a narrower spread than one on the exchange?`,
      ],
      work: [
        t`Such clients rarely know something, so their response is small. Firms pay brokers for this flow. The price is that the exchange is left with those who know, and its spread gets wider.`,
      ],
    },
  ],
};

const impact: Section = {
  id: 'impact',
  title: 'The footprint of a large order',
  plain:
    'Walk over fresh snow and you leave a track. Buy a lot of a share and you leave one too: the price rises as you buy, and it rises against you. How much? The answer is one of the most stable laws in finance. It is not a straight line but a square root. The first small part of your order costs the most.',
  sources: [{ id: 'trades-quotes', at: 'ch. 11 to 13' }],
  blocks: [
    {
      kind: 'result',
      title: 'The square root law',
      lines: [
        t`You buy $Q$ shares in small pieces. A normal day has a volume of $V$ shares and a volatility of $\sigma$. The price moves on average by`,
        { tex: t`I(Q)=Y\,\sigma\,\sqrt{\frac QV}` },
        t`with a number $Y$ near $1$. This was found in shares, futures, options and even Bitcoin, for large and small ticks, before and after computers took over. The time you take matters surprisingly little.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: one percent is not little',
      ask: [
        t`Daily volatility is $2\%$. You buy $1\%$ of a day’s volume. How far do you push the price? And with $4\%$ of the volume?`,
      ],
      work: [
        t`$2\%\cdot\sqrt{0.01}=0.2\%$. One percent of the volume moves the price by a tenth of its daily volatility. Four times as much pushes twice as far: $0.4\%$. For comparison, the spread of a large share is about $0.02\%$. For anyone large, the spread is the smallest cost.`,
      ],
    },
    {
      kind: 'derive',
      id: 'two-thirds',
      title: 'What do you pay on average?',
      steps: [
        {
          say: t`While you have bought a part $u$ of your order, the price has moved by $I(uQ)=I(Q)\sqrt u$. The mean over the whole order is`,
          tex: t`\int_0^1I(Q)\sqrt u\,du=\tfrac23\,I(Q)`,
          ask: {
            prompt: 'What is the area under the root from 0 to 1?',
            options: [
              { tex: t`\tfrac23` },
              { tex: t`\tfrac12`, no: 'That is for a straight line.' },
              { tex: t`1`, no: 'Only the last share is bought at the top.' },
            ],
          },
        },
        {
          say: t`So in rupees, for an order worth $X$:`,
          tex: t`\text{cost}=\tfrac23\,Y\sigma\sqrt{\tfrac QV}\;X\;\propto\;Q^{3/2}`,
          why: t`Twice the size costs $2.8$ times as much. That limits how large a good idea can become. A strategy that earns $1\%$ per trade on ₹1 crore may earn nothing on ₹100 crore.`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Where does the root come from? One answer was in topic 17.6: near the price the hidden book has the shape of a V, so the amount within a distance $x$ grows like $x^2$. Kyle’s model of topic 18.1 gives a straight line, and data say that it is wrong for large orders. Now the second question: does the track stay?`,
      ],
    },
    {
      kind: 'derive',
      id: 'propagator',
      title: 'Impact must fade, and we can say how fast',
      steps: [
        {
          say: t`Let each trade with sign $\varepsilon_s$ push the price, and let the push fade with its age.`,
          tex: t`p_t=\sum_{s<t}G(t-s)\,\varepsilon_s+\text{news},\qquad G(\ell)\sim\ell^{-\beta}`,
        },
        {
          say: t`Signs are correlated for a very long time, $C(\ell)\sim\ell^{-\gamma}$, topic 17.5. How does the variance of the price grow over a time $t$? Count powers of $t$ in the double sum.`,
          tex: t`\sum_{s,s'}G\,G\,C\;\sim\;t^2\cdot t^{-2\beta}\cdot t^{-\gamma}`,
        },
        {
          say: t`But returns are nearly unpredictable, so the variance must grow in proportion to $t$. What must $\beta$ be?`,
          tex: t`2-2\beta-\gamma=1\;\Rightarrow\;\beta=\frac{1-\gamma}2`,
          ask: {
            prompt: 'The total power must be one.',
            options: [
              { tex: t`\tfrac{1-\gamma}2` },
              { tex: t`\gamma`, no: 'Solve 2 − 2β − γ = 1.' },
              { tex: t`0`, no: 'Then prices would trend for days.' },
            ],
          },
          why: t`With $\gamma=0.5$ it is $\beta=0.25$. So here is the answer to the puzzle of topic 17.5. Buys follow buys, but the push of old buys melts at just the speed that keeps the price fair. If impact lasted for ever, prices would trend. If it faded faster, they would swing back. The market balances between the two.`,
        },
      ],
    },
    { kind: 'widget', id: 'impact' },
    {
      kind: 'example',
      title: 'Example: watch the track fade',
      ask: [
        t`A buyer trades $50$ times in a row and stops. $\beta=0.25$. Where is the price half way, and later?`,
      ],
      work: [
        t`Half way it has $59\%$ of its top. After stopping, another $50$ trades later, $70\%$ of the push is left, and after $250$ trades still half. So part of what you paid was only pressure, and it goes back. The price at which you stop is the worst moment to judge your trade, or to follow it.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, can the idea carry the size?',
      ask: [
        t`You expect a share to rise $1.5\%$ in a month. Volatility is $2\%$ a day and ₹100 crore trade each day. How much can you buy before the cost of getting in and out eats half of the gain?`,
      ],
      work: [
        t`In and out cost $2\cdot\tfrac23\cdot2\%\sqrt{Q/V}$. Set it to $0.75\%$: $\sqrt{Q/V}=0.281$, so $Q=7.9\%$ of a day, ₹7.9 crore. With ₹32 crore the whole gain is gone. Ideas do not only have a return, they have a size.`,
      ],
    },
    {
      kind: 'care',
      title: 'Your cost is hidden in noise',
      lines: [
        t`An impact of $0.2\%$ against a daily volatility of $2\%$ cannot be seen in one trade. It takes $400$ similar trades to know it to within half of its size. That is why many people believe that they have no impact. They have. They call it bad luck.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$\sigma=1.5\%$, and you trade $9\%$ of the volume. What are the impact and the mean cost, for $Y=1$?`,
      ],
      work: [t`$1.5\%\cdot0.3=0.45\%$, and two-thirds of it, $0.30\%$.`],
    },
    {
      ask: [
        t`You split an order into two halves and give them to two brokers on the same day. Does the root law make it cheaper?`,
      ],
      work: [
        t`No. The law looks at the total $Q$ of the same intention. The book does not care who sends it. The second half starts where the first has already pushed.`,
      ],
    },
    {
      ask: [
        t`Suppose impact were permanent and followed a root per trade: buying $4$ at once pushes $2$, buying $1$ pushes $1$. Find a machine for free money.`,
      ],
      work: [
        t`Buy $1$ four times and push the price up by $4$. Then sell $4$ at once, which pushes it down by only $2$. The price ends $2$ higher, and you can repeat this. So permanent impact must be a straight line, and a root is only possible if impact fades.`,
      ],
    },
    {
      ask: [
        t`$\gamma=0.4$ in some market. How fast does impact fade? How much of the push of one trade is left after $1000$ trades?`,
      ],
      work: [t`$\beta=0.3$, and $1000^{-0.3}=13\%$.`],
    },
    {
      ask: [
        t`A fund’s idea earns ₹$cQ$ and costs ₹$dQ^{3/2}$. Which $Q$ earns most, and what share of the gain goes to costs?`,
      ],
      work: [
        t`$c=\tfrac32d\sqrt Q$, so $Q=\left(\tfrac{2c}{3d}\right)^2$. The cost is then $dQ^{3/2}=\tfrac23cQ$. At the best size two-thirds of the paper gain is eaten. If your costs are far below that, you are too small for your idea.`,
      ],
    },
  ],
};

export const SPREAD = [spread];
export const QUOTING = [quoting];
export const ACCOUNT = [makersAccount];
export const IMPACT = [impact];

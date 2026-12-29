/** 17.1 How a market is organised, 17.2 orders and the book, 17.3 what real books look like. */
import type { Section } from '../../course/types';

const t = String.raw;

const organised: Section = {
  id: 'organised',
  title: 'How strangers find each other',
  plain:
    'You want to sell your scooter today. The perfect buyer lives across town and will look for one next week. A market is a machine for this problem. There are three main designs: everyone comes at one moment and shouts, one person always stands ready to buy and sell, or a list is kept on which everyone writes what they want. Each design pays for something, and each makes someone else wait.',
  sources: [
    { id: 'krause', at: 'ch. 1' },
    { id: 'trades-quotes', at: 'ch. 1' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Without a market, $n$ people who want to trade must talk in pairs. That is $\tfrac{n(n-1)}2$ talks: $45$ for ten people, half a million for a thousand. With one meeting place it is $n$ visits. That is the first reason for an exchange. The second is that a stranger may not pay. So the exchange’s clearing house stands between them, as in topic 9.4.`,
      ],
    },
    {
      kind: 'table',
      head: ['Design', 'How the price is made', 'What it costs'],
      rows: [
        [
          'Call auction',
          'All orders are collected, then one price for all',
          'You wait for the bell',
        ],
        ['Dealer', 'A dealer names a buying and a selling price', 'You pay the difference'],
        ['Order book', 'Everyone may post a price or take one', 'You choose: pay, or wait'],
      ],
    },
    {
      kind: 'definition',
      term: 'Call auction',
      lines: [
        t`Collect all orders. For each price $p$ count the shares wanted by buyers who accept $p$ or more, and those offered by sellers who accept $p$ or less. The auction price is the one at which most shares change hands. All trades happen at this one price.`,
      ],
    },
    {
      kind: 'derive',
      id: 'one-price',
      title: 'Why one price is a good idea',
      steps: [
        {
          say: t`A buyer thinks a share is worth $v$, a seller would let it go for $c$. If they trade at $p$, what do both gain together?`,
          tex: t`(v-p)+(p-c)=v-c`,
          ask: {
            prompt: 'Add up the two gains.',
            options: [
              { tex: t`v-c` },
              { tex: t`p`, no: 'The price only moves money from one to the other.' },
              { tex: t`v-p`, no: 'That is the buyer alone.' },
            ],
          },
        },
        {
          say: t`So the total gain is largest if we pair the keenest buyer with the cheapest seller, then the next two, and stop when a pair has nothing to gain.`,
          tex: t`\begin{aligned}&v_1-c_1\ge\dots\ge v_k-c_k\ge0\\&\qquad>v_{k+1}-c_{k+1}\end{aligned}`,
        },
        {
          say: t`Pick a price $p$ between the last pair. Who wants to trade at it?`,
          tex: t`v_1,\dots,v_k\ge p\ge c_1,\dots,c_k`,
          why: t`Exactly those $k$ buyers and $k$ sellers. So one public price finds the best matching, and nobody has to tell anyone why they trade. This is also the price with the most trades.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: ring the bell',
      ask: [
        t`Buyers: $3$ shares at up to ₹104, $5$ at ₹103, $4$ at ₹102, $6$ at ₹101, $5$ at ₹100. Sellers: $4$ from ₹99, $3$ from ₹100, $4$ from ₹101, $5$ from ₹102, $6$ from ₹103. What is the auction price?`,
      ],
      work: [
        t`At ₹101, buyers want $18$ and sellers offer $11$, so $11$ trade. At ₹102, $12$ are wanted and $16$ offered, so $12$ trade. At ₹103 only $8$. The price is ₹102 with $12$ shares. Of the sellers at ₹102 only one share is sold, since four are left over.`,
      ],
    },
    { kind: 'widget', id: 'auction' },
    {
      kind: 'text',
      lines: [
        t`NSE opens each morning with such an auction, before normal trading starts at 9:15. That is wise: a night of news is digested at once, and nobody is picked off. In the day, waiting for a bell is too slow. Then someone must bridge the time between a buyer and the next seller.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: what is it worth not to wait?',
      ask: [
        t`You want to sell now. The next real buyer comes in $25$ minutes on average. The price moves by $0.04\%$ in a typical minute. What is the danger of waiting?`,
      ],
      work: [
        t`Moves add up in squares, so in $25$ minutes a typical move is $0.04\sqrt{25}=0.2\%$. If a dealer takes the shares now for $0.05\%$ less, many would accept. The dealer carries the danger instead, but for hundreds of clients, whose buying and selling mostly cancel. That is the service. The spread is its price.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, liquid means three things',
      ask: [
        t`Share A: spread $0.02\%$, ₹2 lakh waiting at each best price. Share B: spread $0.10\%$, ₹60 lakh waiting. Which one is more liquid?`,
      ],
      work: [
        t`For an order of ₹1 lakh it is A. For ₹50 lakh it is B, since in A you would eat through many prices. Traders speak of three things: tightness, which is the spread, depth, which is how much is there, and resilience, which is how fast it comes back. Always ask liquid for whom, and for what size.`,
      ],
    },
    {
      kind: 'care',
      title: 'Trading is not free, and is not a game against nobody',
      lines: [
        t`Each trade has two sides who both think it is a good idea. Costs come off both. Before you trade, ask which design you stand in, who earns the spread, and why they are glad to see you. Part 18 answers this from their side of the table.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`In the auction of the example a new buyer wants $10$ shares at up to ₹104. What is the new price?`,
      ],
      work: [
        t`At ₹102 buyers now want $22$ and $16$ are offered, so $16$ trade. At ₹103 it is $18$ against $22$, so $18$ trade. The price rises to ₹103.`,
      ],
    },
    {
      ask: [
        t`Why do buyers in an auction with one price have little reason to understate what they would pay?`,
      ],
      work: [
        t`Your limit only decides if you trade, not at which price, unless you are the last buyer who sets it. With many traders that is rare. So you may as well tell the truth.`,
      ],
    },
    {
      ask: [
        t`Ten people trade in pairs by phone. How many pairs are there? How many with twenty people? What grows faster, people or pairs?`,
      ],
      work: [
        t`$45$ and $190$. Pairs grow with the square. That is why trading gathers in one place.`,
      ],
    },
    {
      ask: [
        t`A dealer buys at ₹99.90 and sells at ₹100.10, $400$ times each per day, one share at a time. What does the dealer earn if the price stands still? What can go wrong?`,
      ],
      work: [
        t`$400\cdot0.20$ = ₹80. If the price falls while the dealer holds shares, or if the people who sell know more, the gain is gone. These are inventory risk and adverse selection, topics 18.1 to 18.3.`,
      ],
    },
    {
      ask: [
        t`Why not hold an auction every second instead of trading without pause? Name one gain and one loss.`,
      ],
      work: [
        t`Gain: being a millionth of a second faster is worth nothing, since all orders of that second are treated alike. Loss: you must wait up to a second, and you do not know the price when you send the order. Some economists do propose this.`,
      ],
    },
  ],
};

const orders: Section = {
  id: 'orders',
  title: 'The list on which everyone writes',
  plain:
    'Open the market depth of any share in your broker’s app. On the left are people who want to buy, on the right people who want to sell, each with a price and a size. That list is the order book. It has only three verbs: post, take and cancel. Every price that you have ever seen on a chart came out of these three.',
  sources: [
    { id: 'trades-quotes', at: 'ch. 3' },
    { id: 'lob-survey', at: 'section 2' },
    { id: 'aldridge', at: 'ch. 6' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Limit order, market order, cancellation',
      lines: [
        t`A limit order says: buy up to $q$ shares, but pay at most $p$. If nobody sells at that price it waits in the book. A market order says: buy $q$ shares now, at whatever prices are there. A cancellation takes a waiting order away.`,
        t`The highest waiting buy price is the bid $b$, the lowest waiting sell price the ask $a$. The spread is $s=a-b$ and the mid price $m=\tfrac{a+b}2$. All prices are multiples of a smallest step, the tick.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Who trades first? The better price goes first. Among equal prices, on most share markets, the older order goes first. So each price has a queue, and a place in it is worth something. In some futures markets a trade is instead shared out in proportion to size. Then people post more than they want, to get a larger part.`,
      ],
    },
    { kind: 'widget', id: 'play' },
    {
      kind: 'example',
      title: 'Example: walk the book',
      ask: [
        t`The bid is ₹99.95. Sellers wait with $200$ at ₹100.05, $200$ at ₹100.10 and $400$ at ₹100.15. You buy $500$ at market. What do you pay on average, and what does the book look like then?`,
      ],
      work: [
        t`$200$ at $100.05$, $200$ at $100.10$, $100$ at $100.15$. The mean is ₹100.09. The mid was ₹100.00, so the trade cost $9$ paise a share, or ₹45. The new ask is ₹100.15 with $300$ left. The spread went from $10$ to $20$ paise, and the mid rose to ₹100.05. You moved the price.`,
      ],
    },
    {
      kind: 'derive',
      id: 'post-or-take',
      title: 'Should you post or take?',
      steps: [
        {
          say: t`You need a share. The mid is $m$ and the half spread $h$. Taking costs $h$ more than the mid, for sure. If you post at the bid and get filled, you pay $h$ less than the mid.`,
          tex: t`\text{take: }+h\qquad\text{post and filled: }-h`,
        },
        {
          say: t`You are filled with chance $p$. If not, the price has run away by $d$, and you take then. What does posting cost on average?`,
          tex: t`-p\,h+(1-p)(d+h)`,
          ask: {
            prompt: 'Weigh the two endings.',
            options: [
              { tex: t`-ph+(1-p)(d+h)` },
              { tex: t`-ph+(1-p)d`, no: 'You still have to pay the half spread then.' },
              { tex: t`-ph`, no: 'The bad ending costs something too.' },
            ],
          },
        },
        {
          say: t`Set it equal to $h$ and solve for the chance at which both are the same.`,
          tex: t`2ph=(1-p)\,d\;\Rightarrow\;p^*=\frac{d}{d+2h}`,
          why: t`If the price runs away by one whole spread, $d=2h$, you need $p>\tfrac12$. If you know something that will move the price a lot, $d$ is large and you must take. People who know things take. Remember that when someone takes from you.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a place in the queue',
      ask: [
        t`The spread is one tick of ₹0.05. You post at the bid. At the front you are filled with chance $75\%$ before the price rises a tick, at the back with $35\%$. Which orders should stay?`,
      ],
      work: [
        t`Here $d=2h$, so $p^*=50\%$. At the front you gain $h(2p-2(1-p))=0.025\cdot1$, so $2.5$ paise a share against taking. At the back you lose $0.025\cdot0.6=1.5$ paise. The same price, the same size, and four paise between them. This is why firms pay for speed: to be early in the queue.`,
      ],
    },
    {
      kind: 'table',
      head: ['Order', 'What it does', 'Watch out'],
      rows: [
        ['Market', 'Takes until filled', 'In an empty book it takes any price'],
        ['Limit', 'Waits, or takes up to its price', 'May never be filled'],
        ['Immediate or cancel', 'Takes what is there, cancels the rest', 'You may get only a part'],
        ['Stop loss', 'Sleeps until a price is hit, then takes', 'Many wake up at the same price'],
        ['Iceberg', 'Shows a small part, hides the rest', 'Others learn to spot it'],
      ],
    },
    {
      kind: 'care',
      title: 'What you see is not what you can get',
      lines: [
        t`The numbers on the screen are old by the time you see them, and most of those orders will be cancelled and not traded. Others hide size. And a market order in a thin book can trade at an absurd price. Prefer a limit order that is allowed to cross the spread, with a price that you could live with.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`The ask shows $100$ at ₹50.05 and $300$ at ₹50.10. You send a limit order to buy $250$ at ₹50.05. What happens?`,
      ],
      work: [
        t`$100$ trade at once at ₹50.05. The other $150$ wait at ₹50.05 and are the new bid. The new ask is ₹50.10, so the spread is one tick.`,
      ],
    },
    {
      ask: [
        t`At one price $600$ wait: A posted $100$ first, then B $500$. A sale of $300$ comes. What do A and B get by time, and what in proportion?`,
      ],
      work: [t`By time: A $100$, B $200$. In proportion: A $50$, B $250$.`],
    },
    {
      ask: [
        t`Your order needs $p>\tfrac d{d+2h}$ to be worth posting. The spread doubles while $d$ stays. What changes?`,
      ],
      work: [
        t`With $d=2h$ at first, the needed chance falls from $\tfrac12$ to $\tfrac13$. A wide spread invites people to post, which makes it narrow again. A narrow one invites taking, which makes it wide. So a book heals itself.`,
      ],
    },
    {
      ask: [t`Can the bid be above the ask?`],
      work: [
        t`Not in one book: such an order would trade on arrival. Between two exchanges it can, for a moment. Then buy here, sell there. Machines close such gaps in thousandths of a second.`,
      ],
    },
    {
      ask: [
        t`A share trades at ₹12 with a tick of ₹0.05. Another at ₹2400 has the same tick. Which one has long queues? Why?`,
      ],
      work: [
        t`The first. One tick is $0.42\%$ of its price, a fat gain for whoever posts, so many line up at the same price. For the second it is $0.002\%$. There, going one tick ahead costs nothing, so nobody waits in line. Topic 17.3 calls them large-tick and small-tick shares.`,
      ],
    },
  ],
};

const real: Section = {
  id: 'real-books',
  title: 'Under the microscope',
  plain:
    'From far away a price is a jagged line. Zoom in and it looks different. The last price jumps up and down between two values, though nothing has happened: one person bought, the next one sold. If you measure volatility from that, you get nonsense. This topic is about what real books look like, and how to see through the jumping.',
  sources: [
    { id: 'trades-quotes', at: 'ch. 2.1 and 4' },
    { id: 'lob-survey', at: 'section 4' },
    { id: 'tsay', at: 'ch. 5' },
    { id: 'aldridge', at: 'ch. 9' },
  ],
  blocks: [
    {
      kind: 'table',
      head: ['', 'Large-tick share', 'Small-tick share'],
      rows: [
        ['Spread', 'Nearly always one tick', 'Many ticks, changes all the time'],
        ['Queues at the best price', 'Long', 'Short'],
        ['Price moves', 'Rare, one tick', 'Often, by several ticks'],
        ['A place in the queue', 'Worth a lot', 'Worth little'],
        ['Big orders', 'Mostly fit the best price', 'Sometimes eat several prices'],
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Some facts hold nearly everywhere. About $0.5\%$ of a company changes hands on a normal day. What you see waiting within $1\%$ of the price is only $1$ to $3\%$ of what will trade that day. So the book is not a warehouse. It is a thin film that is renewed all the time. The spread is widest just after the open, when nobody is sure of the price, and trading is heaviest at the open and at the close.`,
      ],
    },
    {
      kind: 'derive',
      id: 'roll',
      title: 'Find the spread without seeing the book',
      steps: [
        {
          say: t`The fair price $m$ wanders by independent steps $\varepsilon$ with variance $\sigma^2$. A buyer pays half a spread more, a seller gets half less. With $q=+1$ or $-1$ by a fair coin:`,
          tex: t`p_t=m_t+\tfrac s2q_t`,
        },
        {
          say: t`So a change in the last price has two parts.`,
          tex: t`\Delta p_t=\varepsilon_t+\tfrac s2\,(q_t-q_{t-1})`,
        },
        {
          say: t`What is the covariance with the next change? Only one coin is in both.`,
          tex: t`\operatorname{Cov}(\Delta p_t,\Delta p_{t+1})=\tfrac{s^2}4\operatorname{Cov}(q_t,-q_t)=-\tfrac{s^2}4`,
          ask: {
            prompt:
              'The coin q at time t stands in the first with plus and in the second with minus.',
            options: [
              { tex: t`-\tfrac{s^2}4` },
              { tex: t`0`, no: 'The two changes share one coin.' },
              { tex: t`+\tfrac{s^2}4`, no: 'After an up-tick a fall is more likely.' },
            ],
          },
        },
        {
          say: t`Turn it around.`,
          tex: t`s=2\sqrt{-\operatorname{Cov}(\Delta p_t,\Delta p_{t+1})}`,
          why: t`Richard Roll found this in 1984. From nothing but a list of trades you get the spread that people paid.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: read the spread from trades',
      ask: [
        t`Neighbouring changes of the last price have covariance $-0.0025$, in rupees squared. What is the spread?`,
      ],
      work: [
        t`$2\sqrt{0.0025}$ is ₹0.10. In our simulation with a true spread of $10$ paise, $250$ trades give between $9.5$ and $10.6$. If the covariance comes out positive the formula fails. Then the coins are not fair: buys follow buys. That is topic 17.5.`,
      ],
    },
    {
      kind: 'derive',
      id: 'signature',
      title: 'How the jumping spoils volatility',
      steps: [
        {
          say: t`Take the change over $k$ trades. The wandering part adds up. How many coins remain?`,
          tex: t`p_{t+k}-p_t=\sum_{i=1}^k\varepsilon_{t+i}+\tfrac s2(q_{t+k}-q_t)`,
        },
        {
          say: t`Only the first and the last. So its variance, per trade, is`,
          tex: t`\frac{\operatorname{Var}(p_{t+k}-p_t)}k=\sigma^2+\frac{s^2}{2k}`,
          ask: {
            prompt: 'Two independent coins, each with variance one, times a quarter of s squared.',
            options: [
              { tex: t`\sigma^2+\tfrac{s^2}{2k}` },
              { tex: t`\sigma^2+\tfrac{s^2}2`, no: 'Divide the coins’ part by k as well.' },
              { tex: t`k\sigma^2`, no: 'You asked for the variance per trade.' },
            ],
          },
          why: t`Drawn against $k$ this is the signature plot. It starts high and falls to the true value. The flat part tells you how far apart your prices must be before you may trust them.`,
        },
      ],
    },
    { kind: 'widget', id: 'bounce' },
    {
      kind: 'example',
      title: 'Example: on the desk, a volatility that is too high',
      ask: [
        t`The fair price moves $2$ paise per trade, the spread is $10$. A student measures volatility from trade to trade. By how much is it too high?`,
      ],
      work: [
        t`$\sigma^2=0.0004$ and $\tfrac{s^2}2=0.005$, so the measured variance is $13.5$ times too large, and the volatility $3.7$ times. Over $100$ trades the error in volatility is only $6\%$. Better still: use the mid price, which does not bounce, or add the covariances back in. Selling options on the wrong number would cost real money.`,
      ],
    },
    {
      kind: 'care',
      title: 'A reversal that nobody can earn',
      lines: [
        t`Trade prices show a clear pattern: after up comes down. Many first back-tests “discover” it and earn a fortune, by buying at the bid and selling at the ask with no queue and no wait. The pattern is the spread itself. Only a market maker earns it, and part 18 shows how much of it is left.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`The spread is $4$ paise and $\sigma=1$ paisa per trade. What is the correlation of neighbouring price changes?`,
      ],
      work: [
        t`$\tfrac{-s^2/4}{\sigma^2+s^2/2}=\tfrac{-4}{1+8}=-0.44$. Its lowest possible value is $-0.5$, when all movement is bounce.`,
      ],
    },
    {
      ask: [
        t`How many trades apart must prices be so that bounce adds only $1\%$ to the variance, for $s=10$ and $\sigma=2$ paise?`,
      ],
      work: [t`$\tfrac{s^2}{2k}=0.01\sigma^2$ gives $k=\tfrac{50}{0.04}=1250$ trades.`],
    },
    {
      ask: [
        t`Buys follow buys: the coin repeats with correlation $c$ from one trade to the next, and $c^2$ after two. What does Roll’s covariance become?`,
      ],
      work: [
        t`$\tfrac{s^2}4\operatorname{Cov}(q_1-q_0,\,q_2-q_1)=\tfrac{s^2}4(c-1-c^2+c)=-\tfrac{s^2}4(1-c)^2$. So Roll’s formula shows $(1-c)s$ and the spread looks too small.`,
      ],
    },
    {
      ask: [
        t`A share has a spread of one tick at almost all times. Does it follow that a tick is a fair price for the service?`,
      ],
      work: [
        t`No. It may be too much: the spread cannot get smaller than a tick, so people compete by queueing. Long queues are the sign that the tick is worth more than the service costs.`,
      ],
    },
    {
      ask: [
        t`₹400 crore of a share trade each day. About how much should you expect to see within $1\%$ of the price?`,
      ],
      work: [
        t`$1$ to $3\%$ of it, so ₹4 to ₹12 crore on both sides together. An order of ₹20 crore cannot be done at once at a sane price.`,
      ],
    },
  ],
};

export const ORGANISED = [organised];
export const ORDERS = [orders];
export const REAL = [real];

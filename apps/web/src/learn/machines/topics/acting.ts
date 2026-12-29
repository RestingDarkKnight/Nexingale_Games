/** 15.9 Reinforcement learning, 15.10 fake markets, 15.11 volatility, 15.12 deep hedging. */
import type { Section } from '../../course/types';

const t = String.raw;

const reward: Section = {
  id: 'reward',
  title: 'Nobody tells you the answer. You only get paid.',
  plain:
    'A child learns to cycle without a table of right answers. It tries, falls, and tries again. Reinforcement learning does the same: act, collect a reward, and slowly learn what each action is worth. The hard part is that a reward today may belong to a decision from last week.',
  sources: [{ id: 'hilpisch-rl', at: 'ch. 1 to 3' }],
  blocks: [
    {
      kind: 'definition',
      term: 'The game',
      lines: [
        t`In state $s$ you choose an action $a$, get a reward $r$ and land in a new state $s'$, by chance. A rule that says what to do in each state is a policy. You want a large total, with later rewards discounted by $\gamma<1$:`,
        { tex: t`r_1+\gamma r_2+\gamma^2r_3+\dots` },
      ],
    },
    {
      kind: 'derive',
      id: 'bellman',
      title: 'The value of an action',
      steps: [
        {
          say: t`$Q(s,a)$ is the total you can expect if you do $a$ now and play perfectly from then on. Cut it into now and later.`,
          tex: t`Q(s,a)=\E\big[r+\gamma\,(\text{best value in }s')\big]`,
        },
        {
          say: t`And the best value in the new state?`,
          tex: t`Q(s,a)=\E\Big[r+\gamma\max_{a'}Q(s',a')\Big]`,
          ask: {
            prompt: 'You have solved such an equation before. Where?',
            options: [
              { tex: t`\text{The American put}` },
              { tex: t`\text{Put–call parity}`, no: 'No choice and no time in it.' },
              { tex: t`\text{Linear regression}`, no: 'There you are told the answers.' },
            ],
          },
          why: t`Hold or exercise, whichever is larger, going backwards: topic 10.6. This is Bellman’s equation. If you know the odds of the game you can solve it by repeating the right side until nothing changes.`,
        },
        {
          say: t`You do not know the odds. But each step gives you one sample of the right side.`,
          tex: t`\begin{aligned}Q(s,a)\leftarrow{}&Q(s,a)\\&+\eta\Big[r+\gamma\max_{a'}Q(s',a')-Q(s,a)\Big]\end{aligned}`,
          why: t`This is Q-learning, by Watkins, 1989. The bracket is a surprise: what you got, plus what you now expect, less what you thought. It is a running mean, as in topic 5.8, whose target moves.`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Now a small market. A signal is up or down. Each day it stays as it is with chance $90\%$. When it is up, the next return has mean $0.3$, when down $-0.3$, and always a noise of size $1$. You may be short one, flat, or long one. Each unit you trade costs $0.6$. We use $\gamma=0.9$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: greedy is wrong',
      ask: [
        t`You are flat and the signal turns up. Going long earns $0.3$ tomorrow on average and costs $0.6$. Someone who looks one day ahead stays flat. Is that right?`,
      ],
      work: [
        t`No. The signal lives on for a while. The expected signal after $k$ days is $0.8^k$ of today’s, so a held unit earns $\tfrac{0.3}{1-0.9\cdot0.8}=1.07$ in total, more than the cost. Solving Bellman’s equation gives long $1.32$ against flat $1.19$. It also says: with a stay chance of $70\%$ the signal is too short, and you should never trade at all.`,
      ],
    },
    { kind: 'widget', id: 'reward' },
    {
      kind: 'example',
      title: 'Example: how long does it take?',
      ask: [
        t`The best policy follows the signal and earns $0.18$ a day. Three machines learn from nothing. What do they earn after $1000$, $5000$ and $20000$ days?`,
      ],
      work: [
        t`After $1000$: $0.09$, $0.16$ and zero. After $5000$: one has the right policy, two earn $0.16$. After $20000$: two are right and one is close. $20000$ trading days are $79$ years, for a game with six states and three actions. Noise is the enemy. That is why learning by reward in finance nearly always happens in a simulator.`,
      ],
    },
    {
      kind: 'result',
      title: 'Try new things, or use what you know?',
      lines: [
        t`If you always do what looks best, you never find out what else is good. So with a small chance $\epsilon$ do something at random. Start with a lot of it, and lower it with time. Q-learning may learn from such random steps, and from other people’s records too, since the target always uses the best next action and not the one taken.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`With many states a table is hopeless: ten prices, ten volumes and ten positions are a thousand cells already. So a network takes the state and gives one $Q$ for each action. This is deep Q-learning. It needs two tricks to be stable. Learn from a random mix of old steps, so that neighbours do not repeat each other. And take the target from a frozen copy of the network, renewed now and then, or it chases its own tail.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, what is the state?',
      ask: [
        t`You want a machine that sells ₹50 crore of shares within a day at a good price. Name state, action and reward. What must not be forgotten in the state?`,
      ],
      work: [
        t`State: time left, shares left, spread, sizes at the bid and ask, recent moves. Action: how much to send now, and at which price. Reward: money received less the price at the start. Do not forget time left and shares left, or it cannot know that it must hurry. Part 18 solves this by hand first. Always have such a rival at your side before you trust a machine.`,
      ],
    },
    {
      kind: 'care',
      title: 'It will do what you pay for',
      lines: [
        t`Reward profit alone, and it learns to sell crash insurance. Reward a high Sharpe ratio, and it learns to stop trading after a good start. If the simulator fills every order at the middle price, it learns to trade all day. The machine finds every hole in the rules. So does a trader with a bonus.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Rewards are $1$ for ever and $\gamma=0.95$. What is the total worth?`],
      work: [t`$\tfrac1{1-0.95}=20$. So $\gamma$ says how far you look: about $20$ steps.`],
    },
    {
      ask: [
        t`$Q(s,a)=2$, $\eta=0.1$, $\gamma=0.9$. You get $r=1$ and land where the best value is $3$. Update.`,
      ],
      work: [t`Target $1+2.7=3.7$, surprise $1.7$, new value $2.17$.`],
    },
    {
      ask: [t`What does Q-learning become for $\gamma=0$?`],
      work: [
        t`The mean reward of each action in each state. That is plain supervised learning, for someone who never thinks beyond tomorrow.`,
      ],
    },
    {
      ask: [
        t`In the market of the text, what does the best policy earn per day if trading costs $c$ per unit? For which $c$ is it zero?`,
      ],
      work: [
        t`$0.3$ less the cost of a turn: with chance $0.1$ you trade two units. So $0.3-0.2c$, zero at $c=1.5$. For $c=0.6$: $0.18$.`,
      ],
    },
    {
      ask: [
        t`Does your trading change the next price? Why does the answer matter for the choice of method?`,
      ],
      work: [
        t`If not, you can replay history with any actions and learn from all of them at once. If it does, history cannot tell you what would have happened, and you need a simulator with impact.`,
      ],
    },
  ],
};

const fake: Section = {
  id: 'fake-markets',
  title: 'One history is not enough',
  plain:
    'The market ran only once. A machine that needs a million days must be fed with days that never happened. You can draw them from a formula, cut and mix the real ones, or let two networks fight until one forges days that the other cannot tell from real. Then comes the real question: how do you test a forgery?',
  sources: [
    { id: 'hilpisch-rl', at: 'ch. 4 and 5' },
    { id: 'deep-learning', at: 'ch. 20' },
    { id: 'vuletic', at: 'ch. 1, 3 and 5' },
  ],
  blocks: [
    {
      kind: 'table',
      head: ['Way', 'What it keeps', 'What it loses'],
      rows: [
        ['Bell curve', 'Mean and volatility', 'Tails, storms'],
        ['Shuffle the real days', 'All sizes, all tails', 'The order: storms, trends'],
        ['Shuffle blocks of days', 'Storms inside a block', 'Links between blocks, new events'],
        ['A model such as GARCH', 'Whatever you wrote into it', 'What you did not think of'],
        ['A generative network', 'What it could learn', 'You do not know what'],
      ],
    },
    {
      kind: 'result',
      title: 'Three marks of a real market',
      lines: [
        t`Returns themselves are nearly uncorrelated from day to day. Their sizes are not: $|r|$ today is linked with $|r|$ weeks later. And the kurtosis, $3$ for a bell curve, is far larger. Any fake must pass at least these three, topics 4.5 and 12.1.`,
      ],
    },
    { kind: 'widget', id: 'fake' },
    {
      kind: 'example',
      title: 'Example: grade four forgers',
      ask: [
        t`Ten years of days have kurtosis $7.0$, and sizes one day apart have correlation $0.13$, twenty days apart $0.07$. Grade the fakes.`,
      ],
      work: [
        t`Bell curve: kurtosis $2.9$, correlations near zero. Fails both. Shuffled days: $8.2$, and zero. Tails yes, storms no. Blocks of $50$ days: $7.8$, with $0.16$ and $0.04$. Good inside a block, weaker across. The true model with new luck: $13$, with $0.32$ and $0.17$. Even the truth looks different the next time! So never demand an exact match with one history.`,
      ],
    },
    {
      kind: 'definition',
      term: 'GAN, a generative adversarial network',
      lines: [
        t`A forger $G$ turns noise $z$ into fake data $G(z)$. A detective $D$ sees real and fake pieces and gives the chance that a piece is real. $D$ is trained to be right, and $G$ to make $D$ wrong:`,
        {
          tex: t`\min_G\max_D\;\E\ln D(x)+\E\ln\big(1-D(G(z))\big)`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'gan',
      title: 'What the game leads to',
      steps: [
        {
          say: t`Real data have density $p$, fakes $q$. At one point $x$ the detective makes this large in $D$:`,
          tex: t`p\ln D+q\ln(1-D)`,
        },
        {
          say: 'Set the slope to zero.',
          tex: t`\frac pD=\frac q{1-D}`,
          ask: {
            prompt: 'So the best detective says…',
            options: [
              { tex: t`D^*=\dfrac p{p+q}` },
              { tex: t`D^*=\dfrac pq`, no: 'A chance cannot be above one.' },
              { tex: t`D^*=\tfrac12`, no: t`Only where $p=q$.` },
            ],
          },
          why: t`It is Bayes with even odds: how likely is it that a piece found here is real?`,
        },
        {
          say: t`Put it back. After some algebra the forger’s loss is`,
          tex: t`-\ln4+\text{KL}\Big(p\,\Big\|\,\tfrac{p+q}2\Big)+\text{KL}\Big(q\,\Big\|\,\tfrac{p+q}2\Big)`,
          why: t`$\text{KL}(p\|m)=\int p\ln\tfrac pm$ is never negative, and zero only if $p=m$.`,
        },
        {
          say: t`So the best forger has $q=p$, and then`,
          tex: t`D^*=\tfrac12\text{ everywhere, loss }-\ln4=-1.386`,
          why: t`At the end the detective flips a coin. That is the theory, for perfect players with endless data.`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`In practice the two circle around each other. The forger may find one kind of day that always fools the detective, and make only that: mode collapse. In finance this means that all fake days look alike, and that crashes are missing. Watch the variety of the fakes and not only the score.`,
        t`Vuletić’s thesis at Oxford shows how to make such networks useful for markets. Let the forger start from today’s state, so that it makes tomorrows and not just days. Add to its loss what you care about, such as the profit and Sharpe ratio of trading on its forecasts. And for volatility surfaces give less weight to those tomorrows that would allow arbitrage.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, test a generator',
      ask: [
        t`A vendor sells ten thousand years of artificial index returns. Which tests do you run?`,
      ],
      work: [
        t`First the three marks, and the skew. Then: train a detective of your own on real against fake days, and hope for $50\%$. Then the test that counts: train your strategy on the fakes and test it on real days. If it does about as well as one trained on real days, the fakes hold what you need. Last: ask for the largest fall in ten thousand years. If it is no larger than in the real sample, the generator has learned to copy and not to imagine.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the detective’s guess',
      ask: [
        t`Real returns are normal with volatility $1$, fakes with volatility $0.8$. What does the best detective say about a return of $0$, and of $3$?`,
      ],
      work: [
        t`At $0$: densities $0.399$ and $0.499$, so $D=44\%$. At $3$: $0.00443$ and $0.00044$, so $D=91\%$. The far days betray the forger. They are few, so the slope he gets from them is weak, and tails are learned last.`,
      ],
    },
    {
      kind: 'care',
      title: 'No new information',
      lines: [
        t`A generator trained on ten years knows what these ten years knew, and not more. A million fake days do not make a weak signal sure: they repeat the same luck with new noise. Use fakes to train machines that need many paths, as in topic 15.12, and to ask “what if”. Never use them to prove that something works.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`The detective is right $50\%$ of the time. Name two very different reasons.`],
      work: [
        t`The forger is perfect, or the detective is too weak. Try a stronger detective before you celebrate.`,
      ],
    },
    {
      ask: [
        t`You shuffle blocks of $20$ days. How strong is the link of sizes $20$ days apart in the fake?`,
      ],
      work: [
        t`Close to zero: two days $20$ apart are never in the same block. Blocks must be longer than the memory you need.`,
      ],
    },
    {
      ask: [t`Where $p=0.3$ and $q=0.1$, what is $D^*$? Which way should the forger move?`],
      work: [t`$75\%$. He makes too few pieces here and should make more.`],
    },
    {
      ask: [
        t`You need days for two shares together. What goes wrong if you shuffle each series by itself?`,
      ],
      work: [
        t`Their link is gone, and crashes no longer come together. Shuffle whole days, all shares at once.`,
      ],
    },
    {
      ask: [t`Compute $\text{KL}(p\|m)$ for $p=(1,0)$ and $m=(\tfrac12,\tfrac12)$.`],
      work: [
        t`$1\cdot\ln2=0.693$. If real and fake never overlap, both terms are $\ln2$ and the loss is $0$. Then the forger gets no slope at all.`,
      ],
    },
  ],
};

const surface: Section = {
  id: 'vol-networks',
  title: 'How will the smile move?',
  plain:
    'When the index falls, implied volatility jumps. By how much, at which strike, for which date? A delta that ignores this is wrong every day. A small network can learn it from data. We set it against a straight line and against a formula with three numbers, and see what the extra freedom buys.',
  sources: [
    { id: 'cao-chen-hull', at: 'whole paper' },
    { id: 'vuletic', at: 'ch. 2 and 3' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`The question of Cao, Chen and Hull: given the return of the index over one day, how much does the implied volatility of each option change? The inputs are the return, the delta of the option as a measure of its strike, and its time to maturity. In a second version they add the level of the VIX. The output is one number.`,
      ],
    },
    {
      kind: 'derive',
      id: 'delta',
      title: 'Why it matters: the delta you should use',
      steps: [
        {
          say: t`An option costs $C(S,\sigma)$, and $\sigma$ moves with $S$. For a small move of the index:`,
          tex: t`dC=\frac{\partial C}{\partial S}\,dS+\frac{\partial C}{\partial\sigma}\,d\sigma`,
        },
        {
          say: t`Split $d\sigma$ into what goes with $dS$ and the rest.`,
          tex: t`d\sigma=\beta\,dS+\text{rest},\qquad\beta=\frac{\E[d\sigma\mid dS]}{dS}`,
        },
        {
          say: 'So the hedge that leaves the least variance is',
          tex: t`\Delta=\Delta_{BS}+\mathcal V\,\beta`,
          ask: {
            prompt: t`For an index, $\beta<0$. So a call needs…`,
            options: [
              { tex: t`\text{fewer shares than }\Delta_{BS}` },
              {
                tex: t`\text{more shares}`,
                no: t`Vega is positive and $\beta$ negative: subtract.`,
              },
              { tex: t`\text{the same}`, no: t`Only if volatility did not react.` },
            ],
          },
          why: t`When the index rises the call gains from $S$ and loses from $\sigma$. So it moves less than Black–Scholes says.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: the size of the repair',
      ask: [
        t`$S=100$, a three-month call at the money, $\sigma=20\%$. One per cent of the index moves implied volatility by $-0.83$ points. Find both deltas.`,
      ],
      work: [
        t`$\Delta_{BS}=0.52$. Vega is $0.199$ per point. So $\Delta=0.52-0.199\cdot0.83=0.35$. A third less. If you hedge with $0.52$, you are long the index through the back door.`,
      ],
    },
    {
      kind: 'result',
      title: 'The rival with three numbers',
      lines: [
        t`Hull and White found that the expected change is well described by`,
        {
          tex: t`\E[d\sigma]=\frac{dS}{S}\cdot\frac{a+b\,\delta+c\,\delta^2}{\sqrt T}`,
        },
        t`with the option’s delta $\delta$. Short dates react more, by the root of time, and low strikes differ from high ones. Three numbers, found by regression. A network must beat this, not a straw man.`,
      ],
    },
    { kind: 'widget', id: 'surface' },
    {
      kind: 'example',
      title: 'Example: a line, a network, and the truth',
      ask: [
        t`In the widget the true reaction is bent: falls move volatility more than rises, and large falls more than in proportion. There are $250$ noisy days for training and $5000$ new ones. Compare the typical miss.`,
      ],
      work: [
        t`Line: $0.572$ points. Network with six units: $0.514$. The truth itself: $0.503$, the pure noise. So the network finds nearly all there is to find. The gain sounds small, but it sits in the large falls, where the line is off by more than a point, and these are the days on which hedges matter.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`The lesson of the paper is in the title: understanding. After training, the authors looked at what the network had learned. The surface reacts differently in calm and in nervous markets. So the network served as a microscope. Once you see the shape, you may write a better formula, and keep the formula.`,
      ],
    },
    {
      kind: 'result',
      title: 'The whole surface at once',
      lines: [
        t`A surface is a grid of numbers that move together. In Vuletić’s data on the S&P 500 four principal components explain about $90\%$ of the daily moves: a level, a tilt between strikes, a tilt between dates, a bend. So predict a few numbers and not hundreds. Then check the result for free lunches: prices must fall and bend the right way across strikes, topic 9.8, and total variance must not fall with time, topic 12.3.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: teach it the rules',
      ask: [
        t`A network predicts tomorrow’s call prices for strikes $95$, $100$, $105$: $7.0$, $4.1$, $0.9$. What is wrong, and how do you stop it?`,
      ],
      work: [
        t`The butterfly costs $7.0-8.2+0.9=-0.3$: free money. Two cures. Add a fine to the loss, $\lambda\max(0,-\text{butterfly})$. Or build the network so that it cannot happen, for instance by letting it output the density, which is positive, and adding up prices from it.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, is it really better?',
      ask: [
        t`The network lowers the hedging error of your index options by $5\%$ against the formula with three numbers, on two years of new data. Do you switch?`,
      ],
      work: [
        t`Look where the $5\%$ comes from. If from a few days in one month, it is luck. If from short options in nervous markets, it may be real, and you could add one term to the formula. Then think of the bad day: the index falls $8\%$, which the network never saw. A formula goes on as a known curve. A network with $\tanh$ goes flat, one with other bends goes anywhere. Many desks use the network to find the formula, and trade the formula.`,
      ],
    },
    {
      kind: 'care',
      title: 'Same day, many options',
      lines: [
        t`A day with $2000$ quoted options is not $2000$ lessons. They all share one move of the index. So two years are $500$ lessons, whatever the size of the file. Split by days and never by rows, or tomorrow’s answer sits in the training set, topic 15.2.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$\Delta_{BS}=-0.40$ for a put, vega $0.18$ per point, and volatility rises $0.9$ points when the index falls by $1$. Which hedge ratio?`,
      ],
      work: [
        t`$\beta=-0.9$: $-0.40-0.162=-0.56$. The put gains twice in a fall, so it needs more shares.`,
      ],
    },
    {
      ask: [
        t`With $a=-0.25$, $b=c=0$ in the three-number formula and volatility in points per per cent, how much more does a one-month option react than a one-year one?`,
      ],
      work: [t`$\sqrt{12}=3.5$ times.`],
    },
    {
      ask: [t`Why use the option’s delta as input and not the strike?`],
      work: [
        t`A strike of $5000$ means something else when the index has moved to $6000$. Delta says where the option stands for any level, volatility and date. Good inputs save data.`,
      ],
    },
    {
      ask: [
        t`A share has $\beta>0$ between price and volatility, as some commodities do. Should a call be hedged with more or fewer shares?`,
      ],
      work: [t`More. A rise lifts volatility too, so the call gains twice.`],
    },
    {
      ask: [t`Call prices for strikes $90$, $100$, $110$ are $13$, $7$, $3$. Any arbitrage?`],
      work: [
        t`They fall, the slopes $-0.6$ and $-0.4$ are between $-1$ and $0$, and the butterfly costs $13-14+3=2>0$. None.`,
      ],
    },
  ],
};

const deep: Section = {
  id: 'deep-hedging',
  title: 'A machine that hedges, trained by you',
  plain:
    'This is where the course comes together. We sell a call. There are costs, and we trade ten times. We do not tell the machine about delta, Black–Scholes or Itô. We only say how much pain each result causes, and let it practise. It finds delta by itself, and where costs are high it finds something better.',
  sources: [
    { id: 'deep-hedging', at: 'sections 3 to 5' },
    { id: 'hilpisch-rl', at: 'ch. 7' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'The job',
      lines: [
        t`You sold a one-month call at $100$ for its Black–Scholes price, $2.30$. At ten dates $k$ you choose the number of shares $\delta_k$. Each trade costs a share $c$ of its value. At the end you have`,
        {
          tex: t`\begin{aligned}X={}&2.30-(S_T-K)^+\\&+\sum_k\delta_k(S_{k+1}-S_k)-c\sum_kS_k|\delta_k-\delta_{k-1}|\end{aligned}`,
        },
        t`and at the end you also pay to sell what you hold.`,
      ],
    },
    {
      kind: 'derive',
      id: 'train',
      title: 'How it learns',
      steps: [
        {
          say: t`The rule is a network. What must it see to decide?`,
          tex: t`\delta_k=\text{net}\Big(\frac{\ln(S_k/K)}{\sigma\sqrt{T-t}},\;T-t,\;\delta_{k-1}\Big)`,
          ask: {
            prompt: 'Why does it need the shares it holds already?',
            options: [
              { tex: t`\text{Trading away from them costs}` },
              {
                tex: t`\text{To know the price}`,
                no: 'The price is in the first input.',
              },
              {
                tex: t`\text{It does not}`,
                no: 'Without costs that is true. With costs the best next step depends on where you stand.',
              },
            ],
          },
          why: t`Our network has three inputs, eight hidden units and one output squeezed between $0$ and $1$: $41$ weights in all.`,
        },
        {
          say: t`Say what hurts. A low mean, and a wide spread.`,
          tex: t`\text{pain}=-\E X+\tfrac12\operatorname{Var}X`,
          why: t`The paper allows many measures of pain, such as the mean of the worst $5\%$, topic 14.4. The choice is yours, and it must be made openly.`,
        },
        {
          say: t`Draw $128$ price paths. Walk along each with the present network. Then go back along each path with the chain rule: a trade at $k$ changes the gain of its day, the costs now, the costs tomorrow, and through $\delta_k$ what the network does tomorrow.`,
          tex: t`\begin{aligned}\frac{\partial X}{\partial\delta_k}={}&S_{k+1}-S_k\\&-cS_k\,\text{sgn}(\delta_k-\delta_{k-1})\\&+cS_{k+1}\,\text{sgn}(\delta_{k+1}-\delta_k)\end{aligned}`,
          why: t`It is topic 15.6 along time, as in topic 15.7. We need no Q values, since we know exactly how the result depends on each trade.`,
        },
        {
          say: t`One step of Adam, new paths, again.`,
          tex: t`w\leftarrow w-\eta\,\nabla_w\,\text{pain}`,
        },
      ],
    },
    { kind: 'widget', id: 'hedge' },
    {
      kind: 'example',
      title: 'Example: it finds delta',
      ask: [
        t`No costs. Black–Scholes says that $\Delta$ is best. After $2000$ rounds, how close is the network? Compare on $10000$ new paths.`,
      ],
      work: [
        t`Spread of the result: $0.609$ for the network, $0.606$ for delta. Without a hedge it would be about $3.5$. At a price of $96$, $100$ and $104$ after three days it holds $0.20$, $0.51$, $0.80$. Delta says $0.21$, $0.51$, $0.80$. Nobody told it the formula.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: with costs it beats delta',
      ask: [t`Now each trade costs half a per cent. Compare again.`],
      work: [
        t`Delta: mean $-0.98$, spread $0.71$, pain $1.24$. Network: mean $-0.78$, spread $0.77$, pain $1.08$. It saves a fifth of the costs for a little more risk.`,
        t`Look at how. At a price of $100$ delta always wants $0.51$. The network, if it holds $0.2$, goes to $0.45$. If it holds $0.5$ it stays, at $0.52$. If it holds $0.8$ it goes down only to $0.64$. It has found a zone without trades, and it moves to its edge and not to the middle. In topic 11.4 this took a hard theorem.`,
      ],
    },
    {
      kind: 'result',
      title: 'And the price',
      lines: [
        t`What should you charge, with costs and risk included? Enough that selling hurts no more than not selling. Doing nothing has pain $0$. So charge the fee plus the pain: $2.30+1.08=3.38$. A desk that hedges by plain delta needs $3.54$ and loses the deal. In a market with no perfect hedge the price depends on who sells, topic 11.5.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the world is wilder than the simulator',
      ask: [
        t`Train at a volatility of $20\%$, then let the real world have $30\%$. What happens to the network and to delta?`,
      ],
      work: [
        t`Both lose about $1.2$ more on average: the option was sold too cheaply, and no hedge repairs that. The worst $5\%$ cost the network $4.8$ on average and delta $5.5$. Here the network is no worse in a strange world, but it had luck: it was never trained for it. Train on many volatilities, on jumps and on the fakes of topic 15.10, and let it see recent volatility as an input.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, what is it good for?',
      ask: [
        t`Your desk has $4000$ options on one index, and hedges with the future and five liquid options. Why is this a better job for deep hedging than one call?`,
      ],
      work: [
        t`For one call you have formulas. For the book each hedge has its own cost, the risks partly cancel, and trading an option today changes what you need tomorrow. No formula covers it. The method does not care: more inputs, more outputs, the same training. It learns to leave alone what cancels anyway. Banks report large savings of cost on such books. Ask them for the test.`,
      ],
    },
    {
      kind: 'care',
      title: 'What you must be able to answer',
      lines: [
        t`Which markets has it seen? What does it do when the price gaps by $10\%$? Who notices when it goes wrong, and who switches it off? If you hedge by delta and lose, you can explain every rupee. Keep delta running next to the machine, and look into each day on which they differ much.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Count the weights of a network with $3$ inputs, $8$ hidden units and $1$ output.`],
      work: [t`$8\cdot(3+1)+8+1=41$.`],
    },
    {
      ask: [t`You hold $0.8$ shares at $100$ and go to $0.5$. What does it cost at $c=0.5\%$?`],
      work: [t`$0.3\cdot100\cdot0.005=0.15$.`],
    },
    {
      ask: [
        t`What would the network learn if the pain were only $-\E X$, with costs and a fair market?`,
      ],
      work: [
        t`Never to trade: each trade costs and none earns on average. Without fear there is no hedging.`,
      ],
    },
    {
      ask: [t`And if your simulator gave the share a drift of $+10\%$ a year by mistake?`],
      work: [
        t`It would hold more shares than needed and call the gain hedging. Train under a measure without drift, or your hedge becomes a bet.`,
      ],
    },
    {
      ask: [t`Why is it easier to train this than a Q-learning agent on the same job?`],
      work: [
        t`We know the formula for the result, so each path gives the exact slope for each trade. Q-learning only sees a reward and must guess which trade earned it. Use Q-learning when your trades move the market in ways you cannot write down.`,
      ],
    },
  ],
};

export const REWARD = [reward];
export const FAKE = [fake];
export const SURFACE = [surface];
export const DEEP = [deep];

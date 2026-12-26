/** 10.5 Risk-neutral pricing, 10.6 American options and 10.10 pricing as a game. */
import type { Section } from '../../course/types';

const t = String.raw;

const neutral: Section = {
  id: 'risk-neutral',
  title: 'Two theorems that hold everything up',
  plain:
    'There is no free money exactly when fair odds exist. Every payoff can be hedged exactly when there is only one set of them. Learn these two sentences, and the rest of pricing is detail.',
  sources: [
    { id: 'shreve-2', at: '5.2 to 5.4' },
    { id: 'hull', at: '28.1, 28.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Arbitrage, risk-neutral measure',
      lines: [
        t`An arbitrage is a strategy that starts with $0$, pays for itself, never ends below $0$, and ends above $0$ with positive chance.`,
        t`A risk-neutral measure $\tilde P$ is equivalent to $P$ (the same things are possible), and makes every discounted asset price a martingale.`,
      ],
    },
    {
      kind: 'result',
      title: 'The two fundamental theorems',
      lines: [
        '1. There is no arbitrage if and only if there is a risk-neutral measure.',
        '2. If so, every claim can be hedged if and only if that measure is the only one. Such a market is called complete.',
        t`In both cases a price without arbitrage has the form $V_t=\tilde{\E}\big[e^{-r(T-t)}V_T\mid\mathcal F_t\big]$. (In continuous time the first theorem needs a slightly stronger form of “no free money”.)`,
      ],
    },
    {
      kind: 'derive',
      id: 'easy-half',
      title: 'The easy half of the first theorem',
      steps: [
        {
          say: t`Let $\tilde P$ be risk-neutral, and let $X$ be the value of a strategy that pays for itself. It earns $r$ on cash and holds $\Delta$ shares.`,
          tex: t`d(e^{-rt}X)=\Delta\,d(e^{-rt}S)`,
        },
        {
          say: 'The discounted share is a martingale under the fair odds, so the discounted strategy is one too.',
          tex: t`\tilde{\E}\big[e^{-rT}X_T\big]=X_0=0`,
        },
        {
          say: t`If $X_T\ge0$ always, its mean can be zero only if $X_T=0$ for sure.`,
          tex: t`\tilde P(X_T>0)=0\;\Rightarrow\;P(X_T>0)=0`,
          ask: {
            prompt: t`Why may we go from $\tilde P$ to $P$?`,
            options: [
              { tex: t`\text{They are equivalent}` },
              { tex: t`\text{They are equal}`, no: 'They give different chances to most events.' },
              { tex: t`X\text{ is normal}`, no: 'No law was assumed.' },
            ],
          },
        },
        {
          say: 'So no arbitrage exists. The other half separates two convex sets by a plane: the normal of the plane is the list of state prices.',
          tex: t`\text{fair odds}\;\Rightarrow\;\text{no arbitrage}`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'representation',
      title: 'Where the hedge comes from',
      steps: [
        {
          say: t`Define $V_t=e^{-r(T-t)}\tilde{\E}_t[V_T]$. Then $e^{-rt}V_t$ is a martingale.`,
          tex: t`e^{-rt}V_t=\tilde{\E}_t\big[e^{-rT}V_T\big]`,
        },
        {
          say: 'The martingale representation theorem: if the only noise is W, every martingale is a stochastic integral against W.',
          tex: t`d(e^{-rt}V)=\phi_t\,d\tilde W`,
        },
        {
          say: t`The discounted share moves with the same noise.`,
          tex: t`d(e^{-rt}S)=e^{-rt}\sigma S\,d\tilde W`,
          ask: {
            prompt: t`How many shares copy the claim?`,
            options: [
              { tex: t`\Delta=\frac{e^{rt}\phi_t}{\sigma S}` },
              {
                tex: t`\Delta=\phi_t`,
                no: t`The share itself moves by $\sigma S$ per unit of noise.`,
              },
              { tex: t`\Delta=\sigma S\phi_t`, no: 'Divide, do not multiply.' },
            ],
          },
        },
        {
          say: t`So a hedge exists for every payoff, even one that depends on the whole path. If $V=V(t,S)$, Itô says which: $\Delta=V_S$.`,
          tex: t`V_t=\text{cost of the hedge}=\text{fair mean}`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: three futures, many fair odds',
      ask: [
        t`A share at $100$ goes to $120$, $100$ or $80$. Rates are zero. Which fair odds exist, and which prices are possible for a call with strike $100$?`,
      ],
      work: [
        t`$20a-20c=0$, so $a=c$, and the middle gets $1-2a$ with $0<a<\tfrac12$. The call is worth $20a$: anything between $0$ and $10$. The market is not complete. If a digital on the middle trades at $0.4$, then $a=0.3$ and the call must cost $6$. Prices of traded options pick the measure.`,
      ],
    },
    { kind: 'widget', id: 'measures' },
    {
      kind: 'example',
      title: 'Example: one reward for one risk',
      ask: [
        t`Two assets with the same noise have $\mu_1,\sigma_1$ and $\mu_2,\sigma_2$. What must hold?`,
      ],
      work: [
        t`One $\theta$ must remove both drifts: $\tfrac{\mu_1-r}{\sigma_1}=\tfrac{\mu_2-r}{\sigma_2}$. This is the market price of risk. An option on a share has the same Sharpe ratio as the share at every moment. It is leverage, not a better deal.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, what cannot be hedged',
      ask: [
        'Volatility changes at random, and only share and cash trade. How many fair measures are there?',
      ],
      work: [
        t`Infinitely many: the noise of the volatility has no traded asset, so its $\theta$ is free. A model for stochastic volatility must therefore be fitted to option prices, or, what is the same, options must be used in the hedge. Jumps of random size are worse still.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Two assets, one noise: $\mu_1=9\%$, $\sigma_1=20\%$, $\mu_2=11\%$, $\sigma_2=30\%$, $r=5\%$. Arbitrage?`,
      ],
      work: [t`Both ratios are $0.2$. No.`],
    },
    {
      ask: [t`Price a claim that pays $\ln S_T$.`],
      work: [t`$e^{-rT}\big(\ln S_0+(r-\tfrac12\sigma^2)T\big)$.`],
    },
    {
      ask: [t`Price $S_T^2$ and find its hedge.`],
      work: [t`$S^2e^{(r+\sigma^2)(T-t)}$ and $\Delta=2Se^{(r+\sigma^2)(T-t)}$.`],
    },
    {
      ask: [
        t`There are $m$ independent noises and $k$ traded shares. When can the market be complete?`,
      ],
      work: [t`If the $k$ volatility vectors span all $m$ directions. That needs $k\ge m$.`],
    },
    {
      ask: [
        t`A market has two different risk-neutral measures. What does the set of all of them look like, and what follows for the price of a claim?`,
      ],
      work: [
        t`It is convex: mixtures are risk-neutral too. So the possible prices of a claim form an interval, or a single number if it can be hedged.`,
      ],
    },
  ],
};

const american: Section = {
  id: 'american-options',
  title: 'When should you stop?',
  plain:
    'An American option can be used on any day. Its price is the value of the best plan. Finding that plan is a problem of its own kind: at each moment, compare what you get now with what waiting is worth.',
  sources: [
    { id: 'shreve-1', at: 'ch. 4' },
    { id: 'shreve-2', at: 'ch. 8' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'American option as optimal stopping',
      lines: [
        { tex: t`V_t=\max_{\tau\ge t}\;\tilde{\E}_t\big[e^{-r(\tau-t)}g(S_\tau)\big]` },
        t`where $\tau$ runs over all stopping times up to $T$: rules that use only what is known. The seller charges for the best rule, since the buyer may find it.`,
      ],
    },
    {
      kind: 'result',
      title: 'Two zones',
      lines: [
        t`Where waiting is better, $V>g$, and the Black–Scholes equation holds. Where using is better, $V=g$. Between them lies the border $b(t)$. In one line:`,
        { tex: t`\max\Big(V_t+rSV_S+\tfrac12\sigma^2S^2V_{SS}-rV,\;g-V\Big)=0` },
        t`On a tree: $V=\max(\text{use},\text{wait})$ at each node. The discounted value is the smallest supermartingale above the discounted payoff (the Snell envelope).`,
      ],
    },
    {
      kind: 'derive',
      id: 'perpetual',
      title: 'A put that never expires, solved in full',
      steps: [
        {
          say: t`Without an end date nothing depends on $t$. In the waiting zone $S>b$:`,
          tex: t`rSV'+\tfrac12\sigma^2S^2V''-rV=0`,
        },
        {
          say: t`Try $V=S^p$.`,
          tex: t`rp+\tfrac12\sigma^2p(p-1)-r=0\;\Rightarrow\;p=1\ \text{or}\ p=-\gamma,\quad\gamma=\frac{2r}{\sigma^2}`,
          ask: {
            prompt: t`Which one fits a put for large $S$?`,
            options: [
              { tex: t`S^{-\gamma}` },
              { tex: t`S^1`, no: 'A put is worth less and less as the share rises.' },
              { tex: t`\text{both}`, no: t`The $S$ part would grow without limit.` },
            ],
          },
        },
        {
          say: t`At the border you get $K-b$, so`,
          tex: t`V(S)=(K-b)\Big(\frac Sb\Big)^{-\gamma}`,
        },
        {
          say: t`Which $b$? The holder picks the one that makes $V$ largest. Set the derivative of $(K-b)b^\gamma$ to zero.`,
          tex: t`b=\frac{\gamma}{1+\gamma}K=\frac{2r}{2r+\sigma^2}\,K`,
        },
        {
          say: 'Check the slope of V at b.',
          tex: t`V'(b)=-\gamma\,\frac{K-b}b=-1`,
          why: t`It equals the slope of the payoff. The value touches the payoff without a corner. This “smooth pasting” holds at every optimal border, and it is how one finds $b(t)$ when there is no formula.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: numbers',
      ask: [t`$K=100$, $r=5\%$, $\sigma=20\%$. Find border and value at $S=100$.`],
      work: [
        t`$\gamma=2.5$, $b=71.43$, $V=28.57\times1.4^{-2.5}=12.32$. With one year to go it is $6.09$, and the European put is $5.57$. Early exercise is worth $0.52$ here, almost a tenth.`,
      ],
    },
    { kind: 'widget', id: 'border' },
    {
      kind: 'text',
      lines: [
        t`Close to expiry the border climbs to $K$ (if there are no dividends), and very steeply: there is little left to wait for. With one year left it is near $81$, with three months $87$, with four days $96$. No formula for it is known. It solves an integral equation, and in practice one uses trees, grids or regression.`,
        t`Why use a put early? To earn interest on $K$. So with $r=0$ you never do. Why use a call early? To catch a dividend. The best moment is just before the share goes ex-dividend, if the dividend is larger than the interest on the strike and the value of the put you give up.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a call before a dividend',
      ask: [
        t`A deep call: $S=120$, $K=100$, one month left, $r=6\%$. The share goes ex a dividend of $3$ tomorrow. Use it today?`,
      ],
      work: [
        t`Using it: $20$. Waiting: the share falls to $117$, and the call is worth about $117-100e^{-0.005}=17.5$ plus a small put value. Use it. Traders who forget this give the dividend to the sellers. Exchanges publish the open interest that was “left on the table” in this way.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find the border of the perpetual put for $r=8\%$, $\sigma=40\%$, $K=50$.`],
      work: [t`$\tfrac{0.16}{0.16+0.16}\times50=25$. High volatility makes waiting worth more.`],
    },
    {
      ask: [t`What is a perpetual American call worth on a share without dividends?`],
      work: [
        t`$S$. The strike never has to be paid, and waiting always beats using. With a dividend yield there is a finite border.`,
      ],
    },
    {
      ask: [
        t`Show that an American option is never worth less than the European one, nor less than its payoff now.`,
      ],
      work: [t`Both “wait to the end” and “stop now” are among the rules.`],
    },
    {
      ask: [
        t`You roll a die up to three times and may stop at any roll, taking its value. What is the game worth?`,
      ],
      work: [
        t`Last roll $3.5$. With two left: keep $4,5,6$: $\tfrac{15}6+\tfrac12(3.5)=4.25$. With three left: keep $5,6$: $\tfrac{11}6+\tfrac46(4.25)=4.67$. This is an American option on a die.`,
      ],
    },
    {
      ask: [
        t`Someone uses an American put at $S=60$ although the border is at $55$. What did they lose?`,
      ],
      work: [
        t`$V(60)-(K-60)>0$: the seller keeps that. If the seller hedges, a mistake by the buyer is a sure gain.`,
      ],
    },
  ],
};

const game: Section = {
  id: 'pricing-game',
  title: 'Black–Scholes as a game',
  plain:
    'Here is another way to the same formula. You hedge. Against you plays Nature, who may pick any odds she likes to hurt you. The only position where neither side can do better is the Black–Scholes price.',
  sources: [{ id: 'bilokon', at: 'sections 3 to 6' }],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`In a zero-sum game one side wins what the other loses. An equilibrium is a pair of strategies from which neither side wants to move alone. Often the players must mix: in “matching pennies” each must be unpredictable, and picks heads half of the time. Not because of a coin, but because any other mix could be used against them.`,
      ],
    },
    {
      kind: 'derive',
      id: 'saddle',
      title: 'One step, as a game',
      steps: [
        {
          say: t`The share goes from $S$ to $uS$ or $dS$, cash grows by $R$. You choose $\Delta$ shares and sell the option for $V$. Nature chooses the chance $p$ of a rise. Your mean gain:`,
          tex: t`\begin{aligned}G=\;&\Delta S\,[pu+(1-p)d-R]\\&+RV-[pV_u+(1-p)V_d]\end{aligned}`,
        },
        {
          say: t`Nature wants you to gain nothing from any $\Delta$. If the first bracket is not zero, you can take a huge position and win. So she must pick`,
          tex: t`pu+(1-p)d=R\;\Rightarrow\;p=q=\frac{R-d}{u-d}`,
          ask: {
            prompt: 'What have we just found?',
            options: [
              { tex: t`\text{The risk-neutral chance}` },
              { tex: t`\text{The real chance}`, no: 'Nobody observed any frequency.' },
              { tex: t`\text{Your best }\Delta`, no: t`This is Nature’s choice, not yours.` },
            ],
          },
        },
        {
          say: t`Now you. If your gain depends on $p$, Nature uses it. Make $G$ flat in $p$.`,
          tex: t`\Delta S(u-d)=V_u-V_d\;\Rightarrow\;\Delta=\frac{V_u-V_d}{S(u-d)}`,
        },
        {
          say: t`With both choices the game is worth $RV-[qV_u+(1-q)V_d]$. It is fair at`,
          tex: t`V=\frac{qV_u+(1-q)V_d}R`,
          why: 'Each side plays so that the other is indifferent. Your indifference condition gives the hedge, hers gives the fair odds. They are two halves of one saddle point.',
        },
      ],
    },
    { kind: 'widget', id: 'saddle' },
    {
      kind: 'text',
      lines: [
        t`In continuous time Nature chooses the drift $\mu_t$ from a range, at each moment, knowing your position. Your hedging error $E$ moves by $(\Delta-V_S)(\mu-r)S\,dt+(\Delta-V_S)\sigma S\,dW$, plus terms that vanish if $V$ solves the Black–Scholes equation. If $\Delta=V_S$, her choice has no effect at all. Any other $\Delta$ gives her a lever. The equation for such a game (Hamilton–Jacobi–Isaacs) then has the Black–Scholes price as its solution.`,
      ],
    },
    {
      kind: 'derive',
      id: 'uncertain-vol',
      title: 'Let Nature choose the volatility too',
      steps: [
        {
          say: t`You are short an option and hedge with $V_S$. Over $dt$ you gain or lose`,
          tex: t`-\big(V_t+\tfrac12\sigma^2S^2V_{SS}+rSV_S-rV\big)dt`,
        },
        {
          say: t`Nature picks $\sigma$ between $\sigma_{\min}$ and $\sigma_{\max}$, the worst for you.`,
          tex: t`\sigma=\begin{cases}\sigma_{\max}&V_{SS}>0\\\sigma_{\min}&V_{SS}<0\end{cases}`,
          ask: {
            prompt: 'You are short the option. When does high volatility hurt?',
            options: [
              { tex: t`\text{When }V_{SS}>0` },
              { tex: t`\text{When }V_{SS}<0`, no: 'Then you gain from movement.' },
              { tex: t`\text{Always}`, no: 'It depends on the bend of the value.' },
            ],
          },
        },
        {
          say: 'The price at which you can never lose solves a nonlinear equation.',
          tex: t`V_t+\max_\sigma\tfrac12\sigma^2S^2V_{SS}+rSV_S-rV=0`,
          why: 'This is the uncertain-volatility model of Avellaneda, Levy and Parás (1995). Nonlinear means that the price of two options together is not the sum of their prices: risks that offset each other are cheaper together.',
        },
      ],
    },
    { kind: 'widget', id: 'worst' },
    {
      kind: 'example',
      title: 'Example: on the desk, a safe price for a butterfly',
      ask: [
        t`The $90$, $100$, $110$ butterfly on a share at $100$, three months, $r=5\%$. At $20\%$ volatility it is worth $3.63$. You only trust that volatility stays between $15\%$ and $25\%$. At which prices are you safe?`,
      ],
      work: [
        t`Sell at $5.2$ or more, buy at $2.4$ or less. Compare: Black–Scholes at $15\%$ gives about $4.6$ and at $25\%$ about $3.0$. The game gives a wider range, because the worst volatility changes along the path: low near $100$ to keep the share there, high outside to bring it back.`,
      ],
    },
    {
      kind: 'care',
      title: 'What the game adds, and what it does not',
      lines: [
        'It gives the same price in a complete market, so it proves nothing new there. Its use lies in markets that are not complete: “which price is safe against the worst case?” still has an answer when “which price is fair?” does not. Topics 11.5 and 15.12 go on from here.',
      ],
    },
  ],
  problems: [
    {
      ask: [t`$S=100$, $u=1.1$, $d=0.95$, $R=1.02$. Which odds does Nature play?`],
      work: [t`$q=\tfrac{0.07}{0.15}=46.7\%$.`],
    },
    {
      ask: [
        t`You sell a call with strike $100$ in this tree at the fair price, but do not hedge. What is Nature’s best answer, and your mean loss?`,
      ],
      work: [
        t`$V=\tfrac{0.467\times10}{1.02}=4.58$. She sets $p=1$. You owe $10$ and hold $4.67$: you lose $5.33$.`,
      ],
    },
    {
      ask: [
        t`Matching pennies pays $3$ instead of $1$ if both show heads. How often should each side show heads?`,
      ],
      work: [
        t`The one who wins on a match: make the other indifferent. With chance $x$ of heads: $-3x+(1-x)=x-(1-x)$, so $x=\tfrac13$. The other side finds $\tfrac13$ too. Good results on heads make you play heads less.`,
      ],
    },
    {
      ask: [
        t`A call and a put are both sold under uncertain volatility. Which $\sigma$ does Nature pick?`,
      ],
      work: [
        t`$\sigma_{\max}$ always, since both have $V_{SS}>0$. For them the worst case is just Black–Scholes at the highest volatility.`,
      ],
    },
    {
      ask: [
        t`Why is the safe selling price of (butterfly $+$ something that offsets its bend) lower than the sum of the two safe prices?`,
      ],
      work: [
        t`Nature must use one volatility path for both. She cannot hurt both at once. The maximum of a sum is at most the sum of the maxima.`,
      ],
    },
  ],
};

export const NEUTRAL: readonly Section[] = [neutral];
export const AMERICAN: readonly Section[] = [american];
export const GAME: readonly Section[] = [game];

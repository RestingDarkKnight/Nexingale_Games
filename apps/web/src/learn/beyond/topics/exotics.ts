/** 13.4 Barrier, lookback and Asian options, 13.5 the exotic family, 13.6 changing the numéraire. */
import type { Section } from '../../course/types';

const t = String.raw;

const paths: Section = {
  id: 'path-options',
  title: 'When the way matters, not only the end',
  plain:
    'A barrier option dies if the share touches a line. It is cheaper than a plain one, and it can break your heart one minute before the end. The mirror trick for Brownian motion prices it in one line, and even tells you how to hedge it without trading.',
  sources: [
    { id: 'shreve-2', at: 'ch. 7' },
    { id: 'hull', at: '26.9, 26.11, 26.13' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Three payoffs that remember',
      lines: [
        t`Down-and-out call: pays $(S_T-K)^+$ if the share never touches $H<S_0$. Down-and-in: only if it does. The two together are a plain call.`,
        t`Lookback call: $S_T-\min S$. You buy at the lowest price of the whole life.`,
        t`Asian call: $(\bar S-K)^+$ with the mean price $\bar S$ over the life.`,
      ],
    },
    {
      kind: 'derive',
      id: 'mirror',
      title: 'The barrier call with one mirror',
      steps: [
        {
          say: t`Take $K\ge H$. Inside, the price $V$ solves the Black–Scholes equation. At the barrier it must be zero.`,
          tex: t`V(H,t)=0,\qquad V(S,T)=(S-K)^+`,
        },
        {
          say: t`The plain call has the right end, but it is not zero at $H$. We need a second solution to subtract. Rates are zero first: if $C(S,t)$ solves the equation, so does`,
          tex: t`\frac SH\,C\Big(\frac{H^2}S,\,t\Big)`,
          why: t`Check it: with $y=\tfrac{H^2}S$ and $U=\tfrac SHC(y)$ you get $S^2U_{SS}=\tfrac SH\,y^2C_{yy}$. So $U_t+\tfrac12\sigma^2S^2U_{SS}=\tfrac SH\big(C_t+\tfrac12\sigma^2y^2C_{yy}\big)=0$. The point $H^2/S$ is the mirror image of $S$ on a logarithmic scale.`,
        },
        {
          say: 'What is this mirror solution worth at the barrier, and at the end?',
          tex: t`S=H:\;C(H,t)\qquad t=T,\,S>H:\;0`,
          ask: {
            prompt: 'So what is the down-and-out call?',
            options: [
              { tex: t`C(S)-\frac SH\,C\Big(\frac{H^2}S\Big)` },
              {
                tex: t`C(S)-C(H)`,
                no: t`$C(H,t)$ alone does not solve the equation in $S$ with the right end.`,
              },
              {
                tex: t`C(S)+\frac SH\,C\Big(\frac{H^2}S\Big)`,
                no: 'At the barrier that would be twice the call and not zero.',
              },
            ],
          },
          why: t`At the end and above the barrier $\tfrac{H^2}S<H\le K$, so the mirror call ends worthless.`,
        },
        {
          say: t`With interest the power changes.`,
          tex: t`V=C(S)-\Big(\frac SH\Big)^{1-\frac{2r}{\sigma^2}}C\Big(\frac{H^2}S\Big)`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: how much cheaper?',
      ask: [
        t`$S=K=100$, one year, $\sigma=20\%$, barrier $90$. Price the down-and-out call for $r=5\%$ and for $r=0$.`,
      ],
      work: [
        t`The mirror of $100$ is $\tfrac{8100}{100}=81$. For $r=5\%$ it costs $8.67$ against $10.45$. The rest, $1.79$, is the down-and-in call. For $r=0$: $6.47$ against $7.97$.`,
      ],
    },
    {
      kind: 'result',
      title: 'Hedge it and go on holiday',
      lines: [
        t`With $r=0$ the mirror term equals $\tfrac KH$ puts with strike $\tfrac{H^2}K$. So hold one call and sell $\tfrac KH$ of these puts:`,
        { tex: t`\text{down-and-out}=C(K)-\frac KH\,P\Big(\frac{H^2}K\Big)` },
        t`If the share never touches $H$, the puts end worthless and the call pays. If it touches, call and puts are worth the same at that moment: sell both for zero. No trading in between.`,
      ],
    },
    { kind: 'widget', id: 'barrier' },
    {
      kind: 'example',
      title: 'Example: check the hedge',
      ask: [t`$K=100$, $H=90$, $r=0$. Which puts, and what do they cost?`],
      work: [
        t`$1.111$ puts with strike $81$. They cost $1.348$ each, together $1.50$. $7.97-1.50=6.47$, as before.`,
      ],
    },
    {
      kind: 'care',
      title: 'Who looks, and when?',
      lines: [
        t`The formula watches at every moment. If the contract looks only every $\delta t$, the share can dip below and come back unseen, so the option is worth more. Move the barrier away by the factor $e^{-0.5826\,\sigma\sqrt{\delta t}}$ and use the same formula. For a look each week: $90$ becomes $88.56$ and the price $9.17$. A simulation with $20000$ paths gives $9.17$ too.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`The same mirror gives the law of the minimum, topic 8.1, and with it the lookback. For the numbers above the lookback call costs $17.22$, and $15.9$ if one looks only once a week. The Asian call costs $5.8$ with weekly prices, close to half of a plain one: a mean moves less, about $\tfrac{\sigma}{\sqrt3}$. It has no exact formula, as a sum of lognormals is not lognormal. Topics 10.7 and 10.8 price it by a grid and by simulation.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a barrier at the wrong side',
      ask: [
        t`You sold an up-and-out call: strike $100$, barrier $120$. It is one day before the end, and the share is at $119.90$. What is your problem?`,
      ],
      work: [
        t`If it touches $120$ you owe nothing. If it stays just below, you owe $19.90$. The value falls from almost $20$ to $0$ within a few paise, so delta is hugely negative and you would have to trade many times the size of the deal. Your own trades may push the share over the line. Desks therefore price and hedge as if the barrier were a bit further away, or replace the cliff by a steep call spread.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`What is a down-and-in call plus a down-and-out call? What about in and out with a rebate?`,
      ],
      work: [
        t`A plain call. A rebate is an extra payment when the option dies. It must be added: it is a digital that pays when a line is touched.`,
      ],
    },
    {
      ask: [t`Show that for $S=H$ the formula with interest gives zero too.`],
      work: [t`$\big(\tfrac HH\big)^{\dots}=1$ and $\tfrac{H^2}H=H$: $C(H)-C(H)=0$.`],
    },
    {
      ask: [
        t`A lookback call is never exercised at a loss. Bound its price from below by a plain option.`,
      ],
      work: [
        t`$S_T-\min S\ge(S_T-S_0)^+$, so it costs at least the plain call at the money. Here $17.22>10.45$.`,
      ],
    },
    {
      ask: [
        t`$r=0$. The share is at $100$. What is the chance under the fair odds of touching $80$ in one year, for $\sigma=20\%$?`,
      ],
      hint: 'A digital that pays at the end if the line was touched. Use the mirror for a payoff of 1.',
      work: [
        t`$P=N(-d_2)+\tfrac SHN(-d_1)$ with $d_{1,2}=\tfrac{\ln(S/H)}{\sigma}\pm\ldots$. Here $\ln1.25=0.2231$. $N\big(\tfrac{-0.2231+0.02}{0.2}\big)=N(-1.016)=0.155$, and $1.25\,N\big(\tfrac{-0.2231-0.02}{0.2}\big)=1.25\,N(-1.216)=0.140$. Together $0.295$, about twice the chance to end below.`,
      ],
    },
    {
      ask: [t`Why do companies like Asian options?`],
      work: [
        t`An airline buys fuel each week and cares about its mean cost. It is cheaper, and nobody can push the payoff by moving the price on one single day.`,
      ],
    },
  ],
};

const family: Section = {
  id: 'exotic-family',
  title: 'Take it apart before you price it',
  plain:
    'There are hundreds of exotic contracts, but few new ideas. Most of them are plain options in disguise, or a choice at a date, or a sum over several shares. Learn to see which, and half of the pricing is done.',
  sources: [
    { id: 'hull', at: '26.1 to 26.15' },
    { id: 'oosterlee', at: 'ch. 10' },
  ],
  blocks: [
    {
      kind: 'table',
      head: ['Name', 'What it does', 'How to see it'],
      rows: [
        ['Digital', 'Pays 1 above the strike', 'A tight call spread'],
        ['Bermudan', 'Use it on certain dates', 'American with fewer dates'],
        ['Forward start', 'Strike is set later', 'A plain option for the rest'],
        ['Cliquet', 'A row of forward starts', 'A sum, unless capped'],
        ['Chooser', 'Decide later: call or put', 'A call plus a put'],
        ['Compound', 'Option on an option', 'Two dates, two bells'],
        ['Shout', 'Lock in the gain once', 'American logic'],
        ['Basket', 'Call on several shares', 'Correlation'],
        ['Spread', 'Call on a difference', 'Correlation, the other way'],
      ],
    },
    {
      kind: 'derive',
      id: 'chooser',
      title: 'The chooser is not exotic at all',
      steps: [
        {
          say: t`At date $t_1$ you pick call or put, both with strike $K$ and end $T$.`,
          tex: t`V(t_1)=\max(C,P)`,
        },
        {
          say: 'Pull out the call.',
          tex: t`V(t_1)=C+\max(P-C,\,0)`,
          ask: {
            prompt: t`What is $P-C$ at $t_1$?`,
            options: [
              { tex: t`Ke^{-r(T-t_1)}-S` },
              { tex: t`K-S`, no: 'The strike is paid only at $T$, so it must be discounted.' },
              { tex: t`S-Ke^{-r(T-t_1)}`, no: 'That is $C-P$.' },
            ],
          },
        },
        {
          say: 'So the second part is a put that ends at the date of choice.',
          tex: t`V=C(K,T)+P\big(Ke^{-r(T-t_1)},\,t_1\big)`,
          why: t`No assumption about volatility was needed. The formula holds in any model, so you can read the price from quoted options.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: the price of deciding later',
      ask: [
        t`$S=K=100$, $r=5\%$, $\sigma=20\%$, $T=1$ year. You choose after six months. Compare with a call and with a straddle.`,
      ],
      work: [
        t`$13.85$. The call alone costs $10.45$, and a straddle, which never has to choose, $16.02$. The later the choice, the closer you come to the straddle.`,
      ],
    },
    {
      kind: 'derive',
      id: 'forward-start',
      title: 'Forward start and cliquet',
      steps: [
        {
          say: t`At $t_1$ you receive a call at the money that runs until $T$. A call price scales with the share.`,
          tex: t`V(t_1)=S_{t_1}\cdot c,\qquad c=C(1,1,T-t_1)`,
        },
        {
          say: t`$c$ is just a number, if volatility is known. So today you need $c$ shares.`,
          tex: t`V(0)=c\,S_0`,
          ask: {
            prompt: 'How do you hedge it until the strike is set?',
            options: [
              { tex: t`\text{Hold }c\text{ shares and wait}` },
              {
                tex: t`\text{Delta-hedge every day}`,
                no: t`The value is $cS$, a straight line. Its delta never changes.`,
              },
              { tex: t`\text{Not at all}`, no: t`It gains and loses with the share.` },
            ],
          },
        },
        {
          say: 'A plain cliquet is a row of them.',
          tex: t`V=S_0\sum_ic_i`,
          why: t`All the risk sits in $c$: it depends on the volatility and the smile that will hold at $t_1$. This is why topic 12.4 warned about local volatility.`,
        },
      ],
    },
    { kind: 'widget', id: 'basket' },
    {
      kind: 'example',
      title: 'Example: a basket and its correlation',
      ask: [
        t`Two shares, half each, both with volatility $30\%$ and correlation $0.2$. Rates are zero. What does a one-year call at the money on the basket cost, compared with one on a single share?`,
      ],
      work: [
        t`The basket has volatility about $30\%\sqrt{\tfrac{1+0.2}2}=23.2\%$. By matching two moments: $9.30$ against $11.92$. The seller of basket options is short correlation: in a crash all shares fall together, correlation goes to one, and the basket shakes like a single share.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a shout',
      ask: [
        t`You hold a one-year call with strike $100$ and may shout once. Then you get at least the gain at that moment. The share is at $120$ and you shout. What do you hold now?`,
      ],
      work: [
        t`$20$ for sure at the end, plus a plain call with strike $120$: $\max(S_T,120)-100$. So the contract is an American option on that package. On a tree you compare at each node “shout” with “wait”.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a note for savers',
      ask: [
        t`A bank sells: “Five years. Your ₹1,00,000 is safe, and you get $60\%$ of the rise of the index.” Rates are $7\%$, and a five-year call at the money costs $32\%$ of the index, dividends included. Is it fair?`,
      ],
      work: [
        t`Take it apart. A zero bond of ₹1,00,000 costs $e^{-0.35}$, ₹70,470. The option part is $0.6\cdot32\%$: ₹19,200. Together ₹89,670. The bank keeps ₹10,330 for its costs, its risk and its profit, about $2\%$ a year. That is not a crime, but now you can ask for it by number.`,
      ],
    },
    {
      kind: 'result',
      title: 'Three questions for any new contract',
      lines: [
        t`Is it a sum of things I know? Then add. Does somebody decide on the way? Then work backwards, as in topic 10.6. On what does it depend that I cannot trade today: a future smile, a correlation, a gap? That is the risk you must be paid for.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Order by price: European, Bermudan with four dates, American put.`],
      work: [t`European $\le$ Bermudan $\le$ American. More rights can never cost less.`],
    },
    {
      ask: [
        t`Rates are zero, $\sigma=20\%$ for ever. What does a cliquet cost that pays the rise of each quarter for a year, on a share at $100$, with each strike set at the start of its quarter?`,
      ],
      work: [
        t`Each forward start costs a three-month call at the money, $3.99$. Four of them: $15.95$, twice the one-year call of $7.97$. $\sqrt4=2$ is no accident.`,
      ],
    },
    {
      ask: [t`A power option pays $S_T^2$. Price it in Black–Scholes.`],
      work: [t`$\tilde\E S_T^2=S^2e^{(2r+\sigma^2)T}$. Discounted: $S^2e^{(r+\sigma^2)T}$.`],
    },
    {
      ask: [
        t`Reverse convertible: you lend ₹100 and get $12\%$ interest. If the share, now at ₹100, ends below ₹100, you get the share instead of the money. What have you sold?`,
      ],
      work: [
        t`A put at the money. The high interest is its premium. When things go badly you own a fallen share.`,
      ],
    },
    {
      ask: [t`Why is an option on an option so sensitive to volatility?`],
      work: [
        t`Volatility enters twice: it moves the value of the inner option, and the chance that the outer one is used. An error of one point counts double.`,
      ],
    },
  ],
};

const numeraire: Section = {
  id: 'numeraire',
  title: 'Measure in something other than money',
  plain:
    'A price is a comparison. You may compare with rupees in the bank, with a bond, with a share, or with a foreign currency. Each choice has its own fair odds. Pick the right one and a hard problem becomes an easy one.',
  sources: [
    { id: 'shreve-2', at: 'ch. 9' },
    { id: 'hull', at: 'ch. 28, 30.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Numéraire',
      lines: [
        t`Any traded asset with a positive price $N_t$ and no payments on the way. For each one there is a measure $P^N$ under which every traded price, counted in units of $N$, is a martingale:`,
        { tex: t`\frac{V_0}{N_0}=\E^N\Big[\frac{V_T}{N_T}\Big]` },
        t`With the bank account this is the usual risk-neutral measure.`,
      ],
    },
    {
      kind: 'derive',
      id: 'change',
      title: 'From one to the other',
      steps: [
        {
          say: t`Write the same price twice, with bank account $B$ and with $N$.`,
          tex: t`V_0=\tilde\E\Big[\frac{V_T}{B_T}\Big]=N_0\,\E^N\Big[\frac{V_T}{N_T}\Big]`,
        },
        {
          say: t`That must hold for every payoff $V_T$, so the weights are fixed.`,
          tex: t`\frac{dP^N}{d\tilde P}=\frac{N_T}{N_0B_T}`,
          why: t`It is positive, and its mean is $1$, because $N/B$ is a martingale with start $N_0$. That is all a change of measure needs, topic 7.4.`,
        },
        {
          say: t`If $N$ has volatility $\sigma_N$, Girsanov adds a drift.`,
          tex: t`dW^N=d\tilde W-\sigma_N\,dt`,
          ask: {
            prompt: t`Take the share itself as numéraire. Which drift does it have under its own measure?`,
            options: [
              { tex: t`r+\sigma^2` },
              { tex: t`r`, no: 'That is its drift under the bank-account measure.' },
              { tex: t`0`, no: t`$S/S=1$ is a martingale, but $S$ in rupees is not.` },
            ],
          },
        },
        {
          say: t`Now you can read the two terms of Black–Scholes.`,
          tex: t`C=S_0\,P^S(S_T>K)-Ke^{-rT}\,\tilde P(S_T>K)`,
          why: t`Split the payoff into “get the share” and “pay the strike”, and use the best numéraire for each. $N(d_1)$ and $N(d_2)$ are the same event under two measures.`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'margrabe',
      title: 'Swap one share for another',
      steps: [
        {
          say: t`You may give share 2 and get share 1. Two random prices. Count in units of share 2.`,
          tex: t`\frac{V_0}{S_2}=\E^{2}\Big[\Big(\frac{S_1(T)}{S_2(T)}-1\Big)^+\Big]`,
        },
        {
          say: t`The ratio $X=\tfrac{S_1}{S_2}$ is a martingale here. What is its volatility?`,
          tex: t`\sigma^2=\sigma_1^2+\sigma_2^2-2\rho\,\sigma_1\sigma_2`,
        },
        {
          say: t`So this is a plain call on $X$ with strike $1$ and interest zero.`,
          tex: t`V_0=S_1N(d_1)-S_2N(d_2),\quad d_{1,2}=\frac{\ln\frac{S_1}{S_2}}{\sigma\sqrt T}\pm\tfrac12\sigma\sqrt T`,
          ask: {
            prompt: 'Where is the interest rate?',
            options: [
              { tex: t`\text{Nowhere: no cash moves}` },
              {
                tex: t`\text{Inside }d_1`,
                no: 'Look again. Both sides are shares, and both grow at the same fair rate.',
              },
              {
                tex: t`\text{It was forgotten}`,
                no: 'You deliver one share and receive another. Money plays no role.',
              },
            ],
          },
        },
      ],
    },
    { kind: 'widget', id: 'exchange' },
    {
      kind: 'example',
      title: 'Example: the better of two',
      ask: [
        t`Two shares at $100$ with volatilities $30\%$ and $20\%$, correlation $0.5$, one year. What is the right to have the better one worth?`,
      ],
      work: [
        t`$\sigma^2=0.09+0.04-0.06=0.07$, so $26.5\%$. The exchange costs $10.52$, so “the better of two” costs $110.52$. With correlation $0.95$ it is only $5.04$ on top. If they were twins it would be nothing.`,
      ],
    },
    {
      kind: 'result',
      title: 'Two numéraires you will use daily',
      lines: [
        t`The bond that pays $1$ at $T$ gives the $T$-forward measure. Then $V_0=P(0,T)\,\E^T[V_T]$: the discount factor comes out of the mean, even if rates are random. Forward prices for $T$ are martingales.`,
        t`An annuity, a row of bonds, gives the swap measure. Swap rates are martingales. Topic 13.9 lives on these two.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: two countries, two truths',
      ask: [
        t`Rates are $6\%$ in rupees and $4\%$ in dollars. $X$ is the price of a dollar in rupees. Which drift has $X$ for an Indian, and $\tfrac1X$ for an American?`,
      ],
      work: [
        t`For the Indian $X$ grows at $6-4=2\%$. For the American $\tfrac1X$ grows at $-2\%$. But by Itô the Indian sees $\tfrac1X$ grow at $-2\%+\sigma^2$. No contradiction: they use different numéraires, and $\sigma^2$ is the change of measure. It is Siegel’s paradox from topic 4.1.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a quanto',
      ask: [
        t`A client wants the American index at $5000$ paid in rupees, one rupee per point. The index has volatility $18\%$, the dollar in rupees $6\%$, and their correlation is $-0.4$. Which forward price for one year, with dollar rates at $4\%$?`,
      ],
      work: [
        t`In dollars the index grows at $4\%$. Going to the rupee measure adds $-\rho\sigma_S\sigma_X=+0.4(0.18)(0.06)=0.43\%$. The forward is $5000e^{0.0443}=5226$, and not $5204$. Why more? Hedge it: when the index falls the dollar tends to rise, so your dollar losses and rebalancing work against you. The seller must charge for that.`,
      ],
    },
    {
      kind: 'care',
      title: 'What may not be a numéraire',
      lines: [
        t`It must be a traded asset without payments on the way. An interest rate is not one, nor is volatility, nor a dividend-paying share by itself: put the dividends back in first. And it must stay positive, so a swap or a future will not do.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Price a claim that pays the share itself if $S_T>K$, with the share as numéraire.`],
      work: [t`$S_0P^S(S_T>K)=S_0N(d_1)$. One line.`],
    },
    {
      ask: [
        t`Two funds with volatility $16\%$ each and correlation $0.9$. A manager earns $20\%$ of the amount by which fund A beats B in a year. Both are at ₹100 crore. What is that worth?`,
      ],
      work: [
        t`$\sigma=16\%\sqrt{0.2}=7.16\%$. The exchange is worth about $0.4\cdot100\cdot0.0716=2.85$ crore. A fifth is ₹57 lakh, and the manager can raise it by taking risks that B does not take.`,
      ],
    },
    {
      ask: [
        t`Show that the forward price $\tfrac{S_t}{P(t,T)}$ is a martingale under the $T$-forward measure.`,
      ],
      work: [t`It is a traded price in units of the numéraire $P(t,T)$. That is the definition.`],
    },
    {
      ask: [t`For which correlation is the exchange option cheapest?`],
      work: [
        t`$\rho=1$: $\sigma=|\sigma_1-\sigma_2|$. It is zero only if both volatilities agree as well.`,
      ],
    },
    {
      ask: [t`What is a call on a share with random interest rates worth?`],
      work: [
        t`$P(0,T)\,[F\,N(d_1)-K\,N(d_2)]$ with the forward $F$ and the volatility of the forward price, not of the share. This is Black’s formula. It covers random rates at no extra cost.`,
      ],
    },
  ],
};

export const PATH_OPTIONS = [paths];
export const FAMILY = [family];
export const NUMERAIRE = [numeraire];

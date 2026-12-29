/** 9.4 Forwards and futures, 9.5 rate agreements and swaps, 9.6 currency contracts. */
import type { Section } from '../../course/types';

const t = String.raw;

const forwards: Section = {
  id: 'forwards-and-futures',
  title: 'A price for later, agreed today',
  plain:
    'Agree today on a price for a share that you will buy in six months. What should that price be? Not your forecast. It is what it costs to buy the share now and carry it until then.',
  sources: [
    { id: 'hull', at: 'ch. 2 and 5' },
    { id: 'natenberg', at: 'ch. 2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Forward and futures contract',
      lines: [
        t`In a forward, one side must buy and the other must sell at a fixed price $K$ on date $T$. It costs nothing to enter if $K$ is the forward price $F$. The buyer receives $S_T-K$.`,
        'A futures contract is the same deal on an exchange: standard size, a clearing house between the two sides, and gains and losses paid every day.',
      ],
    },
    {
      kind: 'derive',
      id: 'carry',
      title: 'The price, from doing nothing clever',
      steps: [
        {
          say: t`Borrow $S_0$ at the continuous rate $r$ and buy the share. At $T$ you own the share and owe`,
          tex: t`S_0e^{rT}`,
        },
        {
          say: t`Suppose the forward price is higher than that. Sell the forward as well, deliver the share, and pay back the loan.`,
          tex: t`F-S_0e^{rT}>0\quad\text{for sure}`,
          ask: {
            prompt: t`And if $F<S_0e^{rT}$?`,
            options: [
              { tex: t`\text{Sell the share short, lend, buy forward}` },
              { tex: t`\text{Nothing can be done}`, no: 'Turn each part of the trade around.' },
              {
                tex: t`\text{Buy the share and the forward}`,
                no: 'That is a bet on the price, not a sure gain.',
              },
            ],
          },
        },
        {
          say: 'Both directions together leave one price.',
          tex: t`F=S_0e^{rT}`,
        },
        {
          say: t`If you receive cash with present value $I$ on the way, or a steady yield $q$, carrying is cheaper.`,
          tex: t`F=(S_0-I)e^{rT},\qquad F=S_0e^{(r-q)T}`,
        },
        {
          say: t`After you entered at $K$, the market moves to a new $F$. What is your old contract worth? Close it with a new one: you get $F-K$ at $T$.`,
          tex: t`V=(F-K)\,e^{-rT}`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a share with a dividend',
      ask: [
        t`A share costs ₹1,000 and pays ₹15 in three months. The rate is $7\%$. Find the six-month forward price.`,
      ],
      work: [
        t`$I=15e^{-0.0175}=14.74$. $F=(1000-14.74)\,e^{0.035}=1020.35$. Without the dividend: $1035.62$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, an index future out of line',
      ask: [
        t`The index stands at $24{,}000$, the rate is $6.5\%$ and shares pay $1.2\%$ a year. The three-month future trades at $24{,}400$. What do you do?`,
      ],
      work: [
        t`Fair: $24{,}000\,e^{0.053\times0.25}=24{,}320$. The future is $80$ points too dear. Sell it, buy the basket of shares with borrowed money, and hold both to expiry. You keep $80$ points less trading costs, taxes and the cost of margin. When those costs are $80$ points, the price is in line after all: in practice $F$ lives in a band.`,
      ],
    },
    { kind: 'widget', id: 'margin' },
    {
      kind: 'text',
      lines: [
        t`Margin works like this. You deposit an initial margin. Each evening the day’s change is added to or taken from the account. If it falls below the maintenance level, you must top it up at once, or your position is closed. So you can be right in the end and still go bankrupt on the way.`,
        t`Are futures and forward prices equal? If interest rates are known in advance, yes: hold $e^{-r(T-t)}$ futures at each time $t$, invest each day’s gain, and you copy a forward. If rates move together with the asset, a small gap opens.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: crude oil below zero',
      ask: ['In April 2020 a crude oil future settled at −37 dollars. How can that be?'],
      work: [
        t`Oil must be stored. With storage cost $u$ and the benefit $y$ of having the oil at hand (the convenience yield), $F=S\,e^{(r+u-y)T}$. When all tanks are full, the holder of a contract for delivery must pay somebody to take it. The no-arbitrage argument from above needs a cheap way to store, and there was none.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Gold costs ₹75,000 for ten grams, the rate is $7\%$, storage is free. Find the one-year forward price.`,
      ],
      work: [t`$75{,}000\,e^{0.07}=80{,}438$.`],
    },
    {
      ask: [
        t`You bought forward at $K=100$. Now, with three months left, the share is at $108$ and $r=8\%$. What is the contract worth?`,
      ],
      work: [t`$S-Ke^{-rT}=108-100e^{-0.02}=9.98$.`],
    },
    {
      ask: [t`A future on a share is below the share price, no dividends. What does this suggest?`],
      work: [
        t`That short selling is hard or costly, or that a dividend is coming. Otherwise it would be free money.`,
      ],
    },
    {
      ask: [
        t`You buy one future at $24{,}000$ on $65$ units with a margin of $12\%$. What fall wipes out your margin?`,
      ],
      work: [
        t`$12\%$, about $2{,}880$ points. The size of the contract does not matter. Your borrowed exposure is $8.3$ times your money.`,
      ],
    },
    {
      ask: [t`Is the forward price a good forecast of $S_T$?`],
      work: [
        t`Only if holding the asset earns no reward for risk. For a share with drift $\mu>r$, $\E S_T=S_0e^{\mu T}>F$.`,
      ],
    },
  ],
};

const swaps: Section = {
  id: 'swaps',
  title: 'Fixed for floating',
  plain:
    'One side pays a fixed rate, the other pays whatever the rate turns out to be. No loan changes hands. It is the largest derivatives market in the world, and pricing it takes one line.',
  sources: [
    { id: 'hull', at: '4.9 and ch. 7' },
    { id: 'oosterlee', at: '12.1' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Forward rate agreement and swap',
      lines: [
        t`A forward rate agreement (FRA) fixes the rate $K$ for one future period. The payer of the fixed rate gets $(R-K)$ on the notional at the end of the period, where $R$ is the rate that turns up.`,
        'An interest rate swap is a row of such periods, all with the same fixed rate.',
      ],
    },
    {
      kind: 'derive',
      id: 'fra',
      title: 'The value of one period',
      steps: [
        {
          say: t`You receive $R$ and pay $K$ for the year from $T$ to $T+1$. Receiving $R$: put aside $d(T)$ today, get $1$ at $T$, lend it at $R$. That gives $1+R$ at $T+1$.`,
          tex: t`\text{value of }R=d(T)-d(T+1)`,
        },
        {
          say: 'Use the forward rate f from the last topic.',
          tex: t`d(T)-d(T+1)=f\,d(T+1)`,
          ask: {
            prompt: t`Which relation is used?`,
            options: [
              { tex: t`\tfrac{d(T)}{d(T+1)}=1+f` },
              { tex: t`d(T+1)=1+f`, no: 'A discount factor is below one.' },
              {
                tex: t`R=f`,
                no: 'The rate will differ from the forward. Only the value is the same.',
              },
            ],
          },
        },
        {
          say: 'So price it as if the forward rate were certain to come true.',
          tex: t`V=(f-K)\,d(T+1)`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'par-swap',
      title: 'The swap rate',
      steps: [
        {
          say: t`Add up the floating side over $n$ years. The terms cancel in pairs.`,
          tex: t`\sum_{i=1}^n\big(d_{i-1}-d_i\big)=1-d_n`,
        },
        {
          say: t`The fixed side is worth $K$ times the annuity.`,
          tex: t`K\,(d_1+\dots+d_n)`,
        },
        {
          say: t`The fair rate makes both equal.`,
          tex: t`K=\frac{1-d_n}{d_1+\dots+d_n}`,
          ask: {
            prompt: 'You have seen this number before. It is…',
            options: [
              { tex: t`\text{the par coupon}` },
              {
                tex: t`\text{the zero rate }z(n)`,
                no: 'Close, but not equal unless the curve is flat.',
              },
              { tex: t`\text{the last forward rate}`, no: 'It is an average of all the forwards.' },
            ],
          },
        },
        {
          say: t`Put in $d_{i-1}-d_i=f_id_i$: the swap rate is an average of the forwards.`,
          tex: t`K=\sum_iw_if_i,\qquad w_i=\frac{d_i}{\sum_jd_j}`,
        },
      ],
    },
    { kind: 'widget', id: 'swap' },
    {
      kind: 'example',
      title: 'Example: an old swap',
      ask: [
        t`You receive $8\%$ fixed on ₹100 crore for three more years. The curve is the one of topic 9.3: $d=0.9434,\ 0.8814,\ 0.8152$. What is it worth?`,
      ],
      work: [
        t`The fair rate is $\tfrac{1-0.8152}{2.6400}=7\%$. You receive one point too much for three years: $0.01\times2.64\times100=2.64$, so ₹2.64 crore. In words: (your rate $-$ today’s rate) $\times$ annuity.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: why anyone does it',
      ask: [
        'A lender gives home loans at a fixed rate for ten years and takes deposits at rates that change every quarter. What is its risk, and what is the cure?',
      ],
      work: [
        'If rates rise, it pays more for deposits and earns no more on its loans. It enters a swap, pays fixed and receives floating. The floating leg pays the deposits, the loans pay the fixed leg, and what is left is a margin that does not depend on rates.',
      ],
    },
    {
      kind: 'text',
      lines: [
        t`In an overnight indexed swap the floating leg is the daily overnight rate, compounded over the period. The value is still $1-d_n$, because rolling $1$ overnight always gives a claim worth $1$. Overnight rates carry almost no credit risk, so these swaps now define the risk-free curve. Lending for three months to a bank costs more than rolling overnight. This gap, the basis, was a few hundredths of a point before 2007, and more than three points in dollars in October 2008. It ended the idea that one curve fits all.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, risk of a swap book',
      ask: [
        t`What does the receiver of $7\%$ over three years lose if all rates rise by $0.01\%$, on ₹100 crore?`,
      ],
      work: [
        t`The swap is a bond minus $100$. The bond has $D^*\approx2.62$. So about $100\times2.62\times0.0001=0.0262$, which is ₹2.6 lakh.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$d_1=0.95$, $d_2=0.90$. Find the two-year swap rate.`],
      work: [t`$\tfrac{0.10}{1.85}=5.41\%$.`],
    },
    {
      ask: [
        t`The forward for year three is $8.12\%$ and $d_3=0.8152$. What is a contract worth that pays you $R-7.5\%$ on ₹100 for that year?`,
      ],
      work: [t`$0.62\times0.8152=0.505$, so about 51 paise.`],
    },
    {
      ask: [
        t`The curve rises. You pay fixed on a new swap. What are your first payments, and is that a loss?`,
      ],
      work: [
        t`You pay more than you receive at first, and expect the reverse later if the forwards come true. The value today is zero. You have lent money to the other side, in effect, and carry its credit risk.`,
      ],
    },
    {
      ask: [t`Write a swap where you receive fixed as a position in two bonds.`],
      work: [t`Long a bond with coupon $K$, short a floating-rate note: $P_K-100$.`],
    },
    {
      ask: [
        t`Company A borrows at $7\%$ fixed or floating $+0.5\%$, company B at $9\%$ fixed or floating $+1.5\%$. How much can they save together by a swap?`,
      ],
      work: [
        t`The gap is $2\%$ in fixed and $1\%$ in floating. The difference, $1\%$, is what they can share. Be careful: the floating spread can change when it is renewed, so part of the “saving” is pay for risk.`,
      ],
    },
  ],
};

const currency: Section = {
  id: 'currency',
  title: 'Two currencies, two interest rates',
  plain:
    'Rupee deposits pay more than dollar deposits. If that were free money, everyone would take it. The forward exchange rate takes it away again, exactly.',
  sources: [{ id: 'hull', at: '5.10, 7.8 to 7.10, 17.2, 17.5' }],
  blocks: [
    {
      kind: 'derive',
      id: 'covered',
      title: 'Covered interest parity',
      steps: [
        {
          say: t`$X_0$ is rupees per dollar, $r$ the rupee rate and $r_f$ the dollar rate. Way one: keep $X_0$ rupees at home.`,
          tex: t`X_0e^{rT}\text{ rupees}`,
        },
        {
          say: t`Way two: buy one dollar, deposit it, and sell the result forward at $F$.`,
          tex: t`e^{r_fT}\,F\text{ rupees}`,
          ask: {
            prompt: 'How many dollars do you sell forward?',
            options: [
              { tex: t`e^{r_fT}` },
              { tex: t`1`, no: 'The dollar has earned interest.' },
              { tex: t`e^{rT}`, no: 'That is the rupee rate.' },
            ],
          },
        },
        {
          say: 'Both are free of risk and cost the same today, so they end the same.',
          tex: t`F=X_0\,e^{(r-r_f)T}`,
          why: 'A foreign currency is an asset with a known yield, the foreign interest rate. It is the forward with q in place of the dividend yield.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: dollars in a year',
      ask: [
        t`A dollar costs ₹84. Rates are $6.5\%$ in rupees and $4.5\%$ in dollars, continuous. What is the one-year forward?`,
      ],
      work: [
        t`$84\,e^{0.02}=85.70$. The rupee is weaker in the forward by $2\%$. That is not a forecast. It is the difference in interest.`,
      ],
    },
    {
      kind: 'care',
      title: 'The carry trade',
      lines: [
        'Borrow where rates are low, lend where they are high, and leave the currency risk open. On average it has earned money for decades, since high-rate currencies fell by less than the forward says. And every few years it loses several years of gains in a week, when everybody closes the same trade. A row of small gains is not proof of an edge.',
      ],
    },
    { kind: 'widget', id: 'fx' },
    {
      kind: 'example',
      title: 'Example: a cross-currency swap',
      ask: [
        'An Indian firm can borrow well in rupees, but has income in dollars. A foreign firm is the other way round. What do they swap?',
      ],
      work: [
        t`At the start they exchange the principals at today’s rate, say ₹84 crore for 1 crore dollars. During the life each pays interest in the currency it received. At the end they swap the same principals back. The value for the side that receives rupees is the rupee bond less $X$ times the dollar bond. The final exchange is large, so most of the currency risk and credit risk sits there.`,
      ],
    },
    {
      kind: 'derive',
      id: 'garman',
      title: 'Options on a currency',
      steps: [
        {
          say: t`Under the rupee’s fair odds $X$ must grow at $r-r_f$, so that a dollar deposit earns $r$ in rupees.`,
          tex: t`dX=(r-r_f)X\,dt+\sigma X\,dW`,
        },
        {
          say: t`So put $X_0e^{-r_fT}$ in the place of the share price in Black–Scholes.`,
          tex: t`C=X_0e^{-r_fT}N(d_1)-Ke^{-rT}N(d_2)`,
          ask: {
            prompt: t`What is $d_1$ in terms of the forward $F$?`,
            options: [
              { tex: t`\frac{\ln(F/K)+\sigma^2T/2}{\sigma\sqrt T}` },
              {
                tex: t`\frac{\ln(X_0/K)+\sigma^2T/2}{\sigma\sqrt T}`,
                no: 'The two interest rates must enter. They sit in F.',
              },
              { tex: t`\frac{\ln(F/K)-\sigma^2T/2}{\sigma\sqrt T}`, no: t`That is $d_2$.` },
            ],
          },
        },
        {
          say: 'With the forward, both rates vanish from the inside.',
          tex: t`C=e^{-rT}\big[F\,N(d_1)-K\,N(d_2)\big]`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a call is also a put',
      ask: [
        t`An importer must pay 10 lakh dollars in six months and fears a weak rupee. They buy the right to buy dollars at ₹85. Volatility is $5\%$, rates as above. What does it cost?`,
      ],
      work: [
        t`$F=84\,e^{0.01}=84.84$, and the formula gives ₹1.09 per dollar, about ₹10.9 lakh. For the bank the same contract is the right of the importer to sell rupees for dollars at $\tfrac1{85}$: a call on the dollar is a put on the rupee.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Redo the one-year forward with rates paid once a year: $6.5\%$ and $4.5\%$.`],
      work: [t`$84\times\tfrac{1.065}{1.045}=85.61$.`],
    },
    {
      ask: [t`A bank quotes the one-year forward at $87$. Rates as in the text. What do you do?`],
      work: [
        t`Borrow rupees, buy dollars, deposit them and sell them forward at $87$. Gain per dollar deposited today: $e^{0.045}\times(87-85.70)=1.36$ rupees after a year.`,
      ],
    },
    {
      ask: [
        t`An exporter will receive 1 million dollars in three months. Name three ways to remove the risk, and what each gives up.`,
      ],
      work: [
        t`Sell the dollars forward: no gain if the dollar rises. Borrow dollars now and change them: the same, but it uses credit. Buy a put on the dollar: keeps the gain, costs a premium.`,
      ],
    },
    {
      ask: [t`Write put-call parity for currency options.`],
      work: [t`$C-P=X_0e^{-r_fT}-Ke^{-rT}=e^{-rT}(F-K)$.`],
    },
    {
      ask: [
        t`An at-the-money-forward option has $K=F$. Show that $C\approx0.4\,Fe^{-rT}\sigma\sqrt T$ and use it for one year at $5\%$ volatility.`,
      ],
      work: [
        t`$N(x)-N(-x)\approx\tfrac{2x}{\sqrt{2\pi}}$ with $x=\tfrac{\sigma\sqrt T}2$. So $0.4\times85.70\times0.937\times0.05=1.61$.`,
      ],
    },
  ],
};

export const FORWARDS: readonly Section[] = [forwards];
export const SWAPS: readonly Section[] = [swaps];
export const CURRENCY: readonly Section[] = [currency];

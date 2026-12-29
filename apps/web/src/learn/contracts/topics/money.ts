/** 9.1 Time value of money, 9.2 bonds and 9.3 the yield curve. */
import type { Section } from '../../course/types';

const t = String.raw;

const value: Section = {
  id: 'time-value',
  title: 'A rupee today, a rupee later',
  plain:
    'Money you have now can earn interest, so it is worth more than the same money later. Every price in finance starts from that one idea: move each payment to today, then add.',
  sources: [{ id: 'hull', at: '4.1 to 4.4' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Compounding and present value',
      lines: [
        t`At a yearly rate $R$, paid $m$ times a year, $1$ grows in $T$ years to`,
        { tex: t`\Big(1+\frac Rm\Big)^{mT}` },
        t`The present value of an amount $A$ at time $T$ is $A$ divided by this number. It is what you must put aside today to have $A$ then.`,
      ],
    },
    {
      kind: 'derive',
      id: 'continuous',
      title: 'Interest every instant',
      steps: [
        {
          say: t`Pay interest more and more often. Take logs of the growth over $T$ years.`,
          tex: t`mT\,\ln\!\Big(1+\frac Rm\Big)`,
        },
        {
          say: t`For small $x$, $\ln(1+x)\approx x$.`,
          tex: t`mT\cdot\frac Rm=RT`,
          ask: {
            prompt: t`What does the log go to as $m\to\infty$?`,
            options: [
              { tex: t`RT` },
              { tex: t`\infty`, no: 'More payments, but each one smaller.' },
              { tex: t`T\ln(1+R)`, no: t`That is $m=1$.` },
            ],
          },
        },
        {
          say: t`So growth goes to an exponential. We write $r$ for this continuous rate.`,
          tex: t`\Big(1+\frac Rm\Big)^{mT}\to e^{rT}`,
        },
        {
          say: 'To translate, set the growth over one year equal.',
          tex: t`e^r=\Big(1+\frac Rm\Big)^m\;\Rightarrow\;r=m\ln\!\Big(1+\frac Rm\Big)`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: one rate, three names',
      ask: [
        t`A card charges $3\%$ a month. A deposit pays $8\%$ once a year. State each as a yearly and as a continuous rate.`,
      ],
      work: [
        t`Card: $1.03^{12}=1.426$, so $42.6\%$ a year, not $36\%$. Continuous: $12\ln1.03=35.5\%$. Deposit: $8\%$ a year, $\ln1.08=7.70\%$ continuous. A rate means nothing until you know how often it is paid.`,
      ],
    },
    {
      kind: 'derive',
      id: 'annuity',
      title: 'A row of equal payments',
      steps: [
        {
          say: t`One rupee at the end of each of $n$ periods, at the rate $i$ per period. Put $v=\tfrac1{1+i}$.`,
          tex: t`A=v+v^2+\dots+v^n`,
        },
        {
          say: t`Multiply by $1+i$ and subtract the first line.`,
          tex: t`(1+i)A-A=1-v^n`,
          ask: {
            prompt: 'Which terms survive?',
            options: [
              { tex: t`1-v^n` },
              { tex: t`1-v^{n+1}`, no: t`$(1+i)A=1+v+\dots+v^{n-1}$.` },
              { tex: t`v-v^n`, no: t`The first term of $(1+i)A$ is $1$.` },
            ],
          },
        },
        {
          say: 'Divide.',
          tex: t`A=\frac{1-(1+i)^{-n}}i`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a home loan',
      ask: [
        t`You borrow ₹50 lakh for $20$ years at $8.5\%$, paid monthly. What is the EMI, and how much interest is in the first one?`,
      ],
      work: [
        t`$i=\tfrac{0.085}{12}$ and $n=240$. EMI $=\tfrac{50{,}00{,}000\,i}{1-(1+i)^{-240}}$, which is ₹43,391. The first month’s interest is ₹35,417, so only ₹7,974 pays back the loan. In total you pay ₹1.04 crore.`,
      ],
    },
    { kind: 'widget', id: 'loan' },
    {
      kind: 'example',
      title: 'Example: on the desk, the rate that misleads',
      ask: [
        t`A project costs ₹100 now, pays ₹230 after one year and costs ₹132 after two. For which rates is it worth it?`,
      ],
      work: [
        t`The net present value $-100+\tfrac{230}{1+r}-\tfrac{132}{(1+r)^2}$ is zero at $r=10\%$ and at $r=20\%$, and positive only between them. This project has two “internal rates of return”. When the signs of the payments change more than once, use present value at the market rate, not the internal rate.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`You can earn $8\%$ a year. Which is worth more: ₹100 today or ₹215 in ten years?`],
      work: [t`$1.08^{10}=2.159$, so ₹100 grows to ₹215.90. Today, by a hair.`],
    },
    {
      ask: [
        t`How long does money take to double at rate $r$, continuous? Where does the “rule of $72$” come from?`,
      ],
      work: [
        t`$\tfrac{\ln2}r=\tfrac{69.3}{r\text{ in }\%}$. With yearly payment at about $8\%$ the exact number is near $72$, which also divides well.`,
      ],
    },
    {
      ask: [
        t`You save ₹5,000 at the end of each month for $20$ years at $1\%$ a month. What do you have?`,
      ],
      work: [t`$5000\cdot\tfrac{1.01^{240}-1}{0.01}$, which is ₹49.5 lakh. You paid in ₹12 lakh.`],
    },
    {
      ask: [
        t`What is a payment of ₹1 a year for ever worth at $5\%$? And if it grows by $2\%$ each year?`,
      ],
      work: [
        t`$\tfrac1{0.05}=20$, and $\tfrac1{0.05-0.02}=33.3$. A small change in growth moves a share price a lot.`,
      ],
    },
    {
      ask: [t`Prices rise by $6\%$ and your deposit pays $7\%$. What do you gain in real terms?`],
      work: [t`$\tfrac{1.07}{1.06}-1=0.94\%$, before tax.`],
    },
  ],
};

const bond: Section = {
  id: 'bond-prices',
  title: 'What a bond is worth',
  plain:
    'A bond is a list of payments with dates. Add up what each is worth today and you have its price. When rates rise, the price falls, always.',
  sources: [
    { id: 'hull', at: '4.6' },
    { id: 'ruppert', at: 'ch. 3' },
    { id: 'oosterlee', at: '12.1' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Price and yield',
      lines: [
        t`A bond with face value $100$ pays a coupon $c$ each year for $n$ years, and $100$ at the end. Its yield $y$ is the one rate that explains its price:`,
        { tex: t`P=\sum_{i=1}^n\frac c{(1+y)^i}+\frac{100}{(1+y)^n}` },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Indian government bonds pay half the coupon twice a year, and their yield is quoted to match. We use yearly coupons here, to keep the formulas short. If the coupon equals the yield, the price is $100$ (“at par”). A higher yield gives a lower price. You buy between coupon dates at the quoted “clean” price plus the part of the next coupon that has already built up.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: three years by hand',
      ask: [t`A three-year bond pays $6$ a year. Yields are $8\%$. Find the price.`],
      work: [
        t`$\tfrac6{1.08}+\tfrac6{1.08^2}+\tfrac{106}{1.08^3}=5.56+5.14+84.15=94.85$. You get less coupon than the market pays, so you pay less than $100$.`,
      ],
    },
    { kind: 'widget', id: 'bond' },
    {
      kind: 'derive',
      id: 'frn',
      title: 'A bond that is always worth 100',
      steps: [
        {
          say: t`A floating-rate note pays, at the end of each period, the one-period rate $R$ that held at its start, and $100$ at the end. Stand one period before the end.`,
          tex: t`\frac{100(1+R)}{1+R}=100`,
        },
        {
          say: 'So one period earlier it is worth 100, whatever the rate is then. Go one step further back.',
          tex: t`\frac{100R'+100}{1+R'}=100`,
          ask: {
            prompt: t`You stand two periods before the end, and the rate for the next period is $R'$. What will you hold at the end of that period?`,
            options: [
              { tex: t`100R'\text{ and a note worth }100` },
              {
                tex: t`100R'\text{ only}`,
                no: 'The note itself still lives, and it is worth 100 then.',
              },
              { tex: t`100\text{ only}`, no: 'You also receive the interest.' },
            ],
          },
        },
        {
          say: 'By induction it is worth 100 on every payment date. Between two dates only the next payment is fixed:',
          tex: t`P=\frac{100(1+R)}{1+\text{rate to the next date}}`,
          why: 'This holds for an issuer whose credit stays the same. If the credit gets worse, the note falls below 100.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, an inverse floater',
      ask: [
        t`A note pays $14\%-R$ each year, where $R$ is the floating rate. How do you price and hedge it?`,
      ],
      work: [
        t`Two such holdings fit together: (pays $14-R$) $+$ (pays $R$) $=$ pays $14$ on a face value of $200$, that is two bonds with coupon $7$. So`,
        { tex: t`\text{inverse floater}=2P_{7\%}-100` },
        t`Its sensitivity to rates is about twice that of a plain bond. If the ten-year $7\%$ bond falls from $100$ to $93.29$, the inverse floater falls to $86.58$. Orange County lost over $1.5$ billion dollars in 1994 on borrowed positions of this kind.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`What does a ten-year bond without coupons cost at a yield of $7\%$?`],
      work: [t`$100/1.07^{10}=50.83$.`],
    },
    {
      ask: [t`A one-year bill costs $93.90$ and pays $100$. Find its yield.`],
      work: [t`$\tfrac{100}{93.90}-1=6.50\%$.`],
    },
    {
      ask: [
        t`Two bonds mature in ten years, with coupons $5$ and $9$. Can one yield price both correctly?`,
      ],
      work: [
        t`Only if the curve is flat. They spread their payments over time differently, so in general each has its own yield. That is why the next topic builds one curve for all.`,
      ],
    },
    {
      ask: [
        t`You buy a $7\%$ bond at par and sell it a year later when yields are $8\%$ and nine years are left. What was your return?`,
      ],
      work: [
        t`Price then: $\tfrac7{0.08}(1-1.08^{-9})+100\cdot1.08^{-9}=93.75$. With the coupon: $+0.75\%$.`,
      ],
    },
    {
      ask: [
        t`A bond has a chance of $2\%$ a year to default and pays $40$ if it does. The safe one-year rate is $6\%$. What is a one-year promise of $100$ worth if you care only for the mean?`,
      ],
      work: [
        t`$\tfrac{0.98\times100+0.02\times40}{1.06}=93.21$, a yield of $7.29\%$: a spread of about $1.3$ points, close to (chance) $\times$ (loss).`,
      ],
    },
  ],
};

const duration: Section = {
  id: 'duration',
  title: 'How much a bond moves',
  plain:
    'One number tells you what a bond loses if rates rise a little. A second one corrects it if they rise a lot. Bond desks run on these two.',
  sources: [
    { id: 'hull', at: '4.10, 4.11' },
    { id: 'ruppert', at: '3.8' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'duration-proof',
      title: 'Duration is the slope, and also a time',
      steps: [
        {
          say: t`Let the payments be $x_i$ at times $t_i$. With a continuous yield $y$`,
          tex: t`P=\sum x_ie^{-yt_i}`,
        },
        {
          say: 'Take the derivative and divide by the price.',
          tex: t`-\frac1P\frac{dP}{dy}=\sum t_i\,\frac{x_ie^{-yt_i}}P=D`,
          ask: {
            prompt: 'What do the fractions do?',
            options: [
              { tex: t`\text{They are weights that add up to }1` },
              { tex: t`\text{They are all equal}`, no: 'The last payment weighs most.' },
              { tex: t`\text{They add up to }P`, no: t`They have been divided by $P$.` },
            ],
          },
        },
        {
          say: t`So $D$ is the average time at which you get your money, weighted by value. This is Macaulay’s duration.`,
          tex: t`\frac{\Delta P}P\approx-D\,\Delta y`,
        },
        {
          say: 'With a yield paid once a year, one factor more appears. The result is called modified duration.',
          tex: t`\frac{\Delta P}P\approx-\frac D{1+y}\,\Delta y=-D^*\Delta y`,
        },
      ],
    },
    {
      kind: 'definition',
      term: 'Convexity and DV01',
      lines: [
        t`Convexity $C=\tfrac1P\tfrac{d^2P}{dy^2}$ measures the bend. With Taylor`,
        { tex: t`\frac{\Delta P}P\approx-D^*\Delta y+\tfrac12C(\Delta y)^2` },
        t`DV01, the value of a basis point, is the rupee loss if yields rise by $0.01\%$: $P\,D^*\times0.0001$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a ten-year bond',
      ask: [
        t`A ten-year bond with coupon $7$ costs $100$. $D=7.52$, $D^*=7.02$, $C=64.9$. Yields rise from $7\%$ to $9\%$. Estimate the price. The true one is $87.16$.`,
      ],
      work: [
        t`Duration alone: $100(1-7.02\times0.02)=85.95$. With convexity: $+\tfrac12(64.9)(0.0004)(100)=+1.30$, so $87.25$. The bend always helps the holder: you lose less than the straight line says, and gain more.`,
      ],
    },
    { kind: 'widget', id: 'duration' },
    {
      kind: 'example',
      title: 'Example: on the desk, hedging a book',
      ask: [
        t`You hold ₹10 crore of this bond. Futures on a bond with DV01 of ₹650 per contract are liquid. How many do you sell?`,
      ],
      work: [
        t`DV01 of the book: ₹10 crore $\times7.02\times0.0001$ is ₹70,236. So sell $\tfrac{70236}{650}\approx108$ contracts. The hedge works if all yields move together. If the ten-year yield rises and the five-year one does not, you still lose: that needs hedges at several points of the curve.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: paying a debt with the right duration',
      ask: [
        t`You owe ₹1 crore in seven years. Why do people buy bonds with duration seven, and not maturity seven?`,
      ],
      work: [
        t`If rates rise, the bond falls, but the coupons are reinvested at higher rates. At a horizon equal to the duration the two effects cancel, to first order. This is called immunisation. As time passes the duration drifts, so you must adjust.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Find the duration of a zero-coupon bond with maturity $T$, and its convexity with a continuous yield.`,
      ],
      work: [t`$T$ and $T^2$.`],
    },
    {
      ask: [
        t`Which has the longer duration at the same yield: a ten-year bond with coupon $3$ or one with coupon $9$?`,
      ],
      work: [t`Coupon $3$: more of its value sits at the end.`],
    },
    {
      ask: [
        t`Two portfolios have the same value and duration: one five-year zero, or half in a one-year and half in a nine-year zero. Compare convexity. Which is better?`,
      ],
      work: [
        t`$25$ against $\tfrac{1+81}2=41$. The second gains more in any parallel move. It is not free: the curve is usually shaped so that it earns a little less if nothing happens.`,
      ],
    },
    {
      ask: [t`What is the duration of a floating-rate note just after a payment?`],
      work: [t`The time to the next payment, since the note is then worth $100$ for sure.`],
    },
    {
      ask: [
        t`A bank has assets of ₹100 with duration $5$, and debts of ₹90 with duration $1$. Yields rise by $1\%$. What happens to its own capital of ₹10?`,
      ],
      work: [
        t`$-5+0.9=-4.1$: it loses $41\%$ of its capital. In 2023 Silicon Valley Bank failed of this mismatch.`,
      ],
    },
  ],
};

const curve: Section = {
  id: 'yield-curve',
  title: 'One curve for all payments',
  plain:
    'Money for one year and money for ten years have different rates. Read the right rate for each date from the bonds in the market, and you can price any payment.',
  sources: [
    { id: 'hull', at: '4.5 to 4.8' },
    { id: 'oosterlee', at: '12.1' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Discount factor, zero rate, forward rate',
      lines: [
        t`$d(T)$ is today’s price of $1$ paid at $T$. The zero rate $z(T)$ solves $d(T)=(1+z)^{-T}$. The forward rate for the year from $T$ to $T+1$ is the rate you can lock in today:`,
        { tex: t`f=\frac{d(T)}{d(T+1)}-1` },
      ],
    },
    {
      kind: 'derive',
      id: 'forward-rate',
      title: 'Locking in a rate for next year',
      steps: [
        {
          say: t`One-year money costs $z_1$, two-year money $z_2$. Lend for two years and borrow for one.`,
          tex: t`\text{today: }0,\quad\text{year 1: }-(1+z_1),\quad\text{year 2: }(1+z_2)^2`,
        },
        {
          say: 'So today you have fixed a loan from year 1 to year 2. Its rate:',
          tex: t`1+f=\frac{(1+z_2)^2}{1+z_1}`,
          ask: {
            prompt: t`With $z_1=6\%$ and $z_2=7\%$, about how large is $f$?`,
            options: [
              { tex: t`8\%` },
              { tex: t`7\%`, no: t`The two years must average to about $7\%$.` },
              { tex: t`6.5\%`, no: 'The second year must be above the average, not below.' },
            ],
          },
        },
        {
          say: t`With continuous rates it is simply the slope of $z(T)\,T$.`,
          tex: t`f(T)=\frac{d}{dT}\big(T\,z(T)\big)=z(T)+T\,z'(T)`,
          why: 'So the forward curve lies above a rising zero curve, and below a falling one, as the marginal cost lies against the average cost.',
        },
      ],
    },
    {
      kind: 'derive',
      id: 'bootstrap',
      title: 'Bootstrapping: one bond at a time',
      steps: [
        {
          say: t`Bonds at par with $1,2,3$ years pay $6\%$, $6.5\%$ and $7\%$. The first gives $d_1$ at once.`,
          tex: t`1=1.06\,d_1\;\Rightarrow\;d_1=0.9434`,
        },
        {
          say: t`In the second bond only $d_2$ is new.`,
          tex: t`1=0.065\,d_1+1.065\,d_2\;\Rightarrow\;d_2=0.8814`,
          ask: {
            prompt: t`Solve for $d_2$.`,
            options: [
              { tex: t`\frac{1-0.065\,d_1}{1.065}` },
              {
                tex: t`\frac1{1.065^2}`,
                no: t`This uses $6.5\%$ for the first coupon as well. Its right rate is $6\%$.`,
              },
              { tex: t`\frac{1}{1.065}-d_1`, no: 'The coupon of the first year is 0.065, not 1.' },
            ],
          },
        },
        {
          say: 'In general, with c for the par coupon:',
          tex: t`d_n=\frac{1-c_n\,(d_1+\dots+d_{n-1})}{1+c_n}`,
        },
        {
          say: t`This gives $d_3=0.8152$, zero rates $6.00$, $6.52$, $7.05\%$, and forwards`,
          tex: t`6.00\%,\quad7.04\%,\quad8.12\%`,
          why: 'Par rates rise by one point, forward rates by two. A small bump in the input becomes a large one in the forwards.',
        },
      ],
    },
    { kind: 'widget', id: 'curve' },
    {
      kind: 'text',
      lines: [
        t`Between the dates you must interpolate. Straight lines on the zero rates give forwards that jump. Straight lines on $\ln d$ give forwards that are constant on each piece, always positive if $d$ falls, and easy to hedge. A cubic spline (piecewise cubic, with matching slopes and curvatures) looks smooth, but a change in the ten-year quote can move the two-year forward. Desks often choose the simple one, for that reason.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a bond that is too cheap',
      ask: [
        t`On the curve above, a three-year bond with coupon $9$ trades at $104.50$. Is it cheap?`,
      ],
      work: [
        t`Fair: $9(0.9434+0.8814+0.8152)+100(0.8152)=23.76+81.52=105.28$. Yes, by $0.78$. Buy it and sell the three par bonds in the amounts that match its payments. Before you do: is it hard to trade, taxed differently, or about to be called?`,
      ],
    },
    {
      kind: 'care',
      title: 'Is the forward rate a forecast?',
      lines: [
        t`It is a price you can lock in, not what the market expects. Lenders want a reward for tying up money, so forwards lie above the average of later rates more often than not. A curve that slopes down has come before many recessions. That is a pattern in the data, not a law.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Zero rates are $5\%$ for one year and $6\%$ for two. Find the forward, and what you do if a bank offers to lend to you next year at $6.5\%$, fixed today.`,
      ],
      work: [
        t`$\tfrac{1.06^2}{1.05}-1=7.01\%$. Take the loan, lend for two years and borrow for one: about $0.5\%$ for free.`,
      ],
    },
    {
      ask: [t`All zero rates are $7\%$. What are the forwards?`],
      work: [t`$7\%$ everywhere.`],
    },
    {
      ask: [t`$d(1)=0.94$ and $d(2)=0.95$. What is wrong?`],
      work: [
        t`The forward is negative, $-1.05\%$. If you can hold cash for nothing, there is free money: borrow for two years, lend for one, keep the cash.`,
      ],
    },
    {
      ask: [t`Find the par coupon for two years from $d_1=0.95$, $d_2=0.89$.`],
      work: [t`$\tfrac{1-0.89}{0.95+0.89}=5.98\%$.`],
    },
    {
      ask: [t`With $\ln d$ linear between $d(1)=0.94$ and $d(2)=0.88$, find $d(1.5)$.`],
      work: [t`$\sqrt{0.94\times0.88}=0.9095$.`],
    },
  ],
};

export const VALUE: readonly Section[] = [value];
export const BONDS: readonly Section[] = [bond, duration];
export const CURVE: readonly Section[] = [curve];

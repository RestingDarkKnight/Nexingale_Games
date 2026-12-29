/** Financial Markets and Derivatives, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'contracts/time-value': {
    intro:
      'Money received today can earn interest, so it is worth more than the same amount later. This lesson covers compounding, present value and annuities, and works out the monthly payment on a home loan.',
    heads: {
      'Compounding and present value': 'Compounding and present value',
      'Interest every instant': 'Continuous compounding',
      'Example: one rate, three names': 'Example: converting between rate conventions',
      'A row of equal payments': 'Present value of an annuity',
      'Example: on the desk, the rate that misleads':
        'Example: a project with two internal rates of return',
    },
    summary: [
      t`At a yearly rate $R$ paid $m$ times a year, $1$ grows to $(1+R/m)^{mT}$. In the continuous limit it grows to $e^{rT}$.`,
      'The present value of a payment is the payment divided by that growth factor.',
      t`An annuity of $1$ for $n$ periods at rate $i$ is worth $\dfrac{1-(1+i)^{-n}}i$.`,
      'When cash flows change sign more than once, use present value instead of the internal rate of return.',
    ],
    checks: [
      q(
        t`A deposit pays $12\%$ a year, compounded monthly. What is the effective yearly rate?`,
        ['12.68%', '12%', '13.2%', '12.75%'],
        t`$1.01^{12}-1=12.68\%$.`,
      ),
      q(
        t`What is the present value of ₹121 due in two years at $10\%$ a year, compounded yearly?`,
        ['₹100', '₹101', '₹110', '₹99'],
        t`$121/1.1^2=100$.`,
      ),
      q(
        'In the first years of a home loan with equal payments, most of each payment is',
        ['interest', 'principal', 'an equal split of both'],
        'Interest is charged on the outstanding balance, which is largest at the start.',
      ),
    ],
  },
  'contracts/bond-prices': {
    intro:
      'A bond is a list of dated payments, and its price is the sum of their present values. This lesson defines yield to maturity, shows why price and yield move in opposite directions, and prices floating-rate notes.',
    heads: {
      'Price and yield': 'Bond price and yield to maturity',
      'Example: three years by hand': 'Example: pricing a three-year bond',
      'A bond that is always worth 100': 'Pricing a floating-rate note',
      'Example: on the desk, an inverse floater': 'Example: an inverse floater',
    },
    swaps: [
      [
        'That is why the next topic builds',
        'That is why the lesson “Bootstrapping the Yield Curve” builds',
      ],
    ],
    summary: [
      t`$P=\sum\dfrac c{(1+y)^i}+\dfrac{100}{(1+y)^n}$. The yield is the single rate that gives the market price.`,
      'When the yield rises, the price falls.',
      t`A bond trades at $100$ exactly when its coupon rate equals its yield.`,
      'A floating-rate note is worth its face value on every payment date.',
    ],
    checks: [
      q(
        t`A bond has a coupon of $7\%$ and a yield of $6\%$. Its price is`,
        ['above 100', 'below 100', 'exactly 100'],
        'It pays more than the market asks, so buyers pay a premium.',
      ),
      q(
        t`What is the price of a one-year bond with a yearly coupon of $5$ and a yield of $5\%$?`,
        ['100', '105', '95.24', '99.75'],
        t`$105/1.05=100$.`,
      ),
      q(
        'Rates rise by one point. Which loses less: a ten-year fixed-rate bond or a ten-year floating-rate note?',
        ['The floating-rate note', 'The fixed-rate bond', 'They lose the same'],
        'The note’s coupons adjust at the next payment date, so only the next payment is affected.',
      ),
    ],
  },
  'contracts/duration': {
    intro:
      'Duration measures how much a bond price moves when rates move a little, and convexity corrects the estimate for larger moves. This lesson derives both and uses them to hedge a bond position.',
    heads: {
      'Duration is the slope, and also a time': 'Macaulay and modified duration',
      'Example: a ten-year bond': 'Example: estimating a price change',
      'Example: on the desk, hedging a book': 'Example: hedging with bond futures',
      'Example: paying a debt with the right duration': 'Example: immunising a liability',
    },
    summary: [
      t`$\dfrac{\Delta P}P\approx-D^*\Delta y+\tfrac12C(\Delta y)^2$.`,
      'Duration is also the average time of the payments, weighted by present value.',
      t`DV01 is the change in value for one basis point: $P\,D^*\times0.0001$.`,
      'Convexity is positive for a plain bond, so duration alone overstates losses and understates gains.',
    ],
    checks: [
      q(
        t`A bond has modified duration $5$. Yields rise by $0.2\%$. By about how much does the price change?`,
        ['−1%', '+1%', '−5%', '−0.2%'],
        t`$-5\times0.2\%=-1\%$.`,
      ),
      q(
        t`What is the Macaulay duration of a zero-coupon bond that matures in $8$ years?`,
        ['8 years', '4 years', 'Less than 8 years', 'It depends on the yield'],
        'There is only one payment, so its average time is its date.',
      ),
      q(
        'A position has DV01 of ₹60,000, and one futures contract has DV01 of ₹500. How many contracts hedge it?',
        ['Sell 120', 'Buy 120', 'Sell 12', 'Sell 300'],
        t`$60{,}000/500=120$, sold because the futures must gain when rates rise.`,
      ),
    ],
  },
  'contracts/yield-curve': {
    intro:
      'Different maturities have different interest rates. This lesson defines discount factors, zero rates and forward rates, and extracts them from bond prices one maturity at a time.',
    heads: {
      'Discount factor, zero rate, forward rate': 'Discount factors, zero rates and forward rates',
      'Locking in a rate for next year': 'Deriving the forward rate',
      'Bootstrapping: one bond at a time': 'The bootstrapping method',
      'Example: on the desk, a bond that is too cheap': 'Example: finding a mispriced bond',
      'Is the forward rate a forecast?': 'Forward rates are not forecasts',
    },
    summary: [
      t`$d(T)$ is today’s price of $1$ paid at $T$. All other rates follow from it.`,
      t`The forward rate for the year after $T$ is $d(T)/d(T+1)-1$.`,
      'Bootstrapping solves for one new discount factor at a time, starting with the shortest bond.',
      'If the zero curve rises, forward rates lie above it.',
    ],
    checks: [
      q(
        t`$d(1)=0.95$ and $d(2)=0.89$. What is the forward rate for the second year?`,
        ['6.74%', '5.26%', '6.00%', '5.83%'],
        t`$0.95/0.89-1=6.74\%$.`,
      ),
      q(
        t`One-year money costs $5\%$ and two-year money $6\%$ a year. About what is the forward rate for the second year?`,
        ['7%', '5.5%', '6%', '11%'],
        t`$1.06^2/1.05-1=7.01\%$.`,
      ),
      q(
        'Does the forward rate equal the market’s expected future rate?',
        [
          'Not in general, since it also holds a term premium',
          'Yes, always',
          'Only when the curve slopes down',
        ],
        'It is a rate you can lock in today by lending long and borrowing short.',
      ),
    ],
  },
  'contracts/forwards-and-futures': {
    intro:
      'A forward fixes today the price of a later purchase. This lesson derives the forward price from the cost of buying now and carrying the asset, compares forwards with futures, and explains margin.',
    heads: {
      'Forward and futures contract': 'Forward and futures contracts',
      'The price, from doing nothing clever': 'Pricing by cash-and-carry',
      'Example: on the desk, an index future out of line': 'Example: index arbitrage',
      'Example: crude oil below zero': 'Example: storage costs and negative oil prices',
    },
    summary: [
      t`Without income, $F=S_0e^{rT}$. With income of present value $I$, $F=(S_0-I)e^{rT}$.`,
      t`With a dividend yield $q$, $F=S_0e^{(r-q)T}$.`,
      'The forward price is a cost of carry, not a forecast.',
      'A futures contract settles gains and losses every day through a margin account.',
    ],
    checks: [
      q(
        t`A share costs ₹500, pays no dividend, and the rate is $8\%$ continuous. What is the one-year forward price?`,
        ['₹541.6', '₹500', '₹540', '₹461.6'],
        t`$500e^{0.08}=541.6$. The value ₹540 uses yearly compounding.`,
      ),
      q(
        'Everyone expects the share to double. What happens to the fair forward price, for the same share price today?',
        ['Nothing', 'It doubles', 'It rises a little'],
        'It is fixed by buying the share now with borrowed money. Expectations act through today’s share price.',
      ),
      q(
        t`You bought a forward at $K=100$. With one year left the forward price is $110$ and $r=5\%$. What is your contract worth?`,
        ['9.51', '10', '10.51', '0'],
        t`$(F-K)e^{-rT}=10e^{-0.05}=9.51$.`,
      ),
    ],
  },
  'contracts/swaps': {
    intro:
      'An interest rate swap exchanges fixed payments for floating ones. This lesson values a single forward rate agreement, derives the swap rate as an average of forward rates, and measures the interest rate risk of a swap.',
    heads: {
      'Forward rate agreement and swap': 'Forward rate agreements and swaps',
      'The value of one period': 'Valuing a forward rate agreement',
      'Example: an old swap': 'Example: valuing an existing swap',
      'Example: why anyone does it': 'Example: hedging fixed-rate loans',
      'Example: on the desk, risk of a swap book': 'Example: the DV01 of a swap',
    },
    swaps: [['from the last topic', 'from the lesson “Bootstrapping the Yield Curve”']],
    summary: [
      'A floating payment can be valued as if the forward rate were certain.',
      t`The floating leg over $n$ years is worth $1-d_n$.`,
      t`The swap rate is $K=\dfrac{1-d_n}{\sum d_i}$, a weighted average of the forward rates.`,
      'An existing swap is worth (its rate minus today’s rate) times the annuity.',
    ],
    checks: [
      q(
        t`$d_1=0.95$ and $d_2=0.90$. What is the two-year swap rate?`,
        ['5.41%', '5%', '10%', '5.56%'],
        t`$(1-0.90)/(0.95+0.90)=5.41\%$.`,
      ),
      q(
        'You pay fixed in a swap and rates rise. What happens to its value?',
        ['It rises', 'It falls', 'It stays at zero'],
        'You pay the old, lower fixed rate and receive higher floating rates.',
      ),
      q(
        'A bank has long fixed-rate loans and short-term deposits. Which swap reduces its risk?',
        ['Pay fixed, receive floating', 'Receive fixed, pay floating', 'None, the risks cancel'],
        'The floating receipts then follow the cost of the deposits.',
      ),
    ],
  },
  'contracts/currency': {
    intro:
      'The forward exchange rate is fixed by the interest rates of the two currencies. This lesson derives covered interest parity, discusses the carry trade, and prices options on a currency.',
    heads: {
      'Example: dollars in a year': 'Example: a one-year dollar forward',
      'Options on a currency': 'The Garman–Kohlhagen formula',
      'Example: on the desk, a call is also a put': 'Example: an importer’s dollar call',
    },
    summary: [
      t`Covered interest parity: $F=X_0e^{(r-r_f)T}$, with $X_0$ in domestic units per foreign unit.`,
      'The currency with the higher interest rate is weaker in the forward.',
      'The carry trade leaves this risk open. It earns small gains and suffers sudden losses.',
      t`A currency behaves like a share that pays a dividend yield $r_f$.`,
    ],
    checks: [
      q(
        t`The dollar costs ₹80, rupee rates are $7\%$ and dollar rates $3\%$, both continuous. What is the one-year forward?`,
        ['₹83.27', '₹80', '₹76.86', '₹85.80'],
        t`$80e^{0.04}=83.27$.`,
      ),
      q(
        'Which rate plays the role of the dividend yield for an option on the dollar, priced in rupees?',
        ['The dollar rate', 'The rupee rate', 'The difference of the two'],
        'Holding dollars earns the dollar rate, as holding a share earns dividends.',
      ),
      q(
        'A call to buy dollars for rupees is also',
        ['a put on the rupee', 'a call on the rupee', 'a forward on the dollar'],
        'The same contract gives the right to sell rupees for dollars.',
      ),
    ],
  },
  'contracts/options-from-zero': {
    intro:
      'An option gives a right without an obligation. This lesson defines calls and puts, separates payoff from profit, looks at both the buyer’s and the seller’s side, and lists what makes an option more expensive.',
    heads: {
      'Call and put': 'Calls and puts',
      'Example: profit is not payoff': 'Example: payoff and profit',
      'Example: leverage cuts both ways': 'Example: leverage in options',
      'Example: on the desk, the seller’s side': 'Example: the risk of selling puts',
      'What moves the price': 'Factors that affect option prices',
    },
    summary: [
      t`At expiry a call pays $(S_T-K)^+$ and a put pays $(K-S_T)^+$.`,
      'The buyer’s loss is limited to the premium. The seller’s loss can be many times the premium.',
      'The price is intrinsic value plus time value.',
      'Higher volatility raises the value of both calls and puts.',
    ],
    checks: [
      q(
        t`You buy a call with strike $50$ for $3$. The share ends at $52$. What is your profit?`,
        ['−1', '2', '−3', '5'],
        t`The payoff is $2$ and you paid $3$.`,
      ),
      q(
        t`The share is at $100$. A put with strike $110$ costs $12$. How much of the price is time value?`,
        ['2', '10', '12', '0'],
        t`The intrinsic value is $110-100=10$, and the rest is time value.`,
      ),
      q(
        'Volatility rises and nothing else changes. What happens to option prices?',
        [
          'Calls and puts both become more expensive',
          'Calls rise and puts fall',
          'Calls fall and puts rise',
        ],
        'The holder gains from large moves on one side and loses no more than the premium on the other.',
      ),
    ],
  },
  'contracts/option-limits': {
    intro:
      'Some option prices are impossible in any model, because they would allow a riskless profit. This lesson proves put–call parity, derives the bounds on option prices, and explains when early exercise makes sense.',
    heads: {
      'Put–call parity, with dividends': 'Put–call parity with dividends',
      'Rules for one option, and for a row of strikes': 'No-arbitrage bounds',
      'Example: a quote that breaks a rule': 'Example: a parity arbitrage',
      'Never exercise an American call early (without dividends)':
        'Early exercise of an American call',
      'Example: but a put, yes': 'Example: early exercise of an American put',
      'Example: on the desk, reading the dividend from options': 'Example: implied dividends',
    },
    summary: [
      t`Put–call parity for European options: $C-P=S_0-I-Ke^{-rT}$.`,
      'Call prices fall with the strike and are convex in it.',
      'Without dividends an American call should not be exercised early, so it costs the same as a European one.',
      'An American put can be worth exercising early, because the strike earns interest once received.',
    ],
    checks: [
      q(
        t`$S=100$, $K=100$, $e^{-rT}=0.95$, no dividends. The put costs $4$. What must the call cost?`,
        ['9', '4', '−1', '14'],
        t`$C=P+S-Ke^{-rT}=4+100-95=9$.`,
      ),
      q(
        t`Calls with strikes $90$, $100$, $110$ cost $14$, $9$ and $3$. Is there an arbitrage?`,
        ['Yes, the prices are not convex', 'No', 'Only if rates are zero'],
        t`$14-2(9)+3=-1$. A butterfly would cost less than nothing, yet it never pays less than zero.`,
      ),
      q(
        'When may it be right to exercise an American call early?',
        ['Just before a dividend', 'When the share has risen a lot', 'Never'],
        'The dividend goes to the shareholder and not to the option holder. Without one, selling the call is always at least as good.',
      ),
    ],
  },
  'contracts/strategies': {
    intro:
      'Calls and puts can be combined to express a view on direction, volatility or a price range. This lesson covers the standard strategies, and proves that every payoff at expiry is a combination of cash, shares and calls.',
    heads: {
      'Example: with the share': 'Example: covered call and protective put',
      'Example: spreads': 'Example: a bull spread',
      'Example: on the desk, betting on movement': 'Example: a straddle',
      'Every payoff is a sum of calls': 'Replicating any payoff with calls',
      'Example: a lottery ticket on one price': 'Example: a butterfly',
      'Costs, and early exercise': 'Trading costs and early exercise',
    },
    swaps: [
      [
        'Topic 12.5 prices variance',
        'The lesson “Variance Swaps and Volatility Trading” prices variance',
      ],
    ],
    summary: [
      'A covered call has the same payoff shape as a short put.',
      'A bull spread limits both the gain and the loss.',
      'A straddle profits from a large move in either direction. A butterfly profits from a small one.',
      t`A smooth payoff $g$ uses $g''(K)\,dK$ calls at each strike $K$.`,
    ],
    checks: [
      q(
        t`You buy a $100$ call for $6$ and sell a $110$ call for $2$. What are the maximum profit and the maximum loss?`,
        ['6 and 4', '10 and 4', '4 and 6', 'Unlimited and 4'],
        t`The cost is $4$, and the payoff lies between $0$ and $10$.`,
      ),
      q(
        t`A straddle at $100$ costs $9$. For which end prices do you make a profit at expiry?`,
        ['Below 91 or above 109', 'Between 91 and 109', 'Above 109 only'],
        t`The payoff $|S_T-100|$ must be more than $9$.`,
      ),
      q(
        'Which position has the same payoff as a covered call, apart from cash?',
        ['A short put with the same strike', 'A long put', 'A short call', 'A long call'],
        t`$S-C$ and $Ke^{-rT}-P$ are equal by put–call parity.`,
      ),
    ],
  },
};

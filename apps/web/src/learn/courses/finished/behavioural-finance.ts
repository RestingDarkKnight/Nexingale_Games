/** Market Efficiency and Behavioural Finance, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'crowds-course/value': {
    intro:
      'This lesson asks what determines a price. It starts with Adam Smith’s natural price and the gains from trade, shows how delayed supply creates price cycles, and values a share by discounting its future dividends.',
    heads: {
      'Example: even the better one should trade': 'Example: comparative advantage',
      'Does the price reach its centre?': 'Price adjustment with delayed supply',
      'Example: the onion year': 'Example: a cobweb cycle in onion prices',
      'What is a share worth?': 'The Gordon growth model',
      'Example: on the desk, how sure is a value?': 'Example: sensitivity to the growth rate',
      'Value is not a fact that you can look up': 'Value depends on assumptions',
    },
    summary: [
      'The market price moves towards the natural price as producers enter and leave.',
      'When supply reacts with a delay, prices can oscillate around the natural price.',
      t`Gordon growth: $V=\dfrac d{r-g}$ for a dividend $d$ next year that grows at $g<r$.`,
      t`The value is very sensitive to $r-g$, so it is a statement about assumptions.`,
    ],
    checks: [
      q(
        t`A share pays ₹6 next year, growing at $4\%$, and you require $10\%$. What is it worth?`,
        ['₹100', '₹60', '₹150', '₹43'],
        t`$6/(0.10-0.04)=100$.`,
      ),
      q(
        t`The growth assumption rises from $4\%$ to $6\%$. What is the new value?`,
        ['₹150', '₹102', '₹120', '₹106'],
        t`$6/(0.10-0.06)=150$.`,
      ),
      q(
        t`In the cobweb model the gap is multiplied by $1-bk$ each year. When does the price converge?`,
        [t`When $0<bk<2$`, t`When $bk>2$`, 'Always'],
        t`The factor must lie between $-1$ and $1$.`,
      ),
    ],
  },
  'crowds-course/efficient': {
    intro:
      'In an efficient market, no one can use available information to earn more than a fair reward for risk. This lesson defines the three forms of efficiency, measures how small a profitable pattern can be, and presents the evidence for and against.',
    heads: {
      'Efficient, in three strengths': 'Three forms of market efficiency',
      'What is a tiny pattern worth?': 'Sharpe ratio of a weak predictor',
      'Example: then the bill comes': 'Example: trading costs',
      'How long until you are sure?': 'Data needed to detect a pattern',
      'Example: who pays for the bending down?': 'Example: the Grossman–Stiglitz argument',
      'When the crowd reads the crowd': 'A model of persistent mispricing',
      'Two ways to fool yourself': 'Two common errors',
    },
    swaps: [['See topic 5.4.', 'See the lesson “Multiple Testing and Data Snooping”.']],
    summary: [
      'Weak form: past prices. Semi-strong form: all public information. Strong form: all information.',
      t`A daily autocorrelation $\phi$ gives a Sharpe ratio of about $16\phi$ before costs.`,
      t`Detecting $\phi$ takes about $(2/\phi)^2$ days.`,
      'If research costs money, prices cannot be perfectly efficient, or no one would do it.',
    ],
    checks: [
      q(
        'A pattern in past prices earns excess profits after costs. Which forms of efficiency does this contradict?',
        ['All three', 'Only the weak form', 'Only the strong form'],
        'Past prices are part of public information and of all information.',
      ),
      q(
        t`Daily returns have autocorrelation $0.03$. What Sharpe ratio does the pattern offer before costs?`,
        ['About 0.5', 'About 3', 'About 0.03', 'About 1.6'],
        t`$16\times0.03=0.48$.`,
      ),
      q(
        t`About how many days are needed to detect an autocorrelation of $0.04$ at two standard errors?`,
        ['2500', '50', '625', '250'],
        t`$(2/0.04)^2=50^2$.`,
      ),
    ],
  },
  'crowds-course/herding': {
    intro:
      'People often copy others instead of using their own information. This lesson computes the probability that an information cascade is wrong, and links groups of imitating traders to excess volatility.',
    heads: {
      'A cascade': 'Information cascade',
      'How soon do people stop thinking?': 'Probability of a wrong cascade',
      'Example: a hundred people, two opinions': 'Example: a queue and a secret vote',
      'What do groups do to the price?': 'Volatility from clusters of traders',
      'Example: how much of the volatility is news?': 'Example: excess volatility',
      'Example: on the desk, August 2007': 'Example: the quant crisis of August 2007',
      'Not every crowd is a herd': 'Herding and common information',
    },
    summary: [
      'In a cascade it is rational to ignore your own signal and follow the others.',
      t`With signals of accuracy $q$, a cascade is wrong with probability $\dfrac{(1-q)^2}{q^2+(1-q)^2}$.`,
      'Independent votes use everyone’s information. A sequence uses only the first few signals.',
      t`Imitation multiplies the variance of price moves by $\dfrac1{1-c}$ in the cluster model.`,
    ],
    checks: [
      q(
        t`Private signals are right with probability $0.8$. How often is the cascade wrong?`,
        ['About 6%', '20%', '4%', '32%'],
        t`$0.04/(0.64+0.04)=5.9\%$.`,
      ),
      q(
        t`Each trader has on average $c=0.75$ links. By what factor does imitation raise the variance?`,
        ['4', '1.75', '2', '0.25'],
        t`$1/(1-0.75)$.`,
      ),
      q(
        'Many funds sell bonds right after a rise in interest rates. Is this herding?',
        ['Not necessarily, since all may react to the same news', 'Yes, always', 'No, never'],
        'Herding means acting because others act, not because of common information.',
      ),
    ],
  },
  'crowds-course/crashes': {
    intro:
      'Large crashes often have no matching news. This lesson uses the sandpile model, a leverage spiral and a bubble model to show how small shocks can grow, and asks how far crashes can be predicted.',
    heads: {
      'The sandpile': 'The sandpile model',
      'Example: read the slides': 'Example: the distribution of avalanches',
      'Why does a fall feed itself?': 'The leverage spiral',
      'Example: on the desk, how close to the edge?': 'Example: amplification and leverage',
      'Can a crash be announced by the rise before it?': 'A bubble model with a critical time',
      'Seen afterwards, every crash was announced': 'The problem of hindsight',
      'Example: how well can you know a tail?': 'Example: uncertainty of a tail index',
    },
    swaps: [
      [
        'This is the group formula from topic 16.3 again.',
        'This is the cluster formula from the last lesson again.',
      ],
      ['as in topic 11.4:', 'as in the lesson “Transaction Costs and Gap Risk”:'],
      [
        'Hill’s estimator from topic 4.5',
        'Hill’s estimator from the lesson “Stable Distributions”',
      ],
    ],
    summary: [
      'In a critical system, avalanches of all sizes come from the same small trigger.',
      t`Forced selling turns a shock $x$ into a total fall of $x/(1-g)$.`,
      t`As $g$ approaches one, small news can cause a very large fall.`,
      'Bubble formulas with many parameters fit almost any past rise. Test them out of sample.',
    ],
    checks: [
      q(
        t`A shock of $2\%$ meets a feedback factor $g=0.75$. What is the total fall?`,
        ['8%', '2.75%', '3.5%', '1.5%'],
        t`$2\%/(1-0.75)$.`,
      ),
      q(
        t`The feedback factor rises from $0.5$ to $0.9$. How does the amplification change?`,
        ['From 2 to 10', 'From 0.5 to 0.9', 'From 2 to 4'],
        t`It is $1/(1-g)$.`,
      ),
      q(
        'In the sandpile, what distinguishes the grain that starts a huge avalanche?',
        ['Nothing, the state of the pile matters', 'It is heavier', 'It falls faster'],
        'The same grain at another moment would do nothing.',
      ),
    ],
  },
  'crowds-course/against': {
    intro:
      'To earn more than the market you must be right where most others are wrong. This lesson shows how to weigh your own view against the market’s, why correct views can still lose money, and how to judge a contrarian idea.',
    heads: {
      'Example: a win that was a loss': 'Example: the Indian election of June 2024',
      'How much of your disagreement should you believe?': 'Combining your estimate with the price',
      'Two ways to have an edge': 'Two sources of an edge',
      'Example: right, and ruined': 'Example: a correct short sale that fails',
      'Example: how deep does the crowd think?': 'Example: Keynes’s beauty contest',
      'Questions before you stand alone': 'Checklist for a contrarian position',
    },
    swaps: [
      ['is a line, as in topic 5.5:', 'is a line, as in the lesson “Simple Linear Regression”:'],
    ],
    summary: [
      'The price already contains the consensus. Being right with the consensus earns nothing extra.',
      'Weigh your view by its accuracy and by how independent its errors are from the market’s.',
      t`If $\rho\sigma_y=\sigma_c$, your view adds nothing to the price.`,
      'A correct idea can fail if the position is closed before the price corrects.',
    ],
    checks: [
      q(
        'A company reports good results and its share falls. What is the most likely reason?',
        [
          'The market had expected even better results',
          'The market is irrational',
          'Good results lower the value',
        ],
        'Prices move on the difference between news and expectation.',
      ),
      q(
        t`In the “two-thirds of the average” game with numbers from $0$ to $100$, what is the equilibrium?`,
        ['0', '33', '22', '50'],
        'Only at zero is each choice equal to two thirds of the average. Real players choose higher numbers.',
      ),
      q(
        'Two analysts are equally accurate. One makes the same errors as the crowd, the other makes independent ones. Whose view is more useful?',
        ['The independent one', 'The one who agrees with the crowd', 'Both are equally useful'],
        'A view that repeats the crowd’s errors holds no information beyond the price.',
      ),
    ],
  },
};

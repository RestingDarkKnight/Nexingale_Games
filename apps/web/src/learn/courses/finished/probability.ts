/** Probability Theory, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'chance/experiments': {
    intro:
      'Every probability question starts with a list of what can happen. This lesson defines the sample space and the event, and shows how to choose a sample space that makes the later counting easy.',
    heads: {
      'Example: three days in the market': 'Example: three trading days',
      'Choose the space that fits the question': 'Choosing a sample space',
      'Why a total of 7 beats a total of 12': 'The sum of two dice',
    },
    summary: [
      t`The sample space $S$ lists every outcome once. Exactly one outcome occurs.`,
      t`An event is a subset of $S$. It happens when the outcome lies in it.`,
      'One experiment can have several sample spaces. Prefer the finer one, whose outcomes are equally likely.',
    ],
    checks: [
      q(
        'A coin is tossed four times. How many outcomes are in the sample space?',
        ['16', '8', '5', '4'],
        t`Each toss has two results, so there are $2^4=16$ ordered outcomes. The answer $5$ counts the possible numbers of heads, which is a coarser space.`,
      ),
      q(
        'Two dice are rolled. Which sample space has equally likely outcomes?',
        ['The 36 ordered pairs', 'The 11 possible totals', 'The 21 unordered pairs'],
        t`A total of $7$ comes from six ordered pairs and a total of $12$ from one. The unordered pair $\{1,2\}$ comes from two ordered pairs and $\{1,1\}$ from one.`,
      ),
      q(
        'Which statement describes an event?',
        ['A set of outcomes', 'A single outcome only', 'The probability of an outcome'],
        'An event may hold one outcome, many, all of them or none. A probability is a number that we attach to it later.',
      ),
    ],
  },
  'chance/sets': {
    intro:
      'Events are sets, so “or”, “and” and “not” become union, intersection and complement. This lesson gives the rules for working with them. De Morgan’s laws are the ones you will use most.',
    heads: {
      'head:De Morgan’s laws': 'Complements of unions and intersections',
      'Prove the first law': 'Proof of De Morgan’s laws',
      'Example: “at least one”': 'Example: the complement of “at least one”',
    },
    summary: [
      t`“Or” is $\cup$, “and” is $\cap$, “not” is the complement $A^c$.`,
      t`De Morgan: $(A\cup B)^c=A^c\cap B^c$ and $(A\cap B)^c=A^c\cup B^c$.`,
      'The opposite of “at least one” is “none”. It is often easier to count.',
      t`A partition cuts any event $A$ into disjoint pieces $A\cap B_i$.`,
    ],
    checks: [
      q(
        'What is the opposite of “both systems work”?',
        ['At least one fails', 'Both fail', 'Exactly one fails'],
        t`$(A\cap B)^c=A^c\cup B^c$: the first fails, or the second fails, or both do.`,
      ),
      q(
        t`$A$ and $B$ are disjoint. What is $A\cap B$?`,
        [t`$\varnothing$`, t`$S$`, t`$A\cup B$`],
        'Disjoint means that no outcome lies in both.',
      ),
      q(
        t`Roll a die. $A$ is “even” and $B$ is “at least 5”. What is $A\setminus B$?`,
        [t`$\{2,4\}$`, t`$\{6\}$`, t`$\{2,4,5,6\}$`, t`$\{5\}$`],
        t`Keep the even numbers $2,4,6$ and remove those in $B=\{5,6\}$.`,
      ),
    ],
  },
  'chance/sizes': {
    intro:
      'Cardinality is the size of a set. This lesson derives the inclusion–exclusion formula for finite sets, then separates infinite sets that can be listed from those that cannot. That difference decides whether a probability is a sum or an integral.',
    heads: {
      'Counting “A or B”': 'Inclusion–exclusion',
      'Example: a trading floor': 'Example: traders in two markets',
      'Endless sets': 'Infinite sets',
      'Countable and uncountable': 'Countable and uncountable sets',
      'Cantor’s argument': 'Cantor’s diagonal argument',
      'Why this matters for probability': 'What this means for probability',
    },
    swaps: [['in topic 1.2', 'in the lesson “Continuous Probability Models”']],
    summary: [
      t`$|A\cup B|=|A|+|B|-|A\cap B|$. For three sets, subtract the pairs and add the triple back.`,
      'A set is countable if its members can be written in a list. The integers and the fractions are countable.',
      t`The real numbers in $(0,1)$ are uncountable, by Cantor’s diagonal argument.`,
      'Countable spaces use sums. Uncountable spaces need densities.',
    ],
    checks: [
      q(
        'Of 80 students, 50 study French, 40 study German and 20 study both. How many study neither?',
        ['10', '20', '0', '30'],
        t`$|F\cup G|=50+40-20=70$, so $80-70=10$ study neither.`,
      ),
      q(
        'Which set is uncountable?',
        [
          'The real numbers between 0 and 1',
          'The fractions',
          'The integers',
          'All pairs of integers',
        ],
        'The other three can be put in a list. Any list of real numbers misses the number built from its diagonal.',
      ),
      q(
        'Why can an uncountable space not give every single outcome a positive probability?',
        ['The total would be more than 1', 'Its outcomes overlap', 'Its outcomes have no order'],
        t`Only finitely many outcomes can have probability above $\tfrac1n$, for each $n$. So at most countably many can have positive probability.`,
      ),
    ],
  },
  'chance/axioms': {
    intro:
      'Kolmogorov’s three axioms define what a probability is. This lesson derives the working rules from them: the complement, the union of two events, and the bounds that hold even when you do not know how two events are related.',
    heads: {
      'What the rules already force': 'Consequences of the axioms',
      'The working rules': 'Complement, monotonicity and union',
      'Example: two bad events': 'Example: a price gap and a trading halt',
      'Bounds when you know little': 'Bounds on a joint probability',
      'Example: two trades that must both work':
        'Example: a strategy that needs two correct forecasts',
    },
    summary: [
      t`The axioms: $P(A)\ge0$, $P(S)=1$, and probabilities of disjoint events add.`,
      t`They give $P(A^c)=1-P(A)$ and $P(A\cup B)=P(A)+P(B)-P(A\cap B)$.`,
      t`Union bound: $P(A\cup B)\le P(A)+P(B)$, whatever the dependence.`,
      t`Fréchet bounds: $\max\{P(A)+P(B)-1,0\}\le P(A\cap B)\le\min\{P(A),P(B)\}$.`,
    ],
    checks: [
      q(
        t`$P(A)=0.6$, $P(B)=0.5$ and $P(A\cap B)=0.3$. What is $P(A\cup B)$?`,
        ['0.8', '1.1', '0.3', '0.5'],
        t`$0.6+0.5-0.3=0.8$. Adding without removing the overlap gives $1.1$, which cannot be a probability.`,
      ),
      q(
        t`$P(A)=0.8$ and $P(B)=0.7$. What is the smallest possible $P(A\cap B)$?`,
        ['0.5', '0.56', '0.7', '0'],
        t`The lower bound is $0.8+0.7-1=0.5$. The product $0.56$ would need independence.`,
      ),
      q(
        t`$A\subset B$. Which must be true?`,
        [t`$P(A)\le P(B)$`, t`$P(A)=P(B)$`, t`$P(A)+P(B)=1$`],
        t`$P(B)=P(A)+P(B\setminus A)$, and the last term is not negative.`,
      ),
    ],
  },
  'chance/discrete-models': {
    intro:
      'In a discrete model every outcome has its own weight, and the probability of an event is a sum. This lesson covers equally likely outcomes, where probability is counting, and infinite lists of outcomes, where the weights form a series.',
    heads: {
      'Countable sample spaces': 'Probability on a countable space',
      'Example: two dice': 'Example: the maximum of two dice',
      'When the list never ends': 'Infinite discrete spaces',
      'Endless weights that add up to one': 'The geometric series sums to one',
      'Example: who tosses first': 'Example: the advantage of the first player',
      'You cannot pick a whole number “at random”': 'No uniform distribution on the integers',
    },
    summary: [
      t`On a countable space choose weights $p_i\ge0$ that sum to $1$. Then $P(A)$ is the sum of the weights in $A$.`,
      t`If all outcomes are equally likely, $P(A)=|A|/|S|$.`,
      t`For a maximum, count “at most $m$” and subtract “at most $m-1$”.`,
      'There is no uniform distribution on all the integers.',
    ],
    checks: [
      q(
        'Two dice are rolled. What is the probability that the larger one is exactly 3?',
        [t`$\tfrac{5}{36}$`, t`$\tfrac{9}{36}$`, t`$\tfrac{1}{6}$`, t`$\tfrac{4}{36}$`],
        t`At most $3$ in $9$ rolls and at most $2$ in $4$, so exactly $3$ in $9-4=5$.`,
      ),
      q(
        t`Outcomes $k=1,2,3,\dots$ have weights $c/3^k$. What is $c$?`,
        ['2', '3', '1', t`$\tfrac12$`],
        t`$\sum_{k\ge1}3^{-k}=\tfrac{1/3}{1-1/3}=\tfrac12$, so $c=2$.`,
      ),
      q(
        t`When may you use $P(A)=|A|/|S|$?`,
        [
          'Only when all outcomes are equally likely',
          'Whenever the sample space is finite',
          'Whenever the outcomes are disjoint',
        ],
        'Outcomes are always disjoint, and a finite space can still have unequal weights, like a loaded die.',
      ),
    ],
  },
  'chance/continuous-models': {
    intro:
      'A time or a price can take any value in an interval, so probability is measured by length or area. This lesson covers the uniform model on a line and on a square, and solves the meeting problem with a picture.',
    heads: {
      'Uniform on a line or a square': 'The uniform model',
      'Example: a trade in the last minute': 'Example: an order in the last five seconds',
      'Draw the square': 'Geometric probability',
      'Two traders, one hour': 'The meeting problem',
      'When some places are favoured': 'Non-uniform models',
      '“At random” needs a rule': 'Bertrand’s paradox',
    },
    summary: [
      'In a uniform model, probability is the share of the length or area.',
      'Every single point has probability zero, yet some point occurs. Zero probability does not mean impossible.',
      'Two independent uniform times are a random point in a square. Shade the event and measure its area.',
      '“At random” is complete only when you say which quantity is uniform.',
    ],
    checks: [
      q(
        t`$X$ is uniform on $[2,10]$. What is $P(4\le X\le6)$?`,
        ['0.25', '0.2', '0.5', '0.4'],
        t`$\tfrac{6-4}{10-2}=\tfrac14$.`,
      ),
      q(
        'Two people arrive independently and uniformly within one hour, and each waits 30 minutes. What is the probability that they meet?',
        ['0.75', '0.5', '0.25', '0.4375'],
        t`They miss each other in two triangles with side $\tfrac12$, of total area $\left(\tfrac12\right)^2=\tfrac14$.`,
      ),
      q(
        t`$X$ is uniform on $[0,1]$. How do $P(X<0.3)$ and $P(X\le0.3)$ compare?`,
        ['They are equal', 'The second is larger', 'The first is larger'],
        t`They differ by $P(X=0.3)$, which is $0$.`,
      ),
    ],
  },
  'chance/ordered': {
    intro:
      'Many probabilities reduce to counting ordered selections. This lesson gives the multiplication principle, factorials and permutations, and uses them to solve the birthday problem.',
    heads: {
      'Factorial and permutation': 'Factorials and permutations',
      'Example: three orders, three venues': 'Example: sending orders to venues',
      'Count the opposite': 'Solution by the complement',
      'Example: clashing order ids': 'Example: collisions between random order numbers',
    },
    summary: [
      t`With $n_i$ options at step $i$, a job can be done in $n_1n_2\cdots n_r$ ways.`,
      t`Ordered draws of $k$ from $n$: $n^k$ with replacement, $\tfrac{n!}{(n-k)!}$ without.`,
      t`A repeat among $n$ equally likely values becomes likely after about $1.18\sqrt n$ draws.`,
    ],
    checks: [
      q(
        'In how many ways can gold, silver and bronze go to 8 runners?',
        ['336', '512', '56', '24'],
        t`$8\times7\times6=336$. The order matters and nobody wins twice.`,
      ),
      q(
        'How many three-digit codes use the digits 0 to 9, with repeats allowed?',
        ['1000', '720', '30', '120'],
        t`Each place has $10$ options: $10^3$. Without repeats it would be $720$.`,
      ),
      q(
        'Random identifiers are drawn from 10,000 values. After about how many draws is a repeat more likely than not?',
        ['118', '5,000', '1,180', '23'],
        t`$1.18\sqrt{10{,}000}=118$.`,
      ),
    ],
  },
  'chance/unordered': {
    intro:
      'When order does not matter, count the ordered selections and divide by the orders of each one. The result is the binomial coefficient. This lesson derives it, proves two identities, and uses it for repeated trials and for sampling without replacement.',
    heads: {
      'From ordered to unordered': 'Derivation of the binomial coefficient',
      'n choose k': 'The binomial coefficient',
      'Example: a flush': 'Example: the probability of a flush',
      'Two identities worth proving': 'Pascal’s identity and the binomial theorem',
      'Prove them by telling a story': 'Combinatorial proofs',
      'Repeated tries': 'Repeated independent trials',
      'Exactly k successes in n tries': 'The binomial probability',
      'Example: a trader with an edge': 'Example: a trader who wins 55% of trades',
      'Example: sampling without putting back': 'Example: sampling without replacement',
    },
    summary: [
      t`$\binom nk=\dfrac{n!}{k!\,(n-k)!}$ counts the $k$-element subsets of $n$ items.`,
      t`Pascal: $\binom nk=\binom{n-1}{k-1}+\binom{n-1}k$. All subsets together: $2^n$.`,
      t`Exactly $k$ successes in $n$ independent trials: $\binom nkp^k(1-p)^{n-k}$.`,
      'Without replacement, count the samples directly. The binomial formula does not apply.',
    ],
    checks: [
      q(
        'How many committees of 3 can be formed from 7 people?',
        ['35', '210', '21', '343'],
        t`$\binom73=\tfrac{7\cdot6\cdot5}{6}=35$. The ordered count is $210$.`,
      ),
      q(
        'A fair coin is tossed 4 times. What is the probability of exactly 2 heads?',
        ['0.375', '0.5', '0.25', '0.0625'],
        t`$\binom42/2^4=\tfrac6{16}=0.375$.`,
      ),
      q(
        t`Which equals $\binom{12}{9}$?`,
        [t`$\binom{12}{3}$`, t`$\binom{11}{9}$`, t`$\binom{9}{3}$`],
        'Choosing 9 to include is the same as choosing 3 to leave out.',
      ),
    ],
  },
  'chance/sharing': {
    intro:
      'This lesson extends counting in three directions: splitting items into several groups, distributing identical items, and counting price paths. The reflection principle at the end returns later in the pricing of barrier options.',
    heads: {
      'Groups of given sizes': 'The multinomial coefficient',
      'Example: a week of prices': 'Example: six daily price moves',
      'Seven lots, three venues': 'Derivation of the stars and bars formula',
      'The four ways to count a draw': 'The four sampling formulas',
      'The fourth one is rarely a probability': 'Stars and bars outcomes are not equally likely',
      'Paths on a grid': 'Lattice paths',
      'Example: how a price gets there': 'Example: price paths with a given end point',
      'The reflection trick': 'The reflection principle',
      'The ballot result': 'The ballot theorem',
    },
    swaps: [
      ['the tree models in part 10', 'the binomial tree used to price options'],
      [
        'The same flip prices barrier options in part 13.',
        'The same reflection prices barrier options.',
      ],
    ],
    summary: [
      t`Groups of sizes $n_1,\dots,n_r$: $\dfrac{n!}{n_1!\cdots n_r!}$ ways.`,
      t`$k$ identical items into $n$ places: $\binom{n+k-1}k$ ways. These are not equally likely.`,
      t`A path of $n$ steps with $u$ up moves can be arranged in $\binom nu$ ways.`,
      'Reflection counts the paths that cross a level, by flipping each one after its first touch.',
    ],
    checks: [
      q(
        'How many different arrangements do the letters of LEVEL have?',
        ['30', '120', '60', '20'],
        t`Two L, two E and one V: $\tfrac{5!}{2!\,2!\,1!}=30$.`,
      ),
      q(
        'In how many ways can 5 identical lots be sent to 3 venues?',
        ['21', '243', '10', '15'],
        t`$\binom{3+5-1}{5}=\binom75=21$. The answer $3^5=243$ is for lots that can be told apart.`,
      ),
      q(
        'A price moves up or down by 1 each step. In how many ways is it unchanged after 6 steps?',
        ['20', '64', '6', '15'],
        t`It needs three up moves out of six: $\binom63=20$.`,
      ),
    ],
  },
  'chance/given': {
    intro:
      'New information removes outcomes and changes probabilities. This lesson defines conditional probability and derives the chain rule, which multiplies conditional probabilities along a sequence of events.',
    heads: {
      'Example: two dice, one clue': 'Example: two dice with partial information',
      'Multiply along the way': 'Derivation of the chain rule',
      'Chain rule': 'The chain rule for n events',
      'Example: surviving': 'Example: conditional default rates',
    },
    swaps: [
      ['from topic 1.3', 'from the lesson “Combinations and the Binomial Coefficient”'],
      [
        'which is the Markov property of part 6',
        'which is the Markov property (see “Markov Chains”)',
      ],
    ],
    summary: [
      t`$P(A\mid B)=\dfrac{P(A\cap B)}{P(B)}$: keep the outcomes in $B$ and rescale.`,
      t`For fixed $B$, $P(\,\cdot\mid B)$ obeys all the axioms.`,
      t`Chain rule: $P(A\cap B)=P(A)\,P(B\mid A)$, and so on for more events.`,
      t`$P(A\mid B)$ and $P(B\mid A)$ are different numbers.`,
    ],
    checks: [
      q(
        'A die shows more than 3. What is the probability that it is even?',
        [t`$\tfrac23$`, t`$\tfrac12$`, t`$\tfrac13$`, t`$\tfrac16$`],
        t`The outcomes left are $4,5,6$. Two of the three are even.`,
      ),
      q(
        'Two cards are drawn without replacement. What is the probability that both are aces?',
        [
          t`$\tfrac{4}{52}\cdot\tfrac{3}{51}$`,
          t`$\left(\tfrac{4}{52}\right)^2$`,
          t`$\tfrac{4}{52}+\tfrac{3}{51}$`,
        ],
        t`After one ace, three are left among $51$ cards. That gives $\tfrac1{221}$.`,
      ),
      q(
        t`$P(A\cap B)=0.12$ and $P(B)=0.4$. What is $P(A\mid B)$?`,
        ['0.3', '0.048', '0.28', '0.52'],
        t`$0.12/0.4=0.3$.`,
      ),
    ],
  },
  'chance/independence': {
    intro:
      'Two events are independent when one carries no information about the other, and then their probabilities multiply. This lesson covers independence of two and of several events, conditional independence, and the error made when dependent loans are treated as independent.',
    heads: {
      'Independent is not disjoint': 'Independent and disjoint events',
      'Not happening is independent too': 'Independence of complements',
      'At least one': 'The probability of at least one event',
      'At least one of many': 'At least one of n independent events',
      'Example: testing twenty strategies': 'Example: testing twenty strategies',
      'More than two': 'Independence of several events',
      'Independence of several events': 'Mutual independence',
      'Example: pairs are not enough': 'Example: pairwise but not mutual independence',
      'Example: two loans and one economy': 'Example: two loans with a common factor',
    },
    swaps: [
      [
        'topics 5.4 and 14.11',
        'the lessons “Multiple Testing and Data Snooping” and “The Sharpe Ratio and Backtest Overfitting”',
      ],
    ],
    summary: [
      t`$A$ and $B$ are independent if $P(A\cap B)=P(A)\,P(B)$.`,
      'Disjoint events with positive probability are never independent.',
      t`At least one of $n$ independent events: $1-\prod(1-P(A_i))$.`,
      'Independence of every pair does not give independence of all.',
      'A shared cause makes events dependent, and joint failures far more common.',
    ],
    checks: [
      q(
        'Each of 3 independent servers fails with probability 0.1. What is the probability that at least one fails?',
        ['0.271', '0.3', '0.001', '0.729'],
        t`$1-0.9^3=0.271$.`,
      ),
      q(
        t`$P(A)=0.5$, $P(B)=0.4$, and $A$ and $B$ are disjoint. Are they independent?`,
        ['No', 'Yes', 'It cannot be decided'],
        t`$P(A\cap B)=0$, but $P(A)P(B)=0.2$.`,
      ),
      q(
        'Two loans default independently given the state of the economy, which is unknown. How does the chance that both default compare with the product of their default probabilities?',
        ['It is larger', 'It is equal', 'It is smaller'],
        'Both are more likely in a bad year, so the defaults come together more often than the product says.',
      ),
    ],
  },
  'chance/total': {
    intro:
      'A probability that is hard to find directly is often easy once you know which case you are in. The law of total probability averages the cases, each with its own weight. This lesson derives it and shows how to choose the cases.',
    heads: {
      'The law of total probability': 'Derivation of the law',
      'Total probability': 'The law of total probability',
      'Example: three regimes': 'Example: three market regimes',
      'Choosing the right cases': 'Choosing the partition',
      'Example: the ace on top': 'Example: an unseen card',
      'Example: an even number of heads': 'Example: an even number of heads',
    },
    swaps: [
      [
        'Topic 1.6 makes a method out of this.',
        'The lesson “First-Step Analysis” turns this into a method.',
      ],
    ],
    summary: [
      t`For a partition $B_1,\dots,B_n$: $P(A)=\sum_iP(A\mid B_i)\,P(B_i)$.`,
      t`The result lies between the smallest and the largest $P(A\mid B_i)$.`,
      'Condition on what you wish you knew: the first step, the last step or a hidden type.',
      'An unseen card gives no information, so it does not change the probabilities.',
    ],
    checks: [
      q(
        'A factory makes 70% of its parts on machine A, with 1% defective, and 30% on machine B, with 4% defective. What share is defective?',
        ['1.9%', '2.5%', '5%', '3.1%'],
        t`$0.7(0.01)+0.3(0.04)=0.019$.`,
      ),
      q(
        'Which numbers are possible for the overall fill rate, if venue X fills 80% of orders and venue Y fills 60%?',
        ['Any value from 60% to 80%', 'Only 70%', 'Any value from 0% to 100%'],
        'A weighted average lies between its parts. Where exactly depends on the share of orders sent to each venue.',
      ),
      q(
        'The top card of a full deck is set aside, unseen. What is the probability that the second card is a heart?',
        [t`$\tfrac14$`, t`$\tfrac{12}{51}$`, t`$\tfrac{13}{51}$`],
        t`Average over the hidden card: $\tfrac14\cdot\tfrac{12}{51}+\tfrac34\cdot\tfrac{13}{51}=\tfrac14$.`,
      ),
    ],
  },
  'chance/bayes': {
    intro:
      'Bayes’ theorem turns the probability of the evidence given a hypothesis into the probability of the hypothesis given the evidence. This lesson derives it and shows why the base rate matters as much as the quality of the test.',
    heads: {
      'Two ways to write “both”': 'Derivation of Bayes’ theorem',
      'Bayes’ rule': 'Bayes’ theorem',
      'Example: a crash alarm': 'Example: a crash warning signal',
      'The base rate': 'The base rate fallacy',
      'Example: the trader with a good year': 'Example: skill or luck in a track record',
    },
    summary: [
      t`$P(H\mid E)=\dfrac{P(E\mid H)\,P(H)}{P(E)}$.`,
      'Prior: before the evidence. Likelihood: how well the hypothesis predicts it. Posterior: after it.',
      t`Find $P(E)$ with the law of total probability.`,
      'For a rare event, most positive tests are false alarms, even with a good test.',
    ],
    checks: [
      q(
        '2% of emails are fraud. A filter flags 90% of fraud and 10% of the rest. An email is flagged. What is the probability that it is fraud?',
        ['About 16%', 'About 90%', 'About 2%', 'About 50%'],
        t`$\dfrac{0.9(0.02)}{0.9(0.02)+0.1(0.98)}=\dfrac{0.018}{0.116}\approx0.155$.`,
      ),
      q(
        t`Which term is the likelihood of $H$?`,
        [t`$P(E\mid H)$`, t`$P(H\mid E)$`, t`$P(H)$`, t`$P(E)$`],
        t`It says how well $H$ predicted the evidence. $P(H)$ is the prior and $P(H\mid E)$ the posterior.`,
      ),
      q(
        'A test stays the same, but the disease becomes rarer. What happens to the probability that a positive result is correct?',
        ['It falls', 'It rises', 'It stays the same'],
        'There are fewer true positives, while the false alarms hardly change.',
      ),
    ],
  },
  'chance/odds': {
    intro:
      'In odds form, Bayes’ theorem is a single multiplication: posterior odds equal prior odds times the likelihood ratio. It is quick enough to do in your head, and it makes combining several pieces of evidence simple.',
    heads: {
      'The denominator cancels': 'Derivation of the odds form',
      'Odds form': 'Bayes’ theorem in odds form',
      'Example: the alarm, in one line': 'Example: one signal, then a second',
    },
    summary: [
      t`Odds of $H$: $\dfrac{P(H)}{P(H^c)}$. Odds of $o$ mean a probability of $\dfrac o{1+o}$.`,
      'Posterior odds are prior odds times the likelihood ratio.',
      'Evidence that is independent given each hypothesis multiplies, or adds up in logs.',
      'A likelihood ratio of 1 is no evidence.',
    ],
    checks: [
      q(
        'The odds of an event are 4 to 1. What is its probability?',
        ['0.8', '0.25', '0.75', '0.4'],
        t`$\tfrac4{1+4}=0.8$.`,
      ),
      q(
        t`Prior odds are $1:9$ and the likelihood ratio is $6$. What is the posterior probability?`,
        ['0.4', '0.6', '0.67', '0.1'],
        t`Posterior odds $6:9$, so $\tfrac6{15}=0.4$.`,
      ),
      q(
        'Two signals read the same data feed. May you multiply their likelihood ratios?',
        [
          'No, they are not independent given the hypothesis',
          'Yes, always',
          'Yes, if both signals are good',
        ],
        'Multiplying would count the same evidence twice.',
      ),
    ],
  },
  'chance/puzzles': {
    intro:
      'This lesson solves three classic problems: Monty Hall, the two children, and Simpson’s paradox. In each one the answer depends on how the information was produced, and not only on what it says.',
    heads: {
      'Monty Hall': 'The Monty Hall problem',
      'The host’s rule is the evidence': 'Solution of the Monty Hall problem',
      'Change the host, change the answer': 'A host who opens a door at random',
      'Two children': 'The two children problem',
      'At least one girl': 'Example: at least one girl',
      'Why it can happen': 'Simpson’s paradox and unequal weights',
    },
    summary: [
      t`Monty Hall: switching wins with probability $\tfrac23$, because the host never opens the prize door.`,
      'If the host opens a door at random, switching gains nothing.',
      'The same fact, learned in two ways, can give two different probabilities.',
      'Simpson’s paradox: one side can win in every group and lose in total, when the groups are weighted differently.',
    ],
    checks: [
      q(
        'In the standard Monty Hall game, how often does the first choice win if you never switch?',
        [t`$\tfrac13$`, t`$\tfrac12$`, t`$\tfrac23$`],
        'The first choice was right one time in three. The host can always open an empty door, so opening one tells you nothing about your own.',
      ),
      q(
        'A family has two children and the older one is a boy. What is the probability that both are boys?',
        [t`$\tfrac12$`, t`$\tfrac13$`, t`$\tfrac14$`],
        'Only the younger child is unknown. The answer one third belongs to “at least one is a boy”.',
      ),
      q(
        'Broker A has better fill rates than broker B for small orders and for large orders. Can B have the better overall rate?',
        [
          'Yes, if A gets more of the difficult orders',
          'No, never',
          'Only if the data contain an error',
        ],
        'The totals are averages with different weights. Compare the brokers on the same mix of orders.',
      ),
    ],
  },
  'chance/first-step': {
    intro:
      'First-step analysis solves problems that repeat themselves. You condition on the next step, write an equation for each state, and solve. It replaces an infinite sum with a short calculation.',
    heads: {
      'Who tosses the first head': 'The first player to toss a head',
      'First-step analysis': 'The method of first-step analysis',
      'Example: HH or TH first': 'Example: which pattern appears first, HH or TH',
      'Example: winning by two': 'Example: winning by two points',
      'Check that it ends': 'The process must stop',
    },
    swaps: [
      ['In topic 1.2', 'In the lesson “Discrete Probability Models”'],
      ['we added an endless sum', 'we added an infinite sum'],
    ],
    summary: [
      'Give an unknown to each state you can be in.',
      'Each unknown is the weighted average of the unknowns after the next step.',
      'Add the known values at the end states, then solve.',
      'Check that the process stops with probability one.',
    ],
    checks: [
      q(
        'Two players roll a die in turn, and the first 5 or 6 wins. What is the probability that the starter wins?',
        ['0.6', '0.5', '0.33', '0.67'],
        t`$w=\tfrac13+\tfrac23(1-w)$, so $\tfrac53w=1$ and $w=0.6$.`,
      ),
      q(
        t`You win each point with probability $\tfrac23$, and a lead of two wins the game. What is the probability that you win from level?`,
        ['0.8', '0.67', '0.44', '0.75'],
        t`$\dfrac{p^2}{p^2+q^2}=\dfrac{4/9}{4/9+1/9}=0.8$.`,
      ),
      q(
        'A fair coin is tossed until HH or TH appears. Why is HH less likely to come first?',
        [
          'After any tail, TH always comes before HH',
          'HH is less likely in any two tosses',
          'TH is counted twice',
        ],
        'After a tail, the next head completes TH at once. HH wins only if the first two tosses are both heads.',
      ),
    ],
  },
  'chance/recurrences': {
    intro:
      'A recurrence relation gives each term of a sequence from the ones before it. This lesson solves second-order linear recurrences with the characteristic equation, including the case of a double root, and applies them to runs of losing trades.',
    heads: {
      'Example: no two losses in a row': 'Example: sequences without two consecutive losses',
      'A formula for the pattern': 'Derivation with the characteristic equation',
      'Second-order linear patterns': 'Second-order linear recurrences',
      'Example: a double root': 'Example: a double root',
    },
    swaps: [
      [
        'and part 6 is full of them',
        'and the course “Stochastic Processes and Simulation” is full of them',
      ],

      [
        'This will be the fair gambler in the next section.',
        'This is the fair case of the gambler’s ruin problem in the next lesson.',
      ],
    ],
    summary: [
      t`For $a_n=b\,a_{n-1}+c\,a_{n-2}$, solve $x^2=bx+c$.`,
      t`Two different roots: $a_n=Ax_1^n+Bx_2^n$. A double root: $a_n=(A+Bn)\,x_1^n$.`,
      t`Two known values fix $A$ and $B$.`,
      'For large n the root with the largest absolute value decides the growth.',
    ],
    checks: [
      q(
        t`What are the roots for $a_n=5a_{n-1}-6a_{n-2}$?`,
        ['2 and 3', t`$-2$ and $-3$`, '1 and 6', '5 and 6'],
        t`$x^2-5x+6=(x-2)(x-3)$.`,
      ),
      q(
        t`The characteristic equation has the double root $2$. What is the general solution?`,
        [t`$(A+Bn)\,2^n$`, t`$A\,2^n+B\,2^n$`, t`$A\,2^n+B$`],
        t`The second form is only one solution written twice. The factor $n$ gives the missing one.`,
      ),
      q(
        t`$a_n=a_{n-1}+a_{n-2}$ with $a_1=2$ and $a_2=3$. What is $a_5$?`,
        ['13', '8', '10', '21'],
        t`$2,3,5,8,13$.`,
      ),
    ],
  },
  'chance/ruin': {
    intro:
      'A gambler bets one unit at a time until reaching a target or losing everything. This lesson derives the probability of each ending. It shows how strongly a small edge acts over a long game, and why capital matters even when the edge is yours.',
    heads: {
      'Solve it completely': 'Derivation of the ruin probability',
      'Gambler’s ruin': 'The gambler’s ruin formula',
      'Example: a tiny edge, a long game': 'Example: roulette, one unit at a time',
      'Example: against an endless bank': 'Example: ruin against unlimited capital',
    },
    summary: [
      t`Fair game: the probability of reaching $N$ from $i$ before $0$ is $\tfrac iN$.`,
      t`Otherwise, with $r=q/p$, it is $\dfrac{1-r^i}{1-r^N}$.`,
      'With an edge against you, many small bets are worse than one large bet.',
      t`With an edge for you and no target, the probability of ever being ruined is $(q/p)^i$.`,
    ],
    checks: [
      q(
        'You hold 20 units in a fair game and stop at 50 or at 0. What is the probability of reaching 50?',
        ['0.4', '0.5', '0.2', '0.6'],
        t`$\tfrac iN=\tfrac{20}{50}$.`,
      ),
      q(
        t`You win each bet with probability $0.6$ and start with $3$ units and no target. What is the probability that you are ever ruined?`,
        ['About 0.30', 'About 0.06', 'About 0.67', '1'],
        t`$\left(\tfrac{0.4}{0.6}\right)^3=\tfrac8{27}\approx0.296$.`,
      ),
      q(
        'A game is slightly against you and you want to double your money. Which plan is best?',
        ['One bet with everything', 'Many small bets', 'Both are the same'],
        'Each extra bet gives the edge another chance to work against you.',
      ),
    ],
  },
  'random-variables/pmf': {
    intro:
      'A random variable assigns a number to each outcome. This lesson defines the probability mass function and the cumulative distribution function of a discrete variable, and uses the second to find the distribution of a maximum.',
    heads: {
      'Example: three trades': 'Example: total profit of three trades',
      'Discrete variable and its PMF': 'Probability mass function (PMF)',
      'Adding up as you go': 'The cumulative distribution function',
      'Distribution function (CDF)': 'Cumulative distribution function (CDF)',
      'Working with the CDF': 'Interval probabilities from the CDF',
      'The best of three quotes': 'The maximum of three quotes',
    },
    summary: [
      'A random variable is a function from outcomes to numbers.',
      t`PMF: $p_X(x)=P(X=x)$, not negative and summing to $1$.`,
      t`CDF: $F_X(x)=P(X\le x)$, and $P(a<X\le b)=F_X(b)-F_X(a)$.`,
      'For the maximum of independent variables, multiply the CDFs.',
    ],
    checks: [
      q(
        t`$F_X(2)=0.3$ and $F_X(5)=0.9$. What is $P(2<X\le5)$?`,
        ['0.6', '0.9', '1.2', '0.3'],
        t`$F_X(5)-F_X(2)=0.6$.`,
      ),
      q(
        t`$p_X(k)=ck$ for $k=1,2,3$. What is $c$?`,
        [t`$\tfrac16$`, t`$\tfrac13$`, t`$\tfrac12$`, '6'],
        t`$c(1+2+3)=1$.`,
      ),
      q(
        t`$M$ is the larger of two independent fair dice. What is $P(M\le4)$?`,
        [t`$\tfrac{16}{36}$`, t`$\tfrac{4}{6}$`, t`$\tfrac{8}{36}$`, t`$\tfrac{7}{36}$`],
        t`Both dice must be at most $4$: $\left(\tfrac46\right)^2$.`,
      ),
    ],
  },
  'random-variables/functions': {
    intro:
      'A function of a random variable is itself a random variable, like an option payoff that depends on a share price. This lesson finds its distribution, defines independent variables, and derives the convolution formula for a sum.',
    heads: {
      'A function of a discrete variable': 'The PMF of a function',
      'Example: an option pays off': 'Example: the payoff of a call option',
      'Adding two of them': 'Sums of independent variables',
      'The chances of a sum': 'Derivation of the convolution formula',
      'Same distribution is not the same number': 'Equal in distribution is not equal',
    },
    summary: [
      t`The PMF of $Y=g(X)$: add $p_X(x)$ over every $x$ with $g(x)=y$.`,
      t`Independent: $P(X=x,Y=y)=P(X=x)\,P(Y=y)$ for all $x$ and $y$.`,
      t`Sum of independent variables: $p_Z(z)=\sum_xp_X(x)\,p_Y(z-x)$.`,
      t`$2X$ is one bet at double size. $X+X'$ is two separate bets.`,
    ],
    checks: [
      q(
        t`$X$ is $-1$, $0$ or $1$, each with probability $\tfrac13$. What is $P(X^2=1)$?`,
        [t`$\tfrac23$`, t`$\tfrac13$`, t`$\tfrac12$`],
        t`Both $-1$ and $1$ lead to $1$.`,
      ),
      q(
        'Two dice are rolled. What is the probability of a total of 4?',
        [t`$\tfrac{3}{36}$`, t`$\tfrac{4}{36}$`, t`$\tfrac{2}{36}$`, t`$\tfrac{1}{11}$`],
        t`The convolution runs over $x=1,2,3$, each with $\tfrac1{36}$.`,
      ),
      q(
        t`$X$ and $Y$ have the same distribution. Must $X=Y$?`,
        ['No', 'Yes', 'Only if they are discrete'],
        t`Take a fair coin with $X=1$ on heads and $Y=1-X$. The distributions agree and the values never do.`,
      ),
    ],
  },
  'random-variables/expectation': {
    intro:
      'The expected value is the average of a random variable, weighted by probability. This lesson proves that expectation is linear, even for dependent variables, and uses indicator variables to solve counting problems in one line.',
    heads: {
      'Example: a die and a bet': 'Example: the mean of a die and the value of a bet',
      'The mean of a function': 'Expectation of a function',
      'Averages add': 'Linearity of expectation',
      'Why the mean of a sum is the sum of the means': 'Proof of linearity',
      Linearity: 'The linearity formula',
      'Count with zeros and ones': 'Indicator variables',
      'Example: hats': 'Example: the matching problem',
      'Example: collecting all six faces': 'Example: the coupon collector problem',
    },
    swaps: [['(next topic)', '(see the lesson “Geometric Distribution and Waiting Times”)']],
    summary: [
      t`$\E X=\sum_xx\,P(X=x)$, and $\E[g(X)]=\sum_xg(x)\,P(X=x)$.`,
      t`$\E[aX+bY+c]=a\,\E X+b\,\E Y+c$, always. Independence is not needed.`,
      t`$\E[XY]=\E X\,\E Y$ holds for independent variables, not in general.`,
      'To find the mean of a count, write it as a sum of indicators and add their probabilities.',
    ],
    checks: [
      q(
        'A bet pays 30 with probability 0.2, and otherwise nothing. It costs 5. What is the expected profit?',
        ['1', '6', '−4', '0'],
        t`$0.2\cdot30-5=1$.`,
      ),
      q(
        t`$\E X=3$ and $\E Y=5$, and they are dependent. What is $\E[2X-Y]$?`,
        ['1', '11', 'It depends on the dependence', '−7'],
        t`Linearity needs no independence: $2\cdot3-5=1$.`,
      ),
      q(
        '12 letters are put at random into 12 addressed envelopes. What is the expected number in the right envelope?',
        ['1', '12', t`$\tfrac1{12}$`, '6'],
        t`Twelve indicators, each with mean $\tfrac1{12}$.`,
      ),
    ],
  },
  'random-variables/variance': {
    intro:
      'Variance measures how far a variable falls from its mean, and the standard deviation puts that in the original units. This lesson derives the rules for scaling and adding. They explain why risk grows with the square root of time and why many small bets are safer than one large one.',
    heads: {
      'The short way to compute it': 'The computational formula',
      'Example: the square root rule': 'Example: the square root of time rule',
      'Example: one big bet or many small ones': 'Example: diversification across independent bets',
      'Only if they are independent': 'The role of independence',
    },
    summary: [
      t`$\operatorname{Var}X=\E[X^2]-(\E X)^2$, and $\sigma=\sqrt{\operatorname{Var}X}$.`,
      t`$\operatorname{Var}(aX+b)=a^2\operatorname{Var}X$.`,
      t`For independent variables the variances add, also for a difference.`,
      t`Over $n$ independent periods the standard deviation grows like $\sqrt n$.`,
    ],
    checks: [
      q(
        t`$\operatorname{Var}X=4$. What is $\operatorname{Var}(3X-7)$?`,
        ['36', '12', '29', '5'],
        t`$3^2\cdot4=36$. The constant changes nothing.`,
      ),
      q(
        t`$X$ and $Y$ are independent with standard deviations $3$ and $4$. What is the standard deviation of $X-Y$?`,
        ['5', '1', '7', '25'],
        t`$\sqrt{9+16}=5$. Uncertainty adds even when you subtract.`,
      ),
      q(
        'Daily volatility is 1% and days are independent. What is the volatility over 16 days?',
        ['4%', '16%', '1%', '8%'],
        t`$\sqrt{16}\times1\%$.`,
      ),
    ],
  },
  'random-variables/fair-price': {
    intro:
      'The St Petersburg game has an infinite expected value, yet nobody would pay much to play it. This lesson explains why, separates the average over many people from the result of one person over time, and proves Jensen’s inequality.',
    heads: {
      'The St Petersburg game': 'The St Petersburg game',
      'An endless average': 'An infinite expected value',
      'Averages over people and over time': 'Ensemble average and time average',
      'Example: up 50%, down 40%': 'Example: gains of 50% and losses of 40%',
      'Prove it with one straight line': 'Proof of Jensen’s inequality',
      'What the price should be': 'When the expected value is a fair price',
    },
    swaps: [['The endless average was hidden', 'The infinite average was hidden']],
    summary: [
      'An expected value can be infinite because of rare payments that nobody could make.',
      'With gains that compound, the average wealth and the typical wealth differ. The typical one follows the average of the logarithm.',
      t`Jensen: $\E[g(X)]\ge g(\E X)$ for convex $g$. For concave $g$ the sign turns.`,
      'The mean is a fair price for small, independent bets that you can repeat.',
    ],
    checks: [
      q(
        'The bank in the St Petersburg game can pay at most 8 rupees, after three or more tosses. What is the game worth?',
        ['4 rupees', '3 rupees', '8 rupees', 'It is infinite'],
        t`$2\cdot\tfrac12+4\cdot\tfrac14+8\cdot\tfrac14=4$.`,
      ),
      q(
        'Wealth rises by 20% or falls by 20% with equal probability each year. What happens to a typical investor in the long run?',
        ['Their wealth shrinks', 'Their wealth stays the same', 'Their wealth grows'],
        t`$1.2\times0.8=0.96$ for every two years, although the average factor is $1$.`,
      ),
      q(
        t`$g(x)=x^2$ is convex. What does Jensen’s inequality say?`,
        [t`$\E[X^2]\ge(\E X)^2$`, t`$\E[X^2]\le(\E X)^2$`, t`$\E[X^2]=(\E X)^2$`],
        'The difference is the variance, which is never negative.',
      ),
    ],
  },
  'random-variables/binomial': {
    intro:
      'The binomial distribution counts successes in a fixed number of independent trials. This lesson finds its mean and variance from single Bernoulli trials, uses it to judge a trading record, and compares it with the hypergeometric distribution for sampling without replacement.',
    heads: {
      'Bernoulli and binomial': 'Bernoulli and binomial distributions',
      'Mean and variance without any sums': 'Derivation of the mean and variance',
      Binomial: 'Mean, variance and sums',
      'Example: is this trader any good?': 'Example: testing a trading record',
      Hypergeometric: 'Hypergeometric distribution',
    },
    summary: [
      t`$X\sim\text{Binomial}(n,p)$: $P(X=k)=\binom nkp^k(1-p)^{n-k}$.`,
      t`$\E X=np$ and $\operatorname{Var}X=np(1-p)$.`,
      t`Independent binomials with the same $p$ add to a binomial.`,
      'Without replacement use the hypergeometric: the same mean, a smaller variance.',
    ],
    checks: [
      q(
        t`$X\sim\text{Binomial}(100,0.2)$. What are the mean and the standard deviation?`,
        ['20 and 4', '20 and 16', '20 and 8.9', '80 and 4'],
        t`$np=20$ and $\sqrt{100\cdot0.2\cdot0.8}=4$.`,
      ),
      q(
        'A share rises with probability 0.5 each day, independently. What is the probability of no rise in 5 days?',
        [t`$\tfrac{1}{32}$`, t`$\tfrac{1}{10}$`, t`$\tfrac{5}{32}$`],
        t`$0.5^5$.`,
      ),
      q(
        'Ten cards are drawn without replacement and the red ones are counted. Which distribution applies?',
        ['Hypergeometric', 'Binomial', 'Geometric'],
        'Each card changes what is left in the deck, so the draws are not independent.',
      ),
    ],
  },
  'random-variables/geometric': {
    intro:
      'The geometric distribution counts the trials up to the first success. This lesson derives its mean with first-step analysis, proves that it has no memory, and extends it to the negative binomial, the wait for several successes.',
    heads: {
      Geometric: 'Geometric distribution',
      'The mean wait, by looking one step ahead': 'Derivation of the mean and variance',
      'No memory': 'The memoryless property',
      'Example: a hundred-year flood': 'Example: a once-in-a-hundred-years event',
      'Negative binomial': 'Negative binomial distribution',
    },
    summary: [
      t`$P(X=k)=(1-p)^{k-1}p$ and $P(X>k)=(1-p)^k$.`,
      t`$\E X=\dfrac1p$ and $\operatorname{Var}X=\dfrac{1-p}{p^2}$.`,
      'Past failures do not make a success more likely. The distribution has no memory.',
      t`The wait for success number $r$ is negative binomial, with mean $\tfrac rp$.`,
    ],
    checks: [
      q(
        'How many rolls of a die does the first 6 take on average?',
        ['6', '3.5', '5', '3'],
        t`$1/p$ with $p=\tfrac16$.`,
      ),
      q(
        'A trade wins with probability 0.5, independently. You have lost five in a row. What is the probability that the next one wins?',
        ['0.5', 'More than 0.5', 'Less than 0.5'],
        'The trials are independent. Believing otherwise is the gambler’s fallacy.',
      ),
      q(
        'An event has a 2% chance each year, independently. What is the probability of at least one in 50 years?',
        ['About 64%', '100%', 'About 36%', 'About 2%'],
        t`$1-0.98^{50}\approx0.636$.`,
      ),
    ],
  },
  'random-variables/poisson': {
    intro:
      'The Poisson distribution counts events when there are many opportunities and each is unlikely, such as defaults in a pool or trades in a second. This lesson derives it as a limit of the binomial and shows how to test whether it fits.',
    heads: {
      'From binomial to Poisson': 'Derivation from the binomial',
      Poisson: 'The Poisson distribution',
      'Example: defaults in a pool': 'Example: defaults in a loan pool',
      'Mean equals variance': 'A quick test: variance equal to the mean',
      'Example: split a stream': 'Example: splitting a Poisson count',
    },
    summary: [
      t`$P(X=k)=e^{-\lambda}\dfrac{\lambda^k}{k!}$, with mean and variance both $\lambda$.`,
      t`It approximates $\text{Binomial}(n,p)$ for large $n$ and small $p$, with $\lambda=np$.`,
      'Independent Poisson counts add to a Poisson count.',
      'A variance well above the mean means that events cluster, and the model fails.',
    ],
    checks: [
      q(
        'Trades arrive at 3 per second on average, as a Poisson count. What is the probability of none in one second?',
        ['About 0.05', 'About 0.33', 'About 0.15', '0'],
        t`$e^{-3}\approx0.0498$.`,
      ),
      q(
        'A pool has 500 loans, each defaulting with probability 0.4%, independently. Which Poisson mean fits the number of defaults?',
        ['2', '0.4', '20', '5'],
        t`$\lambda=np=500\cdot0.004=2$.`,
      ),
      q(
        'Counts per minute have mean 10 and variance 45. What does that suggest?',
        ['Events come in clusters', 'Events are independent', 'Events are evenly spaced'],
        'A Poisson count would have variance near 10. Evenly spaced events would have less.',
      ),
    ],
  },
  'random-variables/density': {
    intro:
      'A continuous variable is described by a density, and probabilities are areas under it. This lesson covers densities, cumulative distribution functions, expectations as integrals, and quantiles, which define value at risk.',
    heads: {
      'Density (PDF)': 'Probability density function (PDF)',
      'Sums become integrals': 'Expectation as an integral',
      'Work one through': 'A complete example: the dealer’s error',
    },
    swaps: [
      [
        'Part 4 takes them seriously.',
        'The lesson “Power Laws and Heavy Tails” treats them in depth.',
      ],
    ],
    summary: [
      t`$P(a\le X\le b)=\int_a^bf(x)\,dx$, and the total area is $1$.`,
      t`$F(x)=\int_{-\infty}^xf(u)\,du$, so $f=F'$.`,
      'A density is probability per unit of length. It can be larger than 1.',
      t`$\E[g(X)]=\int g(x)f(x)\,dx$. The $q$-quantile solves $F(x_q)=q$.`,
    ],
    checks: [
      q(
        t`$f(x)=2x$ on $[0,1]$. What is $P(X\le\tfrac12)$?`,
        ['0.25', '0.5', '1', '0.125'],
        t`$\int_0^{1/2}2x\,dx=\tfrac14$.`,
      ),
      q(
        t`Can a density take the value $3$ at some point?`,
        ['Yes', 'No, it is at most 1'],
        t`Only the area is limited. The uniform density on $[0,\tfrac13]$ is $3$ everywhere.`,
      ),
      q(
        t`$f(x)=cx$ on $[0,4]$. What is $c$?`,
        [t`$\tfrac18$`, t`$\tfrac14$`, t`$\tfrac1{16}$`, t`$\tfrac12$`],
        t`$\int_0^4cx\,dx=8c=1$.`,
      ),
    ],
  },
  'random-variables/change-of-variable': {
    intro:
      'This lesson finds the density of a function of a continuous variable. The method starts from the cumulative distribution function. Used in reverse, it turns uniform random numbers into samples from any distribution, which is the basis of simulation.',
    heads: {
      'How a density changes': 'Derivation of the change of variables formula',
      'Change of variable': 'The change of variables formula',
      'Example: the square': 'Example: the density of a square',
      'Making random numbers': 'Inverse transform sampling',
      'Feed uniforms through the inverse CDF': 'Proof of the inverse transform method',
    },
    summary: [
      t`For $Y=g(X)$: $f_Y(y)=\sum_{x:\,g(x)=y}\dfrac{f_X(x)}{|g'(x)|}$.`,
      'When in doubt, find the CDF first and differentiate.',
      t`If $U$ is uniform on $[0,1]$, then $F^{-1}(U)$ has the CDF $F$.`,
      t`If $X$ has a continuous CDF $F$, then $F(X)$ is uniform. This tests a risk model.`,
    ],
    checks: [
      q(
        t`$X$ is uniform on $[0,1]$ and $Y=2X$. What is the density of $Y$ on $[0,2]$?`,
        [t`$\tfrac12$`, '2', '1', t`$\tfrac14$`],
        'Stretching the line by two halves the height.',
      ),
      q(
        t`$F(x)=x^2$ on $[0,1]$. How do you make $X$ from a uniform $U$?`,
        [t`$X=\sqrt U$`, t`$X=U^2$`, t`$X=2U$`, t`$X=1-U$`],
        t`Solve $U=x^2$ for $x$.`,
      ),
      q(
        t`Your model’s $F(\text{return})$ falls near $0$ and near $1$ too often. What is wrong with the model?`,
        ['Its tails are too thin', 'Its tails are too fat', 'Its mean is too high'],
        'Extreme returns happen more often than the model allows.',
      ),
    ],
  },
  'random-variables/mixed': {
    intro:
      'An option payoff is zero with positive probability and continuous above zero. Such a mixed distribution needs both a sum and an integral. This lesson computes with it, then shows how the prices of calls at different strikes reveal the density of the share price.',
    heads: {
      'Mixed variable': 'Mixed distribution',
      'Example: a call on an even price': 'Example: a call on a uniform price',
      'Prices hidden in option prices': 'Implied densities from option prices',
      'Read a density off the strikes': 'The Breeden–Litzenberger formula',
      'Whose chances?': 'Risk-neutral probabilities',
    },
    summary: [
      'A mixed variable has jumps in its CDF and a continuous part. The jumps and the area add to 1.',
      t`Its mean is the sum over the jumps plus the integral over the density.`,
      t`The second derivative of the call price in the strike is the density: $C''(K)=f(K)$, without interest.`,
      'These are risk-neutral probabilities. They are not a forecast.',
    ],
    checks: [
      q(
        t`$S$ is uniform on $[90,110]$. What is the probability that a call with strike $100$ pays nothing?`,
        ['0.5', '0', '0.25', '1'],
        t`$P(S\le100)=\tfrac{10}{20}$. That is the lump at zero.`,
      ),
      q(
        'Calls at strikes 90, 100 and 110 cost 14, 8 and 4. With no interest, what density at 100 do they imply?',
        ['0.02', '0.2', '0.04', '0.002'],
        t`$\dfrac{14-2\cdot8+4}{10^2}=\dfrac2{100}$.`,
      ),
      q(
        'As a function of the strike, what shape must call prices have?',
        ['Falling and convex', 'Rising and convex', 'Falling and concave'],
        'The slope is minus a probability and the curvature is a density, which cannot be negative.',
      ),
    ],
  },
  'random-variables/exponential': {
    intro:
      'The uniform distribution gives every place in an interval the same density. The exponential distribution is the waiting time for an event that arrives at a constant rate. This lesson derives the exponential, proves that it has no memory, and finds which of two competing events comes first.',
    heads: {
      'Uniform on [a, b]': 'The uniform distribution',
      'The exponential wait': 'The exponential distribution',
      'From tiny slices to a smooth wait': 'Derivation from a constant rate',
      Exponential: 'Mean, variance and the memoryless property',
      'Example: which quote goes first': 'Example: which quote is hit first',
      'Example: default intensity': 'Example: a constant default rate',
    },
    swaps: [
      [
        'The whole order book model of part 17 is built from this one example.',
        'Queue models of the order book are built from this one example.',
      ],
    ],
    summary: [
      t`Uniform on $[a,b]$: mean $\tfrac{a+b}2$, variance $\tfrac{(b-a)^2}{12}$.`,
      t`Exponential with rate $\lambda$: $P(T>x)=e^{-\lambda x}$, mean $\tfrac1\lambda$, variance $\tfrac1{\lambda^2}$.`,
      'It is the only continuous waiting time without memory.',
      t`Of two independent waits, the first ends at rate $\lambda_1+\lambda_2$. It is number 1 with probability $\tfrac{\lambda_1}{\lambda_1+\lambda_2}$.`,
    ],
    checks: [
      q(
        'The mean wait for a trade is 5 seconds, exponentially distributed. What is the probability of waiting more than 5 seconds?',
        ['About 0.37', '0.5', 'About 0.63', 'About 0.14'],
        t`$e^{-1}\approx0.368$. The median is below the mean.`,
      ),
      q(
        'Buy orders arrive at rate 3 and sell orders at rate 1, independently. What is the probability that the next order is a buy?',
        ['0.75', '0.5', '0.67', '0.33'],
        t`$\tfrac3{3+1}$.`,
      ),
      q(
        t`$X$ is uniform on $[0,6]$. What is its variance?`,
        ['3', '6', '36', '1.73'],
        t`$\tfrac{6^2}{12}=3$.`,
      ),
    ],
  },
  'random-variables/normal': {
    intro:
      'The normal distribution is fixed by its mean and standard deviation, and it appears as the limit of sums. This lesson derives its constant, shows how to compute with standard units, and gives two identities that are needed for option pricing. It also shows where the normal model fails.',
    heads: {
      'Where the square root of 2π comes from': 'Derivation of the constant',
      'How to use it': 'Standardisation',
      'Example: a bad day': 'Example: daily profit and loss',
      'Real tails are fatter': 'Fat tails in real returns',
      'Two facts you will need for options': 'Two identities for option pricing',
    },
    summary: [
      t`If $X\sim N(\mu,\sigma^2)$ then $P(X\le x)=N\!\left(\dfrac{x-\mu}\sigma\right)$.`,
      t`About $68\%$, $95\%$ and $99.7\%$ lie within one, two and three $\sigma$.`,
      'Independent normals add to a normal: means add and variances add.',
      t`$\E[e^{sZ}]=e^{s^2/2}$.`,
      'Real returns have fatter tails than the normal.',
    ],
    checks: [
      q(
        t`$X\sim N(50,10^2)$. What is $P(X>70)$?`,
        ['About 2.3%', 'About 5%', 'About 16%', 'About 0.1%'],
        t`$\tfrac{70-50}{10}=2$, and $1-N(2)\approx0.0228$.`,
      ),
      q(
        t`$X\sim N(1,3^2)$ and $Y\sim N(2,4^2)$ are independent. What is the distribution of $X+Y$?`,
        [t`$N(3,5^2)$`, t`$N(3,7^2)$`, t`$N(3,25^2)$`],
        t`The variances add: $9+16=25=5^2$.`,
      ),
      q(
        t`What is $\E[e^{Z}]$ for $Z\sim N(0,1)$?`,
        [t`$e^{1/2}$`, '1', t`$e$`, '0'],
        t`Put $s=1$ in $e^{s^2/2}$. By Jensen it must exceed $e^0=1$.`,
      ),
    ],
  },
  'random-variables/gamma': {
    intro:
      'The gamma distribution describes the wait for several events and also sums of squared normals. This lesson connects it to the chi-squared and Student’s t distributions, and uses them to measure how uncertain a volatility estimate is.',
    heads: {
      'Gamma function': 'The gamma function',
      'Gamma distribution': 'The gamma distribution',
      'Waiting for the n-th trade': 'Derivation: the waiting time for the n-th trade',
      'Sums of squares': 'Sums of squared normals',
      'Chi-squared and Student’s t': 'Chi-squared and Student’s t distributions',
      'Example: how well can you measure volatility?':
        'Example: the error of a volatility estimate',
      'Example: fat tails from a moving variance': 'Example: Student’s t from a random variance',
    },
    summary: [
      t`$\Gamma(a+1)=a\,\Gamma(a)$ and $\Gamma(n)=(n-1)!$.`,
      t`Gamma with shape $a$ and rate $\lambda$: mean $\tfrac a\lambda$, variance $\tfrac a{\lambda^2}$.`,
      t`A sum of $n$ squared standard normals is chi-squared, with mean $n$ and variance $2n$.`,
      t`Student’s $t$ has fat tails. It arises when the variance itself is uncertain.`,
    ],
    checks: [
      q(t`What is $\Gamma(5)$?`, ['24', '120', '5', '25'], t`$\Gamma(n)=(n-1)!$, so $4!=24$.`),
      q(
        'Trades arrive at rate 2 per second. What is the expected time until the 10th?',
        ['5 seconds', '20 seconds', '10 seconds', '2 seconds'],
        t`$\tfrac n\lambda=\tfrac{10}2$.`,
      ),
      q(
        t`$Q$ is chi-squared with $8$ degrees of freedom. What are its mean and variance?`,
        ['8 and 16', '8 and 8', '4 and 16', '8 and 64'],
        t`Mean $n$ and variance $2n$.`,
      ),
    ],
  },
  'random-variables/lognormal': {
    intro:
      'Prices change by factors, so the logarithm of a price adds up over time. If the logarithm is normal, the price is lognormal: always positive and skewed to the right. This lesson derives its density, mean and variance.',
    heads: {
      'Log return': 'Log returns',
      'Lognormal distribution': 'The lognormal distribution',
      'Density and mean': 'Derivation of the density, mean and variance',
      'Three middles': 'Mode, median and mean',
    },
    swaps: [['from topic 2.5', 'from the lesson “The Normal Distribution”']],
    summary: [
      t`Log returns add over time: $\ln\tfrac{S_2}{S_0}=\ln\tfrac{S_1}{S_0}+\ln\tfrac{S_2}{S_1}$.`,
      t`$Y=e^{m+sZ}$ is lognormal, with median $e^m$ and mean $e^{m+s^2/2}$.`,
      'Mode, median and mean always come in this order.',
      'Products of independent lognormals are lognormal. Sums are not.',
    ],
    checks: [
      q(
        'A price rises by 25%. Which fall brings it back to the start?',
        ['20%', '25%', '22.5%', '30%'],
        t`$1/1.25=0.8$. In logs, both moves have the same size.`,
      ),
      q(
        t`$\ln Y\sim N(0,1)$. What is the median of $Y$?`,
        ['1', t`$e^{1/2}$`, t`$e^{-1}$`, '0'],
        t`Half of the time $Z<0$, which means $Y<e^0=1$. The mean is $e^{1/2}$.`,
      ),
      q(
        'Which order holds for every lognormal distribution?',
        ['Mode, then median, then mean', 'Mean, then median, then mode', 'All three are equal'],
        t`$e^{m-s^2}<e^m<e^{m+s^2/2}$.`,
      ),
    ],
  },
  'random-variables/share-price': {
    intro:
      'The standard model of a share price combines average growth with volatility. This lesson derives the correction of half the variance, separates the mean from the median, and finds the probability that a share ends above a given level.',
    heads: {
      'The model': 'The lognormal price model',
      'Where the half comes from': 'Derivation of the volatility drag',
      'Example: ten per cent a year': 'Example: mean, median and probability of loss',
      'The chance to end above a level': 'The probability of ending above a level',
    },
    swaps: [
      [
        'Part 8 shows where the model comes from.',
        'The course “Measure Theory and Stochastic Calculus” shows where the model comes from.',
      ],
    ],
    summary: [
      t`$S_T=S_0\exp\left(\left(\mu-\tfrac{\sigma^2}2\right)T+\sigma\sqrt T\,Z\right)$, with mean $S_0e^{\mu T}$.`,
      t`The median grows at $\mu-\tfrac{\sigma^2}2$. The gap is the volatility drag.`,
      t`$P(S_T>K)=N(d)$, with $d=\dfrac{\ln(S_0/K)+(\mu-\sigma^2/2)T}{\sigma\sqrt T}$.`,
      'Leverage multiplies the growth, but it multiplies the drag by its square.',
    ],
    checks: [
      q(
        t`$\mu=8\%$ and $\sigma=20\%$. At what rate does the median price grow?`,
        ['6%', '8%', '4%', '10%'],
        t`$0.08-\tfrac{0.2^2}2=0.06$.`,
      ),
      q(
        t`$\mu=\tfrac{\sigma^2}2$. What is the probability that the share ends above its starting price?`,
        ['0.5', 'More than 0.5', 'Less than 0.5'],
        t`The median equals $S_0$, so $d=0$ and $N(0)=0.5$.`,
      ),
      q(
        t`Volatility doubles and $\mu$ stays. What happens to the drag?`,
        ['It is four times as large', 'It doubles', 'It does not change'],
        t`The drag is $\tfrac{\sigma^2}2$.`,
      ),
    ],
  },
  'random-variables/average-payoff': {
    intro:
      'This lesson uses the lognormal model to compute the expected payoff of a call option. The result has the same form as the Black–Scholes formula, and the lesson explains the one step that still separates an expected payoff from a price.',
    heads: {
      'Two integrals': 'Derivation of the expected payoff',
      'Average payoff of a call': 'Expected payoff of a call',
      'Example: put numbers in': 'Example: the effect of the growth rate',
      'The missing piece': 'From expected payoff to price',
    },
    swaps: [
      ['as in topic 2.4', 'as in the lesson “Mixed Distributions”'],

      [
        'The Black–Scholes course, topic 10.4, proves it.',
        'The course “Option Pricing and the Black–Scholes Model” proves it.',
      ],
    ],
    summary: [
      t`$\E[\max(S_T-K,0)]=\E[S_T]\,N(d_1)-K\,N(d_2)$, with $d_1=d_2+\sigma\sqrt T$.`,
      t`$N(d_2)$ is the probability that the call pays.`,
      t`The expected payoff depends on $\mu$. The price does not, because the option can be hedged.`,
    ],
    checks: [
      q(
        t`What does $N(d_2)$ stand for in this formula?`,
        [t`$P(S_T>K)$`, t`$\E[S_T]$`, 'The price of the call'],
        t`The call pays when $Z>-d_2$, which has probability $N(d_2)$.`,
      ),
      q(
        t`$d_2=0.1$, $\sigma=20\%$ and $T=1$. What is $d_1$?`,
        ['0.3', '0.1', '−0.1', '0.14'],
        t`$d_1=d_2+\sigma\sqrt T=0.1+0.2$.`,
      ),
      q(
        t`Two investors disagree about $\mu$. What does that mean for the Black–Scholes price of the call?`,
        [
          'Nothing, the price does not depend on it',
          'The more optimistic one computes a higher price',
          'No price exists',
        ],
        t`The option can be hedged, so the interest rate takes the place of $\mu$.`,
      ),
    ],
  },
};

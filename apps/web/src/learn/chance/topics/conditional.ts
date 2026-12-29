/** 1.4 Conditional probability: updating on news, independence, and splitting into cases. */
import type { Section } from '../../course/types';

const t = String.raw;

const given: Section = {
  id: 'given',
  title: 'What news does to a chance',
  plain:
    'When you learn that something happened, the outcomes that did not fit are gone. You keep the rest and scale them up so they add to one again. That is all conditioning is.',
  sources: [{ id: 'pishro-nik', at: '1.4.0' }],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Roll a die. The chance of a $6$ is $\tfrac16$. Now someone peeks and says “it is even”. Only $2$, $4$ and $6$ are left, still equally likely, so the chance of a $6$ is now $\tfrac13$.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Conditional probability',
      lines: [
        t`If $P(B)>0$, the probability of $A$ given $B$ is`,
        { tex: t`P(A\mid B)=\frac{P(A\cap B)}{P(B)}` },
        t`The top keeps the part of $A$ that survives the news. Dividing by $P(B)$ makes the survivors add to one.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`With $B$ held fixed, $P(\,\cdot\mid B)$ obeys all three axioms. So every rule from topic 1.2 still works: $P(A^c\mid B)=1-P(A\mid B)$, and so on. Changing what stands behind the bar is another matter. $P(A\mid B)+P(A\mid B^c)$ has no reason to be $1$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: two dice, one clue',
      ask: [
        t`Two dice are rolled. Find the chance that the total is $8$ or more, given (a) the first shows $5$, and (b) at least one shows $5$.`,
      ],
      work: [
        t`(a) The second must be $3,4,5$ or $6$: $\tfrac46=\tfrac23$.`,
        t`(b) $11$ rolls contain a $5$. Of these the total is at least $8$ with $(5,3),(5,4),(5,5),(5,6)$ and $(3,5),(4,5),(6,5)$: $7$ rolls. The chance is $\tfrac7{11}\approx0.64$.`,
        'Two clues that sound alike give different answers. Always write down which outcomes the news removes.',
      ],
    },
    { kind: 'head', title: 'The chain rule' },
    {
      kind: 'derive',
      id: 'chain',
      title: 'Multiply along the way',
      steps: [
        {
          say: 'Multiply the definition out. The chance of both is the chance of the first times the chance of the second given the first.',
          tex: t`P(A\cap B)=P(A)\,P(B\mid A)`,
        },
        {
          say: t`Do it again with a third event. Treat $A\cap B$ as what you already know.`,
          tex: t`P(A\cap B\cap C)=P(A)\,P(B\mid A)\,P(C\mid A\cap B)`,
          ask: {
            prompt: 'What is the last factor?',
            options: [
              { tex: t`P(C\mid A\cap B)` },
              {
                tex: t`P(C\mid B)`,
                no: t`By then you know both $A$ and $B$. You may drop $A$ only if it no longer matters, which is the Markov property of part 6.`,
              },
              { tex: t`P(C)`, no: 'That ignores everything that has happened so far.' },
            ],
          },
        },
        {
          say: 'Use it on three aces drawn from a deck, one after another.',
          tex: t`\frac4{52}\cdot\frac3{51}\cdot\frac2{50}=\frac1{5525}`,
          ask: {
            prompt: 'You have drawn two aces. What is the chance that the third card is an ace?',
            options: [
              { tex: t`\tfrac2{50}` },
              {
                tex: t`\tfrac4{52}`,
                no: 'That is right for the first card only. Two aces and two cards are gone.',
              },
              { tex: t`\tfrac2{52}`, no: 'Two cards have left the deck, so 50 remain.' },
            ],
          },
        },
      ],
    },
    {
      kind: 'result',
      title: 'Chain rule',
      lines: [
        {
          tex: t`\begin{aligned}P(A_1\cap\cdots\cap A_n)=\;&P(A_1)\,P(A_2\mid A_1)\\&\cdots P(A_n\mid A_1\cap\cdots\cap A_{n-1})\end{aligned}`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: surviving',
      ask: [
        t`A firm defaults in its first year with probability $2\%$. If it survives, the chance for the second year is $3\%$, and for the third, if it survives that too, $5\%$. What is the chance that it lives through all three? That it fails in the third year?`,
      ],
      work: [
        t`Lives: $0.98\times0.97\times0.95=0.903$.`,
        t`Fails in year three: $0.98\times0.97\times0.05=0.0475$. The $5\%$ is given survival. The plain chance is lower, because the firm must get there first. In credit these are called the conditional and unconditional default rates, and mixing them up is a common mistake.`,
      ],
    },
    { kind: 'widget', id: 'given-grid' },
  ],
  problems: [
    {
      ask: [
        t`$P(A)=0.4$, $P(B)=0.5$ and $P(A\cap B)=0.3$. Find $P(A\mid B)$, $P(B\mid A)$ and $P(A\mid B^c)$.`,
      ],
      work: [
        { tex: t`P(A\mid B)=\tfrac{0.3}{0.5}=0.6,\qquad P(B\mid A)=\tfrac{0.3}{0.4}=0.75` },
        t`$P(A\cap B^c)=0.4-0.3=0.1$, so $P(A\mid B^c)=\tfrac{0.1}{0.5}=0.2$.`,
      ],
    },
    {
      ask: [
        'Five cards are dealt. What is the chance that they are all hearts? Use the chain rule.',
      ],
      work: [
        {
          tex: t`\frac{13}{52}\cdot\frac{12}{51}\cdot\frac{11}{50}\cdot\frac{10}{49}\cdot\frac9{48}\approx0.000495`,
        },
        t`Times four suits gives the flush from topic 1.3.`,
      ],
    },
    {
      ask: [
        'An urn has 6 white and 4 black balls. Three are drawn without putting back. What is the chance that the third is black?',
      ],
      hint: 'You could add up four cases. Or imagine the balls already lying in a row.',
      work: [
        t`$\tfrac4{10}$. Lay the balls out in random order. The third place is no different from the first. Knowing nothing about the first two draws, the chance has not moved.`,
      ],
    },
    {
      ask: [
        t`The time until the next trade is above $x$ seconds with probability $e^{-x/10}$. You have waited $20$ seconds. What is the chance that you wait at least $10$ more?`,
      ],
      work: [
        { tex: t`P(T>30\mid T>20)=\frac{e^{-3}}{e^{-2}}=e^{-1}\approx0.37` },
        t`That equals $P(T>10)$. The wait does not remember how long you have been there. Topic 2.5 shows that no other continuous wait does this.`,
      ],
    },
    {
      ask: [t`Show that if $P(A\mid B)>P(A)$ then $P(B\mid A)>P(B)$.`],
      work: [
        t`Both say the same thing: $P(A\cap B)>P(A)P(B)$. Divide by $P(B)$ to get one, by $P(A)$ to get the other. If $B$ makes $A$ more likely, then $A$ makes $B$ more likely. Which one causes which is not something these numbers can tell.`,
      ],
    },
  ],
};

const independence: Section = {
  id: 'independence',
  title: 'Independence',
  plain:
    'Two events are independent if news of one tells you nothing about the other. Then chances multiply. It is the most useful assumption in finance, and the most dangerous.',
  sources: [{ id: 'pishro-nik', at: '1.4.1, 1.4.4' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Independent events',
      lines: [
        t`$A$ and $B$ are independent if`,
        { tex: t`P(A\cap B)=P(A)\,P(B)` },
        t`If $P(B)>0$ this is the same as $P(A\mid B)=P(A)$. The product form also covers events with probability zero, and it treats $A$ and $B$ alike.`,
      ],
    },
    {
      kind: 'care',
      title: 'Independent is not disjoint',
      lines: [
        t`Disjoint events are as dependent as can be. If $A$ and $B$ cannot happen together, then seeing $A$ rules $B$ out. Independence cannot be read off a drawing of two circles. It is about sizes, not shapes.`,
      ],
    },
    {
      kind: 'derive',
      id: 'complement',
      title: 'Not happening is independent too',
      steps: [
        {
          say: t`Let $A$ and $B$ be independent. Is $A$ independent of “not $B$”? Cut $A$ in two.`,
          tex: t`P(A\cap B^c)=P(A)-P(A\cap B)`,
        },
        {
          say: 'Use independence on the last term.',
          tex: t`=P(A)-P(A)P(B)`,
          ask: {
            prompt: t`What does independence let you write for $P(A\cap B)$?`,
            options: [
              { tex: t`P(A)P(B)` },
              { tex: t`0`, no: 'That would be disjoint, which is quite another thing.' },
              {
                tex: t`P(A)+P(B)`,
                no: 'Adding is for “or” with disjoint events. “And” with independent events multiplies.',
              },
            ],
          },
        },
        {
          say: 'Take out the common factor, and there it is.',
          tex: t`=P(A)\,(1-P(B))=P(A)\,P(B^c)`,
        },
      ],
    },
    { kind: 'head', title: 'At least one' },
    {
      kind: 'result',
      title: 'At least one of many',
      lines: [
        t`If $A_1,\dots,A_n$ are independent then`,
        { tex: t`P(\text{at least one})=1-\prod_{i=1}^n(1-P(A_i))` },
        t`With $n$ equal chances $p$ this is $1-(1-p)^n$, close to $1-e^{-np}$ when $p$ is small.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: testing twenty strategies',
      ask: [
        t`A useless strategy looks good in a back-test $5\%$ of the time. You test $20$ useless ones, each independent of the others. What is the chance that at least one looks good?`,
      ],
      work: [
        { tex: t`1-0.95^{20}\approx${(1 - 0.95 ** 20).toFixed(2)}` },
        'So a good-looking back-test proves little unless you say how many you tried. We come back to this in topics 5.4 and 14.11.',
      ],
    },
    { kind: 'head', title: 'More than two' },
    {
      kind: 'definition',
      term: 'Independence of several events',
      lines: [
        t`$A$, $B$ and $C$ are independent if each pair multiplies and also $P(A\cap B\cap C)=P(A)P(B)P(C)$. For $n$ events every choice of two or more of them must multiply.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: pairs are not enough',
      ask: [
        t`Toss two fair coins. $A$: the first is heads. $B$: the second is heads. $C$: the two agree. Are they independent?`,
      ],
      work: [
        t`Each has probability $\tfrac12$. Each pair happens only on one outcome of four, so $\tfrac14=\tfrac12\cdot\tfrac12$ and every pair is independent.`,
        t`But all three happen on HH, with probability $\tfrac14$, not $\tfrac18$. Any two decide the third. So they are pairwise independent and not independent. A portfolio checked two positions at a time can hide the same trap.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Conditional independence',
      lines: [
        t`$A$ and $B$ are independent given $C$ if $P(A\cap B\mid C)=P(A\mid C)\,P(B\mid C)$. Neither kind of independence implies the other.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: two loans and one economy',
      ask: [
        t`In a good year (probability $0.9$) each loan defaults with probability $0.01$. In a bad year it is $0.20$. Given the kind of year, the two loans are independent. What is the chance that both default?`,
      ],
      work: [
        { tex: t`P(D_1)=0.9(0.01)+0.1(0.20)=0.029` },
        { tex: t`P(D_1\cap D_2)=0.9(0.01)^2+0.1(0.20)^2=0.00409` },
        t`Treating the loans as independent would give $0.029^2=0.00084$, almost five times too small. They share the year. This gap, across thousands of mortgages, is a large part of the story of 2008.`,
      ],
    },
    { kind: 'widget', id: 'common-cause' },
  ],
  problems: [
    {
      ask: [
        t`Three independent systems each work with probability $0.9$. What is the chance that all work? That at least one works? That at least two work?`,
      ],
      work: [
        t`All: $0.9^3=0.729$. At least one: $1-0.1^3=0.999$. At least two: $3(0.9)^2(0.1)+0.729=0.972$.`,
      ],
    },
    {
      ask: [
        t`A die is rolled. $A$ is “even” and $B$ is “at most $4$”. Are they independent? What if $B$ is “at most $3$”?`,
      ],
      work: [
        t`At most $4$: $P(A\cap B)=P\{2,4\}=\tfrac13$, and $\tfrac12\cdot\tfrac23=\tfrac13$. Independent.`,
        t`At most $3$: $P\{2\}=\tfrac16$, but $\tfrac12\cdot\tfrac12=\tfrac14$. Not independent.`,
      ],
    },
    {
      ask: ['How many times must you roll a die for a better than even chance of at least one 6?'],
      work: [
        t`$1-(5/6)^n>\tfrac12$. For $n=3$ it is $0.42$, for $n=4$ it is $0.518$. So four.`,
        t`Rolling two dice $24$ times for a double six gives $1-(35/36)^{24}=0.491$. The Chevalier de Méré lost money on that difference, and his questions helped to start this whole subject.`,
      ],
    },
    {
      ask: [t`Can an event be independent of itself?`],
      work: [
        t`It needs $P(A)=P(A)^2$, so $P(A)=0$ or $1$. Only events that are certain or impossible tell you nothing when they happen.`,
      ],
    },
    {
      ask: [
        t`In the two loans example, the first loan has just defaulted. What is the chance that the second does?`,
      ],
      work: [
        { tex: t`P(D_2\mid D_1)=\frac{0.00409}{0.029}\approx0.141` },
        t`It was $0.029$ before. The first default does not cause the second. It tells you what kind of year this is.`,
      ],
    },
  ],
};

const total: Section = {
  id: 'total',
  title: 'Splitting into cases',
  plain:
    'If a chance is hard to find, split the world into cases where it is easy. Then average the easy answers, giving each case the weight it deserves.',
  sources: [{ id: 'pishro-nik', at: '1.4.2' }],
  blocks: [
    {
      kind: 'derive',
      id: 'total',
      title: 'The law of total probability',
      steps: [
        {
          say: t`Let $B_1,\dots,B_n$ be a partition: exactly one of them happens. They cut $A$ into pieces.`,
          tex: t`A=(A\cap B_1)\cup\cdots\cup(A\cap B_n)`,
        },
        {
          say: 'The pieces are disjoint, so their chances add.',
          tex: t`P(A)=\sum_{i=1}^nP(A\cap B_i)`,
        },
        {
          say: 'Write each piece with the chain rule.',
          tex: t`P(A)=\sum_{i=1}^nP(A\mid B_i)\,P(B_i)`,
          ask: {
            prompt: t`How do you write $P(A\cap B_i)$ with the case first?`,
            options: [
              { tex: t`P(A\mid B_i)\,P(B_i)` },
              {
                tex: t`P(A)\,P(B_i)`,
                no: t`That needs $A$ to be independent of the case. Then splitting would be no use.`,
              },
              {
                tex: t`P(A\mid B_i)`,
                no: t`That is the answer inside the case. You still have to weigh it by how likely the case is.`,
              },
            ],
          },
        },
      ],
    },
    {
      kind: 'result',
      title: 'Total probability',
      lines: [
        { tex: t`P(A)=\sum_iP(A\mid B_i)\,P(B_i)` },
        t`It is a weighted average of the $P(A\mid B_i)$, so it always lies between the smallest and the largest of them. Use that as a check.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: three regimes',
      ask: [
        t`A market is calm $70\%$ of days, active $25\%$ and stormy $5\%$. The chance of a fall of more than $3\%$ is $0.1\%$, $2\%$ and $25\%$ in turn. How often do such falls come?`,
      ],
      work: [
        { tex: t`0.70(0.001)+0.25(0.02)+0.05(0.25)=0.0182` },
        t`About once in $55$ days. More than two thirds of the total comes from the stormy days, though they are only one day in twenty.`,
      ],
    },
    { kind: 'widget', id: 'regimes' },
    { kind: 'head', title: 'Choosing the right cases' },
    {
      kind: 'text',
      lines: [
        'The skill is in the choice. Ask: what do I wish I knew? Then condition on it. Often it is the first step, the last step, or a hidden kind.',
      ],
    },
    {
      kind: 'example',
      title: 'Example: the ace on top',
      ask: [
        'A card is taken out of a full deck and put aside, unseen. What is the chance that the next card is an ace?',
      ],
      work: [
        t`Condition on the hidden card:`,
        {
          tex: t`\frac4{52}\cdot\frac3{51}+\frac{48}{52}\cdot\frac4{51}=\frac{204}{2652}=\frac1{13}`,
        },
        'The same as before. A card you did not see carries no news.',
      ],
    },
    {
      kind: 'example',
      title: 'Example: an even number of heads',
      ask: [
        t`A coin lands heads with probability $p$. What is the chance $e_n$ of an even number of heads in $n$ tosses?`,
      ],
      work: [
        t`Condition on the last toss. Tails keeps the count even, heads needs it to have been odd:`,
        { tex: t`e_n=(1-p)\,e_{n-1}+p\,(1-e_{n-1})` },
        t`With $d_n=e_n-\tfrac12$ this is $d_n=(1-2p)\,d_{n-1}$ and $d_0=\tfrac12$, so`,
        { tex: t`e_n=\tfrac12+\tfrac12(1-2p)^n` },
        'If the coin is fair it is one half from the first toss on. If not, it gets there fast. Topic 1.6 makes a method out of this.',
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$60\%$ of orders go to venue X, which fills $90\%$ of them. The rest go to venue Y, which fills $70\%$. What share of orders is filled?`,
      ],
      work: [t`$0.6\times0.9+0.4\times0.7=0.82$.`],
    },
    {
      ask: [
        'Bag 1 has 3 red and 1 blue ball. Bag 2 has 1 red and 3 blue. You move one random ball from bag 1 to bag 2, then draw from bag 2. What is the chance of red?',
      ],
      work: [{ tex: t`\frac34\cdot\frac25+\frac14\cdot\frac15=\frac7{20}` }],
    },
    {
      ask: [
        'You toss a fair coin. On heads you roll one die, on tails you roll two and add them. What is the chance of a 6?',
      ],
      work: [{ tex: t`\frac12\cdot\frac16+\frac12\cdot\frac5{36}=\frac{11}{72}\approx0.153` }],
    },
    {
      ask: [
        t`People do not like to admit that they broke a trading rule. Each one tosses a coin in private. On heads they say “yes”, on tails they tell the truth. In a survey $58\%$ say “yes”. What share broke the rule?`,
      ],
      hint: t`Let $q$ be that share and split on the coin.`,
      work: [
        { tex: t`0.58=\tfrac12\cdot1+\tfrac12q\;\Rightarrow\;q=0.16` },
        'Nobody’s answer gives them away, yet the group is measured. This is called randomised response.',
      ],
    },
    {
      ask: [
        '100 people board a plane with 100 seats. The first has lost their ticket and sits anywhere at random. Each later person takes their own seat if it is free, or a random free one if not. What is the chance that the last person gets their own seat?',
      ],
      hint: 'Think only about two seats: the first person’s and the last person’s.',
      work: [
        t`As long as neither of those two seats is taken, the question stays open. Someone who must choose at random is as likely to pick one as the other, and as soon as one goes, all is decided: if the first person’s seat is taken, everyone after sits right. When the last person boards, exactly one of the two is left.`,
        t`By symmetry the chance is $\tfrac12$. It does not depend on the number of seats.`,
      ],
    },
  ],
};

export const CONDITIONAL: readonly Section[] = [given, independence, total];

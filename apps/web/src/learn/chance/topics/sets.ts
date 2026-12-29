/** 1.1 Sets and outcomes: experiments, the algebra of events, and sizes, finite or not. */
import type { Section } from '../../course/types';

const t = String.raw;

const experiments: Section = {
  id: 'experiments',
  title: 'Outcomes and events',
  plain:
    'Before you can say how likely something is, you must say what could happen. List every outcome once. Then any question about chance becomes a question about a group of outcomes.',
  sources: [{ id: 'pishro-nik', at: '1.3.1' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Experiment, outcome, sample space',
      lines: [
        t`A random experiment is anything you can repeat whose result you cannot know in advance. Each possible result is an outcome. The set of all outcomes is the sample space, written $S$.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        'Outcomes must not overlap, and nothing may be left out. When the experiment runs, exactly one outcome happens.',
      ],
    },
    {
      kind: 'table',
      head: ['Experiment', 'Sample space', 'Size'],
      rows: [
        ['Toss a coin', t`$\{H,T\}$`, '2'],
        ['Roll a die', t`$\{1,2,3,4,5,6\}$`, '6'],
        ['Toss a coin twice', t`$\{HH,HT,TH,TT\}$`, '4'],
        ['Count trades in the next minute', t`$\{0,1,2,3,\dots\}$`, 'endless, but countable'],
        ['Time until the next trade', t`$[0,\infty)$`, 'endless, not countable'],
      ],
    },
    {
      kind: 'definition',
      term: 'Event',
      lines: [
        t`An event is a set of outcomes, so it is a part of $S$. We say the event $A$ happens if the outcome that occurs is in $A$. The whole space $S$ always happens. The empty set $\varnothing$ never does.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: three days in the market',
      ask: [
        'Each day a share ends up (U) or down (D). Write the sample space for three days, and the event “up on at least two days”.',
      ],
      work: [
        { tex: t`\begin{aligned}S=\{&UUU,UUD,UDU,DUU,\\&UDD,DUD,DDU,DDD\}\end{aligned}` },
        { tex: t`A=\{UUU,UUD,UDU,DUU\}` },
        t`$S$ has $2\times2\times2=8$ outcomes and $A$ has $4$. Order matters: UUD and UDU are different histories.`,
      ],
    },
    { kind: 'head', title: 'Choose the space that fits the question' },
    {
      kind: 'text',
      lines: [
        t`The same experiment can have several honest sample spaces. For two dice you could list the ordered pairs, or only the total. Both cover everything without overlap. But the $36$ ordered pairs are equally likely and the $11$ totals are not.`,
        'So pick the finer space when in doubt. You can always group fine outcomes into coarse ones. You cannot split a coarse outcome back apart.',
      ],
    },
    {
      kind: 'derive',
      id: 'pairs',
      title: 'Why a total of 7 beats a total of 12',
      steps: [
        {
          say: 'Roll a red die and a blue die, and write the result as a pair.',
          tex: t`S=\{(r,b):\;r,b\in\{1,\dots,6\}\}`,
        },
        {
          say: 'Count the outcomes in the space.',
          tex: t`|S|=6\times6=36`,
          ask: {
            prompt: 'How many outcomes does the space of ordered pairs have?',
            options: [
              { tex: t`6\times6=36` },
              {
                tex: t`6+6=12`,
                no: 'For each of the six red results there are six blue ones. That multiplies.',
              },
              {
                tex: t`21`,
                no: t`That counts unordered pairs, where $(2,5)$ and $(5,2)$ are the same. The dice have different colours, so they differ.`,
              },
            ],
          },
        },
        {
          say: 'List the pairs that add up to 7.',
          tex: t`\{(1,6),(2,5),(3,4),(4,3),(5,2),(6,1)\}`,
          ask: {
            prompt: 'How many pairs give a total of 7?',
            options: [
              { tex: '6' },
              {
                tex: '3',
                no: t`You may have counted $\{1,6\}$, $\{2,5\}$ and $\{3,4\}$ once each. Each can happen in two orders.`,
              },
              {
                tex: '7',
                no: 'The red die fixes the blue one, and the red die has only six faces.',
              },
            ],
          },
        },
        {
          say: 'Only one pair adds up to 12. With 36 equally likely pairs, 7 has six chances and 12 has one.',
          tex: t`\{(6,6)\}`,
          why: 'If you had used the 11 totals as outcomes and called them equally likely, you would have made 7 and 12 equal. That is the most common mistake in beginner probability.',
        },
      ],
    },
    { kind: 'widget', id: 'dice-events' },
  ],
  problems: [
    {
      ask: ['You toss a coin until the first head. Write the sample space.'],
      work: [
        { tex: t`S=\{H,\,TH,\,TTH,\,TTTH,\dots\}` },
        t`It never ends, but you can number the outcomes: first, second, third. If you allow “no head ever”, add one more outcome $TTT\cdots$. We will see that its probability is zero.`,
      ],
    },
    {
      ask: [
        'A bag holds one red, one blue and one green ball. You draw two, one after the other, without putting the first back. Write the sample space, and the event “green is drawn”.',
      ],
      work: [
        { tex: t`S=\{RB,RG,BR,BG,GR,GB\}` },
        { tex: t`G=\{RG,BG,GR,GB\}` },
        t`So $4$ of the $6$ outcomes contain green.`,
      ],
    },
    {
      ask: [
        'An order in the market can be filled, part filled or cancelled. Two orders are sent. How many outcomes are there, and in how many is at least one order filled?',
      ],
      hint: 'Count the outcomes where neither is filled.',
      work: [
        t`There are $3\times3=9$ outcomes. Neither is filled in $2\times2=4$ of them, so at least one is filled in $9-4=5$.`,
      ],
    },
    {
      ask: [
        'A friend says: “A family has two children. There can be two boys, two girls or one of each, so the chance of one of each is 1/3.” What is wrong?',
      ],
      work: [
        t`The three cases do cover everything, but they are not equally likely. Write the children in order of birth: $\{BB,BG,GB,GG\}$. If the four are equally likely, one of each has $2$ of the $4$, which is $\tfrac12$.`,
      ],
    },
    {
      ask: [t`A sample space has $n$ outcomes. How many different events are there?`],
      hint: 'Build an event by deciding, for each outcome, whether it is in or out.',
      work: [
        { tex: t`\underbrace{2\times2\times\cdots\times2}_{n}=2^n` },
        t`One die already has $2^6=64$ events. The count includes $\varnothing$ and $S$.`,
      ],
    },
  ],
};

const algebra: Section = {
  id: 'sets',
  title: 'The algebra of events',
  plain:
    'Words like “or”, “and” and “not” are things you can do to groups of outcomes. Once you can move between the words and the groups, hard questions turn into easy ones.',
  sources: [{ id: 'pishro-nik', at: '1.2.1, 1.2.2' }],
  blocks: [
    {
      kind: 'table',
      head: ['In words', 'In symbols', 'Which outcomes'],
      rows: [
        [t`$A$ or $B$ (or both)`, t`$A\cup B$`, 'in at least one of them'],
        [t`$A$ and $B$`, t`$A\cap B$`, 'in both'],
        [t`not $A$`, t`$A^c$`, t`in $S$ but not in $A$`],
        [t`$A$ but not $B$`, t`$A\setminus B=A\cap B^c$`, t`in $A$ and outside $B$`],
        [t`if $A$ then $B$`, t`$A\subset B$`, t`every outcome of $A$ is in $B$`],
      ],
    },
    {
      kind: 'definition',
      term: 'Disjoint events and partitions',
      lines: [
        t`Two events are disjoint if they cannot happen together: $A\cap B=\varnothing$. A partition of $S$ is a list of events, no two overlapping, that together make up all of $S$. Exactly one of them always happens.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`A partition is a way to split a problem into cases. $A$ and $A^c$ are the simplest one. We will lean on this again and again.`,
      ],
    },
    { kind: 'widget', id: 'dice-algebra' },
    { kind: 'head', title: 'De Morgan’s laws' },
    {
      kind: 'text',
      lines: [
        'How do you say “not (A or B)”? If neither happens, then A does not happen and B does not happen. The “or” turned into an “and”.',
      ],
    },
    {
      kind: 'result',
      title: 'De Morgan’s laws',
      lines: [
        { tex: t`(A\cup B)^c=A^c\cap B^c\qquad (A\cap B)^c=A^c\cup B^c` },
        'They hold for any number of events, even endlessly many.',
      ],
    },
    {
      kind: 'derive',
      id: 'de-morgan',
      title: 'Prove the first law',
      steps: [
        {
          say: t`Two sets are equal if they have the same outcomes. So take any outcome $x$ and ask when it is on the left.`,
          tex: t`x\in(A\cup B)^c\iff x\notin A\cup B`,
        },
        {
          say: t`$A\cup B$ holds everything in at least one of the two. To be outside it, $x$ must miss both.`,
          tex: t`x\notin A\cup B\iff x\notin A\ \text{and}\ x\notin B`,
          ask: {
            prompt: t`When is $x$ outside $A\cup B$?`,
            options: [
              { tex: t`x\notin A\ \text{and}\ x\notin B` },
              {
                tex: t`x\notin A\ \text{or}\ x\notin B`,
                no: t`Take $x$ in $A$ but not in $B$. It passes this test, yet it is inside $A\cup B$.`,
              },
              {
                tex: t`x\notin A\cap B`,
                no: t`That only says $x$ is not in both. It could still be in one.`,
              },
            ],
          },
        },
        {
          say: 'Read that back in symbols.',
          tex: t`x\in A^c\ \text{and}\ x\in B^c\iff x\in A^c\cap B^c`,
        },
        {
          say: t`The second law follows by using the first on $A^c$ and $B^c$, then taking “not” of both sides.`,
          tex: t`(A^c\cup B^c)^c=A\cap B\;\Rightarrow\;A^c\cup B^c=(A\cap B)^c`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: “at least one”',
      ask: [
        t`A desk has $n$ alarms. $A_i$ is the event that alarm $i$ rings. Write “at least one rings” and its opposite.`,
      ],
      work: [
        { tex: t`\Big(\bigcup_{i=1}^{n}A_i\Big)^c=\bigcap_{i=1}^{n}A_i^c` },
        'The opposite of “at least one rings” is “none rings”. The opposite is often much easier to count, because it is one case instead of many. This is the most useful trick in this part.',
      ],
    },
    {
      kind: 'result',
      title: 'The distributive laws',
      lines: [
        { tex: t`A\cap(B\cup C)=(A\cap B)\cup(A\cap C)` },
        { tex: t`A\cup(B\cap C)=(A\cup B)\cap(A\cup C)` },
        t`The first is the one to remember. It cuts $A$ into pieces. If $B_1,B_2,\dots$ is a partition, then the pieces $A\cap B_i$ never overlap and together make $A$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Write in symbols, using $A$, $B$ and $C$: (a) all three happen; (b) none happens; (c) exactly one happens.`,
      ],
      work: [
        t`(a) $A\cap B\cap C$. (b) $A^c\cap B^c\cap C^c$, which is $(A\cup B\cup C)^c$. (c) Exactly one is a choice between three cases that do not overlap:`,
        {
          tex: t`(A\cap B^c\cap C^c)\cup(A^c\cap B\cap C^c)\cup(A^c\cap B^c\cap C)`,
        },
      ],
    },
    {
      ask: [
        t`Roll a die. Let $A$ be “even” and $B$ be “more than 3”. Find $A\cup B$, $A\cap B$, $A\setminus B$ and $(A\cup B)^c$.`,
      ],
      work: [
        t`$A=\{2,4,6\}$ and $B=\{4,5,6\}$. So`,
        {
          tex: t`A\cup B=\{2,4,5,6\},\quad A\cap B=\{4,6\},\quad A\setminus B=\{2\},\quad (A\cup B)^c=\{1,3\}`,
        },
        t`Check the last with De Morgan: $A^c\cap B^c=\{1,3,5\}\cap\{1,2,3\}=\{1,3\}$.`,
      ],
    },
    {
      ask: [t`Simplify $(A\cap B)\cup(A\cap B^c)$, and say in words what it means.`],
      hint: 'Use the first distributive law backwards.',
      work: [
        { tex: t`(A\cap B)\cup(A\cap B^c)=A\cap(B\cup B^c)=A\cap S=A` },
        t`Whenever $A$ happens, either $B$ happens too or it does not. This is splitting $A$ into cases.`,
      ],
    },
    {
      ask: [
        'A trade needs two approvals, or one approval from the head of desk. What must be true for it to be blocked?',
      ],
      hint: t`Let $A_1,A_2$ be the two approvals and $H$ the head’s. Write “allowed” first.`,
      work: [
        { tex: t`\text{allowed}=(A_1\cap A_2)\cup H` },
        { tex: t`\text{blocked}=(A_1\cap A_2)^c\cap H^c=(A_1^c\cup A_2^c)\cap H^c` },
        'At least one of the two says no, and the head says no as well.',
      ],
    },
    {
      ask: [t`Show that $A\subset B$ exactly when $B^c\subset A^c$.`],
      work: [
        t`Suppose $A\subset B$ and take $x\notin B$. If $x$ were in $A$ it would be in $B$, which it is not. So $x\notin A$. That gives $B^c\subset A^c$.`,
        t`For the other direction, use the same argument on $B^c$ and $A^c$. In words: “every crash is a bad day” says the same as “a day that is not bad is not a crash”.`,
      ],
    },
  ],
};

const sizes: Section = {
  id: 'sizes',
  title: 'Sizes, finite and endless',
  plain:
    'To count “A or B”, add the two and take away what you counted twice. And some endless sets are bigger than others, which is why a clock and a counter need different kinds of probability.',
  sources: [{ id: 'pishro-nik', at: '1.2.2, 1.2.3' }],
  blocks: [
    {
      kind: 'text',
      lines: [t`Write $|A|$ for the number of outcomes in a finite set $A$.`],
    },
    {
      kind: 'derive',
      id: 'incl-excl',
      title: 'Counting “A or B”',
      steps: [
        {
          say: t`Cut $A\cup B$ into three pieces that do not overlap.`,
          tex: t`|A\cup B|=|A\setminus B|+|A\cap B|+|B\setminus A|`,
        },
        {
          say: t`$A$ is made of two of those pieces, and so is $B$.`,
          tex: t`|A|+|B|=|A\setminus B|+2\,|A\cap B|+|B\setminus A|`,
          ask: {
            prompt: t`If you add $|A|+|B|$, how often does each piece count?`,
            options: [
              { tex: t`|A\setminus B|+2\,|A\cap B|+|B\setminus A|` },
              {
                tex: t`|A\setminus B|+|A\cap B|+|B\setminus A|`,
                no: t`The middle piece belongs to $A$ and also to $B$, so adding both counts it twice.`,
              },
              {
                tex: t`2\,|A\setminus B|+|A\cap B|+2\,|B\setminus A|`,
                no: 'It is the shared piece that counts twice, not the outer ones.',
              },
            ],
          },
        },
        {
          say: 'So the plain sum is too big by exactly one copy of the overlap.',
          tex: t`|A\cup B|=|A|+|B|-|A\cap B|`,
        },
        {
          say: t`For three sets, use this on $A$ and $B\cup C$. Pairs are taken away once too often in the middle, so the triple overlap comes back.`,
          tex: t`\begin{aligned}|A\cup B\cup C|&=|A|+|B|+|C|\\&\quad-|A\cap B|-|A\cap C|-|B\cap C|\\&\quad+|A\cap B\cap C|\end{aligned}`,
          why: t`$|A\cup(B\cup C)|=|A|+|B\cup C|-|A\cap(B\cup C)|$. By the distributive law the last set is $(A\cap B)\cup(A\cap C)$, whose own overlap is $A\cap B\cap C$. Expand both unions and collect.`,
          ask: {
            prompt: 'With three sets, what do you do with the part that lies in all three?',
            options: [
              { tex: t`\text{add it once: }+|A\cap B\cap C|` },
              {
                tex: t`\text{take it away: }-|A\cap B\cap C|`,
                no: t`It is added $3$ times by the single sets and removed $3$ times by the pairs. That leaves $0$, so it must be added back.`,
              },
              {
                tex: t`\text{nothing: it is already right}`,
                no: t`Count it: $+3$ from the singles and $-3$ from the pairs is $0$. It should be $1$.`,
              },
            ],
          },
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a trading floor',
      ask: [
        'Of 100 traders, 60 trade shares, 45 trade options and 25 trade both. How many trade neither?',
      ],
      work: [
        { tex: t`|A\cup B|=60+45-25=80` },
        t`So $100-80=20$ trade neither. Note that $60+45=105$ is more than everyone in the room, which is the warning sign that some were counted twice.`,
      ],
    },
    { kind: 'head', title: 'Endless sets' },
    {
      kind: 'definition',
      term: 'Countable and uncountable',
      lines: [
        t`A set is countable if you can write its members in a list, first, second, third and so on, so that each one turns up at some finite place. Otherwise it is uncountable.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`The whole numbers are countable: $0,1,-1,2,-2,3,\dots$ Nobody is left out. The fractions are countable too, although there are endlessly many between any two of them. List them by the size of top plus bottom, and skip repeats.`,
        t`The real numbers between $0$ and $1$ are not. No list can hold them all.`,
      ],
    },
    {
      kind: 'derive',
      id: 'cantor',
      title: 'Cantor’s argument',
      steps: [
        {
          say: t`Suppose someone hands you a complete list of the numbers in $(0,1)$, written as decimals. Let $d_{n,k}$ be digit $k$ of number $n$.`,
          tex: t`x_1=0.d_{1,1}d_{1,2}d_{1,3}\dots\qquad x_2=0.d_{2,1}d_{2,2}d_{2,3}\dots`,
        },
        {
          say: t`Build a new number $y$ that differs from the first number in its first digit, from the second in its second digit, and so on.`,
          tex: t`y_k=\begin{cases}5&d_{k,k}\ne5\\6&d_{k,k}=5\end{cases}`,
          ask: {
            prompt: t`Which digit of $y$ should you set so that $y\ne x_k$?`,
            options: [
              { tex: t`\text{digit }k,\ \text{different from }d_{k,k}` },
              {
                tex: t`\text{digit }1,\ \text{different from }d_{k,1}`,
                no: t`You have only one first digit to choose, and endlessly many numbers to avoid.`,
              },
              {
                tex: t`\text{every digit, different from all of row }k`,
                no: t`One different digit is already enough, and you need the other digits for the other rows.`,
              },
            ],
          },
        },
        {
          say: t`$y$ lies in $(0,1)$ but is not on the list, because it disagrees with every entry somewhere. So the list was not complete after all.`,
          tex: t`y\ne x_k\quad\text{for every }k`,
          why: t`Some numbers have two decimal forms, such as $0.4999\dots=0.5000\dots$. We used only the digits $5$ and $6$, so $y$ has just one form and the argument holds.`,
        },
      ],
    },
    {
      kind: 'care',
      title: 'Why this matters for probability',
      lines: [
        t`In a countable space you can give each outcome its own probability and add them up. In an uncountable one you cannot: almost every single outcome must get probability zero. That is why counts of trades use sums, and waiting times use areas under a curve. We meet the second kind in topic 1.2.`,
      ],
    },
  ],
  problems: [
    {
      ask: ['How many whole numbers from 1 to 1,000 are divisible by 2 or by 5?'],
      work: [
        t`Divisible by 2: $500$. By 5: $200$. By both means divisible by 10: $100$.`,
        { tex: t`500+200-100=600` },
      ],
    },
    {
      ask: ['How many whole numbers from 1 to 1,000 are divisible by none of 2, 3 and 5?'],
      hint: 'Count those divisible by at least one, with three sets.',
      work: [
        t`Singles: $500+333+200=1033$. Pairs (6, 10, 15): $166+100+66=332$. All three (30): $33$.`,
        { tex: t`1033-332+33=734\quad\Rightarrow\quad1000-734=266` },
      ],
    },
    {
      ask: [
        'In a survey 70% of traders drink coffee, 80% drink tea and 90% drink water. What is the smallest possible share that drink all three?',
      ],
      hint: 'Look at those who miss something, and make them overlap as little as possible.',
      work: [
        t`$30\%$ skip coffee, $20\%$ skip tea and $10\%$ skip water. At most $30+20+10=60\%$ skip something, and that happens when these groups do not overlap.`,
        t`So at least $40\%$ drink all three. By De Morgan, “not all three” is “skips at least one”.`,
      ],
    },
    {
      ask: [t`Show that the set of all pairs $(m,n)$ of positive whole numbers is countable.`],
      hint: t`Group them by $m+n$.`,
      work: [
        t`There are only finitely many pairs with a given sum: one with $m+n=2$, two with $m+n=3$, and so on. List the groups one after another:`,
        { tex: t`(1,1);\ (1,2),(2,1);\ (1,3),(2,2),(3,1);\ \dots` },
        t`The pair $(m,n)$ comes after at most $1+2+\cdots+(m+n-1)$ steps, which is finite. So every pair has a place. Reading $(m,n)$ as $m/n$ shows that the positive fractions are countable too.`,
      ],
    },
    {
      ask: ['You toss a coin for ever. Is the set of all possible histories countable?'],
      hint: 'Try Cantor’s argument with heads and tails instead of digits.',
      work: [
        t`No. Given any list of histories, build a new one whose toss $k$ is the opposite of toss $k$ in history $k$. It differs from every history on the list.`,
        'Yet the set of finite histories is countable: list those of length 1, then length 2, and so on. The step from “as long as you like” to “for ever” is where the size changes.',
      ],
    },
  ],
};

export const SETS: readonly Section[] = [experiments, algebra, sizes];

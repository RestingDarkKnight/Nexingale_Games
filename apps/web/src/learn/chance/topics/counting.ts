/** 1.3 Counting: ordered choices, unordered choices, and sharing things out. */
import type { Section } from '../../course/types';
import { birthday, choose } from '../maths';

const t = String.raw;
const n0 = (x: number) => Math.round(x).toLocaleString('en-US').replaceAll(',', '{,}');

const ordered: Section = {
  id: 'ordered',
  title: 'Choices in order',
  plain:
    'When you make choices one after another, multiply the number of options at each step. That single idea counts passwords, orderings and shared birthdays.',
  sources: [{ id: 'pishro-nik', at: '2.1.0 to 2.1.2' }],
  blocks: [
    {
      kind: 'result',
      title: 'The multiplication principle',
      lines: [
        t`If a job is done in $r$ steps, and step $i$ has $n_i$ options whatever you chose before, then the job can be done in $n_1\times n_2\times\cdots\times n_r$ ways.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`The options at step 2 may depend on step 1. Only their number must not. When you deal two cards the second one depends on the first, but there are always $51$ left.`,
      ],
    },
    {
      kind: 'table',
      head: [t`Draw $k$ in order from $n$`, 'Count', t`$n=52,\ k=2$`],
      rows: [
        ['Put each one back', t`$n^k$`, t`$2704$`],
        ['Keep each one out', t`$\dfrac{n!}{(n-k)!}$`, t`$2652$`],
      ],
    },
    {
      kind: 'definition',
      term: 'Factorial and permutation',
      lines: [
        t`$n!=n\times(n-1)\times\cdots\times1$ counts the ways to put $n$ different things in a row. We set $0!=1$: there is one way to arrange nothing. An ordered choice of $k$ different things out of $n$ is a permutation, and there are $n(n-1)\cdots(n-k+1)$ of them.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: three orders, three venues',
      ask: [
        'You have 3 different orders and 5 venues. In how many ways can you send them if (a) a venue may get several orders, and (b) each venue gets at most one?',
      ],
      work: [
        t`(a) Each order has $5$ options: $5^3=125$. (b) $5\times4\times3=60$.`,
        t`If each order picks a venue at random, all three land in different places with probability $\tfrac{60}{125}=0.48$.`,
      ],
    },
    { kind: 'head', title: 'The birthday problem' },
    {
      kind: 'text',
      lines: [
        t`How many people do you need before two of them probably share a birthday? Take $365$ equally likely days and no twins.`,
      ],
    },
    {
      kind: 'derive',
      id: 'birthday',
      title: 'Count the opposite',
      steps: [
        {
          say: '“At least two share” is many cases at once: one pair, two pairs, three together. Its opposite is a single case.',
          tex: t`P(\text{a match})=1-P(\text{all different})`,
        },
        {
          say: t`Everyone’s birthday in order is one of $365^k$ equally likely lists. Count the lists with no repeats.`,
          tex: t`P(\text{all different})=\frac{365\times364\times\cdots\times(365-k+1)}{365^k}`,
          ask: {
            prompt: t`How many of the $365^k$ lists have no repeats?`,
            options: [
              { tex: t`365\times364\times\cdots\times(365-k+1)` },
              {
                tex: t`365\times364\times\cdots\times(365-k)`,
                no: t`That has $k+1$ factors. Check with $k=1$: it should be just $365$.`,
              },
              {
                tex: t`\dfrac{365!}{k!\,(365-k)!}`,
                no: t`That counts sets of days without order. The lists below the line have an order, so the top must have one too.`,
              },
            ],
          },
        },
        {
          say: 'Share the denominator out, one factor for each person.',
          tex: t`P(\text{all different})=\prod_{i=1}^{k-1}\left(1-\frac{i}{365}\right)`,
        },
        {
          say: t`For small $x$, $1-x\approx e^{-x}$. The product turns into a sum in the exponent.`,
          tex: t`P(\text{all different})\approx e^{-\frac{1+2+\cdots+(k-1)}{365}}=e^{-\frac{k(k-1)}{2\cdot365}}`,
          ask: {
            prompt: t`What is $1+2+\cdots+(k-1)$?`,
            options: [
              { tex: t`\dfrac{k(k-1)}2` },
              { tex: t`\dfrac{k(k+1)}2`, no: t`That sum runs up to $k$. Here it stops at $k-1$.` },
              { tex: t`(k-1)^2`, no: t`Try $k=3$: $1+2=3$, not $4$.` },
            ],
          },
          why: t`$k(k-1)/2$ is the number of pairs of people. Each pair matches with probability $1/365$. So what matters is the number of pairs, which grows with the square of the crowd.`,
        },
        {
          say: t`Set this to one half and solve. About $1.18\sqrt{365}\approx22.5$, so 23 people are enough.`,
          tex: t`P(\text{a match with }23)=${birthday(365, 23).toFixed(3)}`,
        },
      ],
    },
    { kind: 'widget', id: 'birthday' },
    {
      kind: 'example',
      title: 'Example: clashing order ids',
      ask: [
        t`A system gives each order a random id from $1$ to $1{,}000{,}000$. After how many orders is a clash more likely than not?`,
      ],
      work: [
        t`$1.18\sqrt{10^6}\approx1180$. A million ids sounds safe, but a clash is likely after about a thousand orders. That is why real systems count up, or use very long ids.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        'How many four-letter codes can you make from 26 letters? And with no letter repeated?',
      ],
      work: [t`$26^4=456{,}976$. Without repeats: $26\times25\times24\times23=358{,}800$.`],
    },
    {
      ask: [
        'Six traders sit in a row. Two of them must sit side by side. In how many ways can they sit?',
      ],
      hint: 'Tie the two together.',
      work: [
        t`Treat the two as one block. Then $5$ things stand in a row in $5!$ ways, and inside the block there are $2$ orders: $2\times120=240$ out of $720$. That is a third of all seatings.`,
      ],
    },
    {
      ask: [
        'Five people sit at a round table. Turning the table does not make a new seating. How many are there?',
      ],
      work: [t`Fix one person, then seat the other four: $4!=24$. In general $(n-1)!$.`],
    },
    {
      ask: [
        'A lift with 4 people stops at 7 floors. Each person gets out at a random floor. What is the chance that no two get out together?',
      ],
      work: [
        { tex: t`\frac{7\times6\times5\times4}{7^4}=\frac{840}{2401}=\frac{120}{343}\approx0.35` },
      ],
    },
    {
      ask: [
        'You are in a room with 22 other people. What is the chance that somebody shares your birthday? Why is it so far from one half?',
      ],
      work: [
        { tex: t`1-\left(\frac{364}{365}\right)^{22}\approx${(1 - (364 / 365) ** 22).toFixed(3)}` },
        t`Only pairs that contain you count here, and there are $22$. In the birthday problem any of the $253$ pairs will do.`,
      ],
    },
  ],
};

const unordered: Section = {
  id: 'unordered',
  title: 'Choices without order',
  plain:
    'A hand of cards does not care which card came first. Count the ordered hands, then divide by the number of orders each hand can arrive in.',
  sources: [{ id: 'pishro-nik', at: '2.1.3' }],
  blocks: [
    {
      kind: 'derive',
      id: 'choose',
      title: 'From ordered to unordered',
      steps: [
        {
          say: t`Draw $k$ different things from $n$, in order.`,
          tex: t`n(n-1)\cdots(n-k+1)=\frac{n!}{(n-k)!}`,
        },
        {
          say: t`Each set of $k$ things shows up once for every order it can be drawn in.`,
          tex: t`\frac{n!}{(n-k)!}=\binom nk\times k!`,
          ask: {
            prompt: t`How many ordered draws give the same set of $k$ things?`,
            options: [
              { tex: t`k!` },
              { tex: t`k`, no: t`Three cards can arrive in $6$ orders, not $3$.` },
              {
                tex: t`(n-k)!`,
                no: 'Those are the things left behind. Their order never mattered.',
              },
            ],
          },
        },
        {
          say: 'Divide.',
          tex: t`\binom nk=\frac{n!}{k!\,(n-k)!}`,
        },
      ],
    },
    {
      kind: 'result',
      title: t`$n$ choose $k$`,
      lines: [
        { tex: t`\binom nk=\frac{n!}{k!\,(n-k)!}=\binom n{n-k}` },
        t`It is the number of $k$-element parts of a set of $n$. Choosing the $k$ that go in is the same as choosing the $n-k$ that stay out.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a flush',
      ask: ['What is the chance that five cards from a full deck are all of one suit?'],
      work: [
        t`There are $\binom{52}5=${n0(choose(52, 5))}$ hands. Pick the suit, then $5$ of its $13$ cards:`,
        {
          tex: t`\frac{4\binom{13}5}{\binom{52}5}=\frac{${n0(4 * choose(13, 5))}}{${n0(choose(52, 5))}}\approx${((4 * choose(13, 5)) / choose(52, 5)).toFixed(4)}`,
        },
        'About one hand in 505. (Forty of these are straight flushes, which poker counts apart.)',
      ],
    },
    { kind: 'head', title: 'Two identities worth proving' },
    {
      kind: 'derive',
      id: 'pascal',
      title: 'Prove them by telling a story',
      steps: [
        {
          say: t`Choose a team of $k$ from $n$ people, one of whom is you. Split on whether you are on it.`,
          tex: t`\binom nk=\binom{n-1}{k-1}+\binom{n-1}k`,
          ask: {
            prompt: 'If you are on the team, how many ways are there to fill the rest?',
            options: [
              { tex: t`\dbinom{n-1}{k-1}` },
              { tex: t`\dbinom{n-1}{k}`, no: t`You already hold one of the $k$ places.` },
              {
                tex: t`\dbinom{n}{k-1}`,
                no: 'You cannot be chosen twice, so one person fewer is left.',
              },
            ],
          },
          why: 'This is Pascal’s rule. It builds the whole triangle of numbers by adding neighbours, with no factorials at all.',
        },
        {
          say: t`Now expand $(x+y)^n$. From each of the $n$ brackets you take $x$ or $y$. The term $x^ky^{n-k}$ appears once for every choice of the $k$ brackets that give $x$.`,
          tex: t`(x+y)^n=\sum_{k=0}^n\binom nk\,x^k\,y^{n-k}`,
        },
        {
          say: t`Put $x=y=1$. The number of parts of a set of $n$, of all sizes, is what we found before.`,
          tex: t`\sum_{k=0}^n\binom nk=2^n`,
        },
      ],
    },
    { kind: 'head', title: 'Repeated tries' },
    {
      kind: 'result',
      title: t`Exactly $k$ successes in $n$ tries`,
      lines: [
        t`Try something $n$ times. Each try works with probability $p$, whatever happened before. Then`,
        { tex: t`P(k\text{ successes})=\binom nk\,p^k(1-p)^{n-k}` },
        t`One particular pattern has probability $p^k(1-p)^{n-k}$, and $\binom nk$ patterns have $k$ successes. By the binomial theorem these add up to $(p+1-p)^n=1$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a trader with an edge',
      ask: [
        t`A trader wins $55\%$ of their trades, each unrelated to the last. What is the chance that they win at least $6$ of $10$?`,
      ],
      work: [
        {
          tex: t`\sum_{k=6}^{10}\binom{10}k(0.55)^k(0.45)^{10-k}\approx${[6, 7, 8, 9, 10].reduce((s, k) => s + choose(10, k) * 0.55 ** k * 0.45 ** (10 - k), 0).toFixed(3)}`,
        },
        'So even a real edge fails to win most trades in ten tries about half the time. Ten trades tell you almost nothing.',
      ],
    },
    { kind: 'widget', id: 'tries' },
    {
      kind: 'example',
      title: 'Example: sampling without putting back',
      ask: [
        'Of 20 bonds in a pool, 4 are bad. You check 5 at random. What is the chance that you find exactly one bad one?',
      ],
      work: [
        {
          tex: t`\frac{\binom41\binom{16}4}{\binom{20}5}=\frac{4\times${n0(choose(16, 4))}}{${n0(choose(20, 5))}}\approx${((4 * choose(16, 4)) / choose(20, 5)).toFixed(3)}`,
        },
        t`Pick the bad one, pick the good ones, divide by all samples. The formula for repeated tries does not apply here, because each bond you take changes the pool.`,
      ],
    },
  ],
  problems: [
    {
      ask: ['Ten people shake hands with each other once. How many handshakes?'],
      work: [t`One for each pair: $\binom{10}2=45$.`],
    },
    {
      ask: ['A fair coin is tossed 10 times. What is the chance of exactly 5 heads?'],
      work: [
        { tex: t`\binom{10}5\frac1{2^{10}}=\frac{252}{1024}\approx0.246` },
        'The most likely result still fails three times out of four.',
      ],
    },
    {
      ask: ['What is the chance that a five-card hand has exactly one pair?'],
      hint: 'Choose the rank of the pair, its two suits, then three other ranks and a suit for each.',
      work: [
        {
          tex: t`\frac{13\binom42\binom{12}3\,4^3}{\binom{52}5}=\frac{${n0(13 * 6 * choose(12, 3) * 64)}}{${n0(choose(52, 5))}}\approx${((13 * 6 * choose(12, 3) * 64) / choose(52, 5)).toFixed(3)}`,
        },
      ],
    },
    {
      ask: [
        'A team of 4 is chosen from 6 quants and 5 traders. How many teams have at least one of each?',
      ],
      hint: 'Take away the teams with only one kind.',
      work: [{ tex: t`\binom{11}4-\binom64-\binom54=330-15-5=310` }],
    },
    {
      ask: [t`Show that $\displaystyle\sum_{k=0}^n\binom nk^2=\binom{2n}n$.`],
      hint: t`Choose $n$ people from $n$ women and $n$ men.`,
      work: [
        t`If $k$ are women then $n-k$ are men: $\binom nk\binom n{n-k}=\binom nk^2$ ways. Add over $k$ and you have counted every group of $n$ out of $2n$ once.`,
      ],
    },
    {
      ask: [
        'You flip a coin 11 times and a friend flips one 10 times. What is the chance that you get more heads?',
      ],
      hint: 'You cannot have both more heads and more tails than your friend. Can you have neither?',
      work: [
        t`With one more toss you have either more heads or more tails than your friend, never both and never neither. By symmetry the two are equally likely. The answer is $\tfrac12$, with no sums.`,
      ],
    },
  ],
};

const sharing: Section = {
  id: 'sharing',
  title: 'Sharing things out',
  plain:
    'Sometimes you split things into several groups, or share identical items between people. Both have short formulas, and both come from drawing a picture and counting its rearrangements.',
  sources: [{ id: 'pishro-nik', at: '2.1.3, 2.1.4' }],
  blocks: [
    {
      kind: 'result',
      title: 'Groups of given sizes',
      lines: [
        t`Split $n$ different things into named groups of sizes $n_1,\dots,n_r$ with $n_1+\cdots+n_r=n$. The number of ways is`,
        { tex: t`\binom n{n_1,n_2,\dots,n_r}=\frac{n!}{n_1!\,n_2!\cdots n_r!}` },
        'Line all of them up, cut the line into groups, and forget the order inside each.',
      ],
    },
    {
      kind: 'example',
      title: 'Example: a week of prices',
      ask: [
        'In 6 days a share goes up 3 times, stays flat once and falls twice. In how many orders can that happen?',
      ],
      work: [
        { tex: t`\frac{6!}{3!\,1!\,2!}=\frac{720}{12}=60` },
        t`If the daily chances are $0.5$, $0.1$ and $0.4$, the probability of such a week is $60\times0.5^3\times0.1\times0.4^2=0.12$.`,
      ],
    },
    { kind: 'head', title: 'Stars and bars' },
    {
      kind: 'text',
      lines: [
        'Now the items are all alike. You want to send 7 identical lots to 3 venues. Only the number sent to each one matters.',
      ],
    },
    {
      kind: 'derive',
      id: 'stars',
      title: 'Seven lots, three venues',
      steps: [
        {
          say: 'Draw the lots as stars and put bars between the venues. This picture means 3, 0 and 4.',
          tex: t`\star\star\star\,|\;|\,\star\star\star\star`,
        },
        {
          say: 'Every way to share is one such row, and every row is one way to share.',
          tex: t`\text{7 stars and 2 bars, in any order}`,
          ask: {
            prompt: 'How many bars separate 3 venues?',
            options: [
              { tex: '2' },
              { tex: '3', no: 'A bar stands between two neighbours. Three venues have two gaps.' },
              { tex: '4', no: 'The outer walls never move, so they do not count.' },
            ],
          },
        },
        {
          say: 'So choose which of the 9 places hold the bars.',
          tex: t`\binom{9}{2}=36`,
        },
        {
          say: t`In general, for $k$ identical items and $n$ places:`,
          tex: t`\binom{n+k-1}{k}`,
          ask: {
            prompt: t`There are $k$ stars and $n-1$ bars. How many rows are there?`,
            options: [
              { tex: t`\dbinom{n+k-1}{k}` },
              { tex: t`\dbinom{n+k}{k}`, no: t`The row has $k+(n-1)$ places, not $k+n$.` },
              {
                tex: t`n^k`,
                no: t`That counts different items. Here swapping two lots changes nothing.`,
              },
            ],
          },
        },
      ],
    },
    {
      kind: 'result',
      title: 'The four ways to count a draw',
      lines: [
        t`Drawing $k$ from $n$: in order with replacement $n^k$, in order without $\dfrac{n!}{(n-k)!}$, no order without $\dbinom nk$, no order with $\dbinom{n+k-1}k$.`,
      ],
    },
    {
      kind: 'care',
      title: 'The fourth one is rarely a probability',
      lines: [
        t`The $\binom{n+k-1}k$ results are not equally likely. Send $2$ orders at random to $2$ venues. There are $3$ results, $(2,0)$, $(1,1)$ and $(0,2)$, but $(1,1)$ has probability $\tfrac12$, not $\tfrac13$. To get chances, count the ordered draws.`,
      ],
    },
    { kind: 'head', title: 'Paths on a grid' },
    {
      kind: 'example',
      title: 'Example: how a price gets there',
      ask: [
        'A price moves up or down by 1 each second. In how many ways can it be 2 higher after 8 seconds?',
      ],
      work: [
        t`It needs $u$ ups and $d$ downs with $u+d=8$ and $u-d=2$, so $u=5$ and $d=3$. Choose which steps go up:`,
        { tex: t`\binom85=56` },
        t`Out of $2^8=256$ paths, that is about $0.22$. This count is the heart of the tree models in part 10.`,
      ],
    },
    { kind: 'widget', id: 'paths' },
    { kind: 'head', title: 'The reflection trick' },
    {
      kind: 'text',
      lines: [
        t`How many of those paths dip below the start on the way? Such a path touches $-1$. From the first time it does, flip every later step. The path that would have ended at $+2$ now ends at $-4$. Every path that ends at $-4$ comes from exactly one bad path, since it must cross $-1$. So the bad paths number $\binom8{2}=28$ and the good ones $56-28=28$.`,
      ],
    },
    {
      kind: 'result',
      title: 'The ballot result',
      lines: [
        t`Among paths with $u$ ups and $d\le u$ downs, the number that never go below the start is`,
        { tex: t`\binom{u+d}{d}-\binom{u+d}{d-1}=\frac{u+1-d}{u+1}\binom{u+d}d` },
        t`With $u=5$ and $d=3$ this gives $\tfrac36\times56=28$. The same flip prices barrier options in part 13.`,
      ],
    },
  ],
  problems: [
    {
      ask: ['How many different words can you make from the letters of NEXINGALE?'],
      work: [t`There are $9$ letters, with N twice and E twice: $\dfrac{9!}{2!\,2!}=90{,}720$.`],
    },
    {
      ask: [
        t`How many whole-number solutions has $x_1+x_2+x_3+x_4=10$, with every $x_i\ge0$? With every $x_i\ge1$?`,
      ],
      hint: 'For the second, give each one a unit first.',
      work: [
        t`First: $\binom{13}{3}=286$. Second: share the remaining $6$, which gives $\binom93=84$.`,
      ],
    },
    {
      ask: [
        'Twelve people are split into three teams of four. How many ways are there if the teams have names? If they do not?',
      ],
      work: [
        t`Named: $\dfrac{12!}{4!\,4!\,4!}=34{,}650$. Without names each split was counted $3!=6$ times: $5{,}775$.`,
      ],
    },
    {
      ask: [
        'A price takes 10 steps of plus or minus 1. How many paths end where they started? How many of those never go below the start?',
      ],
      hint: t`Use the ballot result with $u=d=5$.`,
      work: [
        t`$\binom{10}5=252$. Of those, $\tfrac{1}{6}\times252=42$ never go below. These are the Catalan numbers: $1,1,2,5,14,42,\dots$`,
      ],
    },
    {
      ask: [
        'You walk from one corner of a 6 by 4 street grid to the other, always right or up. How many routes pass through the point 3 right and 2 up?',
      ],
      work: [
        t`Routes to the point times routes from it: $\binom52\times\binom52=100$, out of $\binom{10}4=210$.`,
      ],
    },
    {
      ask: ['Three dice are rolled. Which is more likely: a total of 9 or a total of 10?'],
      hint: 'Gamblers told Galileo that both have six combinations, yet 10 came up more often.',
      work: [
        t`Both can be written in six unordered ways, but those are not equally likely. In ordered rolls, $9$ comes up in $25$ of $216$ and $10$ in $27$. So $10$ is a little more likely.`,
      ],
    },
  ],
};

export const COUNTING: readonly Section[] = [ordered, unordered, sharing];

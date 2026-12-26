/** 1.2 The rules of probability: three axioms, what follows from them, and how to put numbers in. */
import type { Section } from '../../course/types';

const t = String.raw;

const axioms: Section = {
  id: 'axioms',
  title: 'Three rules',
  plain:
    'All of probability rests on three rules. Chances are never negative, something always happens, and the chances of things that cannot overlap add up. Everything else can be worked out from these.',
  sources: [
    { id: 'pishro-nik', at: '1.3.2, 1.3.3' },
    { id: 'manjunath', at: 'ch. 1.1' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'The axioms of probability',
      lines: [
        t`A probability $P$ gives every event $A$ in $S$ a number $P(A)$ so that`,
        t`1. $P(A)\ge0$ for every event $A$.`,
        t`2. $P(S)=1$.`,
        t`3. If $A_1,A_2,A_3,\dots$ are disjoint, then $P(A_1\cup A_2\cup\cdots)=P(A_1)+P(A_2)+\cdots$. The list may be finite, or endless and countable.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        'Think of one kilogram of sand spread over the outcomes. The probability of an event is the weight of the sand lying on it. Weights are not negative, the total is 1, and separate patches add up.',
        'The rules do not tell you where the sand lies. That is your model of the world, and it can be wrong. They only tell you what follows once you have chosen.',
      ],
    },
    {
      kind: 'derive',
      id: 'consequences',
      title: 'What the rules already force',
      steps: [
        {
          say: t`Split $S$ into $A$ and “not $A$”. They are disjoint and together make $S$.`,
          tex: t`1=P(S)=P(A)+P(A^c)`,
        },
        {
          say: 'So the chance that something does not happen comes for free.',
          tex: t`P(A^c)=1-P(A)`,
        },
        {
          say: t`Take $A=S$. The impossible event has probability zero.`,
          tex: t`P(\varnothing)=1-P(S)=0`,
        },
        {
          say: t`Now let $A$ sit inside $B$. Cut $B$ into $A$ and the rest.`,
          tex: t`P(B)=P(A)+P(B\setminus A)\ge P(A)`,
          ask: {
            prompt: t`If $A\subset B$, how does $P(B)$ split into pieces that do not overlap?`,
            options: [
              { tex: t`P(B)=P(A)+P(B\setminus A)` },
              {
                tex: t`P(B)=P(A)+P(B)`,
                no: t`$A$ and $B$ overlap: all of $A$ is inside $B$. Rule 3 needs disjoint pieces.`,
              },
              {
                tex: t`P(B)=P(A)\,P(B\setminus A)`,
                no: 'Separate pieces add. Multiplying comes later, for independent events.',
              },
            ],
          },
        },
        {
          say: t`$P(B\setminus A)$ is not negative by rule 1, so a bigger event is never less likely. Since every event is inside $S$, no probability is above 1.`,
          tex: t`0\le P(A)\le 1`,
        },
        {
          say: t`Last, two events that may overlap. Split $A\cup B$ into $A$ and the part of $B$ outside $A$, then write that part as $P(B)$ without the overlap.`,
          tex: t`P(A\cup B)=P(A)+P(B)-P(A\cap B)`,
          why: t`$P(A\cup B)=P(A)+P(B\setminus A)$ and $P(B)=P(A\cap B)+P(B\setminus A)$. Take $P(B\setminus A)$ from the second and put it in the first.`,
          ask: {
            prompt: t`What is $P(A\cup B)$ when $A$ and $B$ may overlap?`,
            options: [
              { tex: t`P(A)+P(B)-P(A\cap B)` },
              {
                tex: t`P(A)+P(B)`,
                no: 'The overlap would be weighed twice. This is right only when the two are disjoint.',
              },
              {
                tex: t`P(A)+P(B)-2P(A\cap B)`,
                no: 'That removes the overlap completely. It gives the chance of exactly one of the two.',
              },
            ],
          },
        },
      ],
    },
    {
      kind: 'result',
      title: 'The working rules',
      lines: [
        { tex: t`P(A^c)=1-P(A)\qquad A\subset B\Rightarrow P(A)\le P(B)` },
        { tex: t`P(A\cup B)=P(A)+P(B)-P(A\cap B)` },
        { tex: t`P(A\cup B)\le P(A)+P(B)` },
      ],
    },
    {
      kind: 'example',
      title: 'Example: two bad events',
      ask: [
        t`On a given day a share gaps down with probability $0.10$. The market halts with probability $0.04$. Both happen with probability $0.03$. Find the chance of at least one, of neither, and of a gap without a halt.`,
      ],
      work: [
        { tex: t`P(G\cup H)=0.10+0.04-0.03=0.11` },
        t`Neither: $1-0.11=0.89$. A gap without a halt: $P(G)-P(G\cap H)=0.10-0.03=0.07$.`,
      ],
    },
    { kind: 'head', title: 'Bounds when you know little' },
    {
      kind: 'text',
      lines: [
        t`Often you know $P(A)$ and $P(B)$ but not how they overlap. The rules still fence the answer in. The overlap is at most the smaller of the two, and at least what is forced when the two together weigh more than 1.`,
      ],
    },
    {
      kind: 'result',
      title: 'Fréchet bounds',
      lines: [
        { tex: t`P(A\cap B)\ge\max\{P(A)+P(B)-1,\;0\}` },
        { tex: t`P(A\cap B)\le\min\{P(A),P(B)\}` },
        t`The first comes from $P(A\cup B)\le1$. The second comes from $A\cap B$ lying inside each of them.`,
      ],
    },
    { kind: 'widget', id: 'overlap' },
    {
      kind: 'example',
      title: 'Example: two trades that must both work',
      ask: [
        t`A strategy pays only if two forecasts are both right. Each is right $70\%$ of the time. How often does it pay?`,
      ],
      work: [
        t`You cannot say without knowing how they move together. The bounds give at least $0.7+0.7-1=0.4$ and at most $0.7$.`,
        t`If they were independent the answer would be $0.49$, but that is an extra claim and it needs evidence. In a panic, forecasts tend to fail together.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$P(A)=0.5$, $P(B)=0.4$ and $P(A\cup B)=0.7$. Find $P(A\cap B)$, and the chance that exactly one happens.`,
      ],
      work: [
        { tex: t`P(A\cap B)=0.5+0.4-0.7=0.2` },
        t`Exactly one: $P(A\cup B)-P(A\cap B)=0.7-0.2=0.5$.`,
      ],
    },
    {
      ask: [
        'It rains on Saturday with probability 1/2 and on Sunday with probability 1/2. Someone says it will surely rain at the weekend. What are the possible values of that chance?',
      ],
      work: [
        t`$P(A\cup B)=1-P(A\cap B)$, and the overlap lies between $\max(0.5+0.5-1,0)=0$ and $0.5$. So the chance of rain at the weekend is anywhere from $0.5$ to $1$. It is certain only if the two never happen together.`,
      ],
    },
    {
      ask: [
        t`Twenty alarms each go off by mistake with probability at most $0.01$ a day. Without assuming anything about how they relate, how large can the chance of at least one false alarm be?`,
      ],
      hint: t`Use $P(A\cup B)\le P(A)+P(B)$ again and again.`,
      work: [
        { tex: t`P\Big(\bigcup_{i=1}^{20}A_i\Big)\le\sum_{i=1}^{20}P(A_i)\le 0.20` },
        'This is the union bound. It needs nothing about how the alarms relate, and it is reached when no two can ring on the same day.',
      ],
    },
    {
      ask: [t`Prove that $P(A\cap B^c)=P(A)-P(A\cap B)$.`],
      work: [
        t`$A$ is the disjoint union of $A\cap B$ and $A\cap B^c$. Rule 3 gives $P(A)=P(A\cap B)+P(A\cap B^c)$. Move one term across.`,
      ],
    },
    {
      ask: [
        t`Linda is quiet, careful and good with numbers. People often judge “Linda is a trader who plays chess” more likely than “Linda is a trader”. Which rule does that break?`,
      ],
      work: [
        t`“Trader and plays chess” is inside “trader”. A smaller event cannot be more likely: $P(A\cap B)\le P(A)$. Added detail makes a story sound better and makes it less probable. Remember that the next time a market story has five steps in it.`,
      ],
    },
    {
      ask: [
        t`Three events have $P(A)=P(B)=P(C)=\tfrac12$, each pair happens with probability $\tfrac14$, and all three with probability $\tfrac18$. What is the chance that none happens?`,
      ],
      work: [
        { tex: t`P(A\cup B\cup C)=\tfrac32-\tfrac34+\tfrac18=\tfrac78` },
        t`None happens with probability $\tfrac18$. These are three fair coin tosses, and “none” is three tails.`,
      ],
    },
  ],
};

const discrete: Section = {
  id: 'discrete-models',
  title: 'Models you can count',
  plain:
    'If the outcomes can be listed, give each one a weight and make the weights add up to one. To find the chance of an event, add the weights of its outcomes. When all are equally likely, that is just counting.',
  sources: [{ id: 'pishro-nik', at: '1.3.4' }],
  blocks: [
    {
      kind: 'result',
      title: 'Countable sample spaces',
      lines: [
        t`If $S=\{s_1,s_2,\dots\}$ is countable, choose $p_i\ge0$ with $\sum_ip_i=1$. Then`,
        { tex: t`P(A)=\sum_{s_i\in A}p_i` },
        'is a probability, and every probability on this space looks like that. It is rule 3 applied to single outcomes.',
      ],
    },
    {
      kind: 'result',
      title: 'Equally likely outcomes',
      lines: [
        { tex: t`P(A)=\frac{|A|}{|S|}` },
        t`This holds when $S$ is finite and every outcome has the same weight $1/|S|$. That is an assumption about the world: a fair die, a well shuffled deck.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: two dice',
      ask: ['What is the chance that the larger of two dice is exactly 4?'],
      work: [
        t`The larger is at most $4$ in $4\times4=16$ rolls, and at most $3$ in $3\times3=9$. So it is exactly $4$ in $16-9=7$ rolls.`,
        { tex: t`P(\max=4)=\frac{7}{36}` },
        'Counting “at most” is easy because both dice must obey the same limit. Subtract to get “exactly”. This trick returns with every maximum you will meet.',
      ],
    },
    { kind: 'head', title: 'When the list never ends' },
    {
      kind: 'text',
      lines: [
        t`Toss a fair coin until the first head. Let $s_k$ be “the first head comes on toss $k$”. It needs $k-1$ tails and then a head, so one exact sequence of $k$ tosses out of $2^k$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'geometric',
      title: 'Endless weights that add up to one',
      steps: [
        {
          say: 'The weight of each outcome:',
          tex: t`p_k=\frac1{2^k},\qquad k=1,2,3,\dots`,
        },
        {
          say: t`Call the sum of the first $n$ weights $T_n$. Half of it is the same list moved along by one.`,
          tex: t`T_n-\tfrac12T_n=\tfrac12-\tfrac1{2^{n+1}}`,
          why: t`$T_n=\tfrac12+\tfrac14+\cdots+\tfrac1{2^n}$ and $\tfrac12T_n=\tfrac14+\cdots+\tfrac1{2^n}+\tfrac1{2^{n+1}}$. Everything in the middle cancels.`,
          ask: {
            prompt: t`Subtract $\tfrac12T_n$ from $T_n$. What survives?`,
            options: [
              { tex: t`\tfrac12-\tfrac1{2^{n+1}}` },
              {
                tex: t`\tfrac12`,
                no: t`That is what survives in the limit. For finite $n$ the shifted list has one extra last term.`,
              },
              {
                tex: t`1-\tfrac1{2^{n}}`,
                no: t`That is $T_n$ itself. You still have to double the difference to reach it.`,
              },
            ],
          },
        },
        {
          say: 'Double both sides. The total closes in on one, and nothing is left over.',
          tex: t`T_n=1-\frac1{2^n}\;\longrightarrow\;1`,
        },
        {
          say: t`The leftover $2^{-n}$ is the chance of no head in $n$ tosses. So “no head ever” has probability zero.`,
          tex: t`P(\text{no head ever})\le\frac1{2^n}\ \text{for every }n\;\Rightarrow\;P=0`,
          why: t`“No head ever” is inside “no head in the first $n$”, so it is no more likely, whatever $n$ is. The only non-negative number below every $2^{-n}$ is $0$.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: who tosses first',
      ask: [
        'Two players take turns to toss a fair coin. The first to toss a head wins. What is the chance that the player who starts wins?',
      ],
      work: [
        t`The starter wins on tosses $1,3,5,\dots$`,
        { tex: t`P=\frac12+\frac18+\frac1{32}+\cdots=\frac{1/2}{1-1/4}=\frac23` },
        'Going first is worth a lot. The same sum decides who gets filled first when two traders take turns to improve a price.',
      ],
    },
    { kind: 'widget', id: 'first-head' },
    {
      kind: 'care',
      title: 'You cannot pick a whole number “at random”',
      lines: [
        t`No probability gives every whole number the same weight. If the weight is $0$ the total is $0$. If it is above $0$ the total is endless. So when someone says “take a random integer”, ask which weights they mean.`,
      ],
    },
  ],
  problems: [
    {
      ask: ['Two dice are rolled. What is the chance that the total is at least 10?'],
      work: [
        t`Totals of $10$, $11$ and $12$ come from $3+2+1=6$ pairs, so $\tfrac{6}{36}=\tfrac16$.`,
      ],
    },
    {
      ask: ['Three dice are rolled. What is the chance that the largest is 5?'],
      hint: '“At most 5” minus “at most 4”.',
      work: [{ tex: t`\frac{5^3-4^3}{6^3}=\frac{125-64}{216}=\frac{61}{216}\approx0.28` }],
    },
    {
      ask: [
        t`A loaded die shows face $k$ with probability proportional to $k$. What is the chance of an even number?`,
      ],
      work: [
        t`The weights $1,2,\dots,6$ add to $21$, so $p_k=k/21$.`,
        { tex: t`P(\text{even})=\frac{2+4+6}{21}=\frac{12}{21}=\frac47` },
      ],
    },
    {
      ask: [
        t`Three players toss a fair coin in turn, A, B, C, A, B, and so on. The first head wins. Find each player’s chance.`,
      ],
      work: [
        t`A wins on tosses $1,4,7,\dots$ That is $\tfrac12+\tfrac1{16}+\cdots=\dfrac{1/2}{1-1/8}=\tfrac47$.`,
        t`B needs A to miss and then sits in A’s place, so B has half as much: $\tfrac27$. C has half of that: $\tfrac17$. They add to $1$.`,
      ],
    },
    {
      ask: [
        t`The number of trades in the next second is $k$ with probability $c/3^k$ for $k=0,1,2,\dots$ Find $c$, then the chance of at least two trades.`,
      ],
      work: [
        t`$\sum_k3^{-k}=\dfrac1{1-1/3}=\tfrac32$, so $c=\tfrac23$.`,
        { tex: t`P(k\ge2)=1-\tfrac23-\tfrac29=\tfrac19` },
      ],
    },
    {
      ask: [
        'You and a friend each roll a die. The higher number wins and equal numbers are rolled again. What is the chance you win on the first roll? And in the end?',
      ],
      work: [
        t`Equal numbers come up in $6$ of $36$ rolls. The other $30$ split evenly, so you win at once with probability $\tfrac{15}{36}=\tfrac5{12}$.`,
        t`In the end someone wins, and by symmetry it is you with probability $\tfrac12$. No sum is needed.`,
      ],
    },
  ],
};

const continuous: Section = {
  id: 'continuous-models',
  title: 'Models you can measure',
  plain:
    'A time or a price can land anywhere on a line. No single point has a chance of its own, so we measure lengths and areas instead. Many puzzles become a picture: draw the square, shade the winning part.',
  sources: [{ id: 'pishro-nik', at: '1.3.5' }],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Pick a point anywhere between $0$ and $1$, with no place favoured. There are uncountably many outcomes. If each single point had some weight $\varepsilon>0$, then $1/\varepsilon$ of them would already use up all the sand. So each point has probability zero.`,
        'Yet some point is always chosen. Probability zero does not mean impossible. It means too thin to weigh.',
      ],
    },
    {
      kind: 'result',
      title: 'Uniform on a line or a square',
      lines: [
        t`If no place in $[a,b]$ is favoured, then for $a\le c\le d\le b$`,
        { tex: t`P([c,d])=\frac{d-c}{b-a}` },
        'For a point in a flat region, replace length by area:',
        { tex: t`P(A)=\frac{\text{area of }A}{\text{area of }S}` },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a trade in the last minute',
      ask: [
        'An order arrives at a time spread evenly over a 60 second minute. What is the chance that it comes in the last 5 seconds? At exactly second 30?',
      ],
      work: [
        t`$\tfrac5{60}=\tfrac1{12}$. At exactly second $30$, the length is $0$ and so is the chance. For the same reason it does not matter whether you count the end points.`,
      ],
    },
    { kind: 'head', title: 'Draw the square' },
    {
      kind: 'derive',
      id: 'meeting',
      title: 'Two traders, one hour',
      steps: [
        {
          say: 'Two traders each log on at a time spread evenly over the same hour, without regard to each other. Each stays for 15 minutes. What is the chance that they overlap? Measure time in hours.',
          tex: t`S=\{(x,y):0\le x,y\le1\}`,
        },
        {
          say: 'They meet if the later one arrives before the earlier one leaves.',
          tex: t`A=\{\,|x-y|\le\tfrac14\,\}`,
          ask: {
            prompt: 'Which condition says that the two visits overlap?',
            options: [
              { tex: t`|x-y|\le\tfrac14` },
              {
                tex: t`|x-y|\le\tfrac12`,
                no: 'Only one visit has to last until the other arrives, and a visit is a quarter of an hour.',
              },
              {
                tex: t`x\le\tfrac14\ \text{and}\ y\le\tfrac14`,
                no: 'They could both arrive in the last quarter and still meet.',
              },
            ],
          },
        },
        {
          say: t`The part where they miss is two corner triangles, each with sides $\tfrac34$.`,
          tex: t`\text{area missed}=2\times\tfrac12\left(\tfrac34\right)^2=\tfrac9{16}`,
          ask: {
            prompt: 'What is the area of the part where they miss each other?',
            options: [
              { tex: t`\left(\tfrac34\right)^2=\tfrac9{16}` },
              {
                tex: t`\tfrac12\left(\tfrac34\right)^2=\tfrac9{32}`,
                no: t`That is one corner. There is another where $y$ is the earlier one.`,
              },
              {
                tex: t`2\left(\tfrac14\right)^2=\tfrac18`,
                no: t`The triangles are the far corners, where the gap is above $\tfrac14$. Their sides are $1-\tfrac14$.`,
              },
            ],
          },
        },
        {
          say: 'The square has area 1, so the rest is the answer.',
          tex: t`P(A)=1-\tfrac9{16}=\tfrac7{16}`,
        },
      ],
    },
    { kind: 'widget', id: 'meeting' },
    { kind: 'head', title: 'When some places are favoured' },
    {
      kind: 'text',
      lines: [
        t`The sand need not be level. In general there is a height $f(x)\ge0$, and the chance of landing in an interval is the area under it: $P([c,d])=\int_c^df(x)\,dx$, with a total area of $1$. That height is called a density. Topic 2.4 is about nothing else.`,
      ],
    },
    {
      kind: 'care',
      title: '“At random” needs a rule',
      lines: [
        t`Draw a chord of a circle “at random”. What is the chance that it is longer than the side of the triangle that fits inside? Pick the two ends evenly on the rim and you get $\tfrac13$. Pick the distance from the centre evenly and you get $\tfrac12$. Pick the midpoint evenly over the disc and you get $\tfrac14$. This is Bertrand’s paradox. None of the three is wrong. The question was not finished.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A point is chosen evenly in the unit square. What is the chance that its coordinates add to less than $\tfrac12$?`,
      ],
      work: [
        t`The region is a triangle with sides $\tfrac12$, so the area is $\tfrac12\cdot\tfrac14=\tfrac18$.`,
      ],
    },
    {
      ask: [
        'A stick is broken at two points chosen evenly along it. What is the chance that the three pieces form a triangle?',
      ],
      hint: 'A triangle needs every piece to be shorter than half the stick.',
      work: [
        t`Let the breaks be $x$ and $y$ on a stick of length $1$. Take $x<y$ first. The pieces are $x$, $y-x$ and $1-y$. Each must be below $\tfrac12$:`,
        { tex: t`x<\tfrac12,\qquad y>\tfrac12,\qquad y-x<\tfrac12` },
        t`That is a triangle with sides $\tfrac12$ and area $\tfrac18$. The case $y<x$ gives another. The total is $\tfrac14$.`,
      ],
    },
    {
      ask: [
        t`Two numbers are chosen evenly from $[0,1]$. What is the chance that the larger is more than twice the smaller?`,
      ],
      work: [
        t`Where $y>2x$: a triangle with base $\tfrac12$ along $x$ and height $1$, so area $\tfrac14$. The mirror image $x>2y$ gives another $\tfrac14$. The answer is $\tfrac12$.`,
      ],
    },
    {
      ask: [
        t`Your quote reaches the exchange after a delay spread evenly between $1$ and $3$ milliseconds. A rival’s takes between $2$ and $4$, unrelated to yours. What is the chance that you arrive first?`,
      ],
      hint: t`The square is $2\times2$. Shade where the rival wins.`,
      work: [
        t`The rival wins only if $r<y$. With $y\le3$ and $r\ge2$ that is a triangle with sides $1$ and area $\tfrac12$. The square has area $4$.`,
        { tex: t`P(\text{you first})=1-\frac{1/2}{4}=\frac78` },
      ],
    },
    {
      ask: [
        t`In the meeting problem let each trader wait a fraction $w$ of the hour. Find the chance of meeting, and the $w$ that makes it one half.`,
      ],
      work: [
        { tex: t`P=1-(1-w)^2` },
        t`Set it to $\tfrac12$: $1-w=\tfrac1{\sqrt2}$, so $w=1-0.7071\approx0.293$. That is about $17.6$ minutes.`,
      ],
    },
  ],
};

export const RULES: readonly Section[] = [axioms, discrete, continuous];

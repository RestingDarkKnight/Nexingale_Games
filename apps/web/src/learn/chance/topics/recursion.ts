/** 1.6 Solving by recursion: look one step ahead, solve the pattern, and the gambler's ruin. */
import type { Section } from '../../course/types';
import { reachTop } from '../maths';

const t = String.raw;

const step: Section = {
  id: 'first-step',
  title: 'Look one step ahead',
  plain:
    'Some problems contain smaller copies of themselves. Take one step, see which smaller problem you land in, and write an equation. You solve the equation instead of adding up endless cases.',
  sources: [{ id: 'pishro-nik', at: 'ch. 14' }],
  blocks: [
    {
      kind: 'text',
      lines: [
        'In topic 1.2 we added an endless sum to find how often the first player to toss wins. Here is the same answer in one line.',
      ],
    },
    {
      kind: 'derive',
      id: 'first',
      title: 'Who tosses the first head',
      steps: [
        {
          say: t`Let $w$ be the chance that the player about to toss wins. They win at once with a head.`,
          tex: t`w=\tfrac12\cdot1+\tfrac12\cdot(\;?\;)`,
        },
        {
          say: 'After a tail the other player is about to toss, in exactly the same position. You win if they do not.',
          tex: t`w=\tfrac12+\tfrac12(1-w)`,
          ask: {
            prompt: 'You tossed a tail. What is your chance of winning now?',
            options: [
              { tex: t`1-w` },
              {
                tex: t`w`,
                no: t`$w$ belongs to the player about to toss, and that is now the other one.`,
              },
              { tex: t`\tfrac12`, no: 'The other player now has the advantage of going first.' },
            ],
          },
        },
        {
          say: 'Solve.',
          tex: t`\tfrac32w=1\;\Rightarrow\;w=\tfrac23`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'First-step analysis',
      lines: [
        t`1. Name the unknown for every position you can be in. 2. Condition on the next step: the unknown now equals the weighted average of the unknowns you may move to. 3. Add the values at the end positions. 4. Solve.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: HH or TH first',
      ask: ['A fair coin is tossed until HH or TH appears. Which is more likely to come first?'],
      work: [
        t`Look at the first two tosses. HH comes first only if they are both heads. As soon as there is a single T, the next H after it completes TH before HH can happen.`,
        t`So $P(HH\text{ first})=\tfrac14$. Two patterns that are equally likely in any two tosses are far from equal in a race.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: winning by two',
      ask: [
        t`Two traders play a game to a lead of two. You win each point with probability $p$. What is the chance that you win from level?`,
      ],
      work: [
        t`After two points you have won ($p^2$), lost ($q^2$ with $q=1-p$) or are level again ($2pq$):`,
        { tex: t`x=p^2+2pq\,x\;\Rightarrow\;x=\frac{p^2}{1-2pq}=\frac{p^2}{p^2+q^2}` },
        t`With $p=0.6$ this is $\tfrac{0.36}{0.52}=0.692$. Playing for longer turns a small edge into a bigger one.`,
      ],
    },
    { kind: 'widget', id: 'pattern-race' },
    {
      kind: 'care',
      title: 'Check that it ends',
      lines: [
        t`The equation is right only if the process stops with probability one, or if “never stops” is given its own value. $x=x$ is also an equation, and it tells you nothing. Here a stop comes at a steady rate, so the chance of going on for ever is zero.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        'Two players roll a die in turn. The first to roll a 6 wins. What is the chance for the one who starts?',
      ],
      work: [{ tex: t`w=\tfrac16+\tfrac56(1-w)\;\Rightarrow\;w=\tfrac6{11}` }],
    },
    {
      ask: [
        'A dice game: you roll two dice until the total is 4 or 7. What is the chance that 4 comes first?',
      ],
      hint: 'Every other total sends you back to the start.',
      work: [
        t`$x=\tfrac3{36}+\tfrac{27}{36}x$, so $x=\tfrac{3}{9}=\tfrac13$. Only the ratio of the two chances matters: $3$ ways against $6$.`,
      ],
    },
    {
      ask: ['A coin is tossed until HTH or HHT appears. Which is more likely to come first?'],
      hint: 'Wait for the first H, then look at the next toss.',
      work: [
        t`Let $a$ be the chance that HHT wins when the last toss was a fresh H. If the next is H, you have HH, and HHT is then certain, since more heads change nothing and the first T completes it.`,
        t`If the next is T, you have HT. Then H gives HTH and a loss, and T sends you back to the start, where the next H puts you at $a$ again:`,
        { tex: t`a=\tfrac12+\tfrac12\cdot\tfrac12a\;\Rightarrow\;a=\tfrac23` },
      ],
    },
    {
      ask: [
        'Three friends A, B and C each roll in turn until someone rolls a 6. Find each one’s chance with a single unknown.',
      ],
      work: [
        t`If the starter has $w$, the second has $\tfrac56w$ and the third $\tfrac{25}{36}w$. They add to $1$, so $w=\tfrac{36}{91}$. The chances are $\tfrac{36}{91},\tfrac{30}{91},\tfrac{25}{91}$.`,
      ],
    },
    {
      ask: [
        t`A cell splits into two with probability $p$ or dies with probability $1-p$. Each child does the same. What is the chance $x$ that the family dies out?`,
      ],
      hint: 'If it splits, both families must die out.',
      work: [
        { tex: t`x=(1-p)+p\,x^2\;\Rightarrow\;x=1\ \text{or}\ x=\frac{1-p}p` },
        t`The answer is the smaller root. For $p\le\tfrac12$ the family always dies out. For $p=0.6$ the chance is $\tfrac23$. The equation alone cannot tell you which root to take. Here is why it is the smaller one: the chance of dying out within $n$ generations starts at $0$ and only rises, and it can never pass the first root it meets.`,
      ],
    },
  ],
};

const linear: Section = {
  id: 'recurrences',
  title: 'Solving the pattern',
  plain:
    'Looking one step back gives each number in terms of the ones before it. For the simplest patterns there is a formula, found by guessing that the answer grows by a fixed factor each step.',
  sources: [{ id: 'pishro-nik', at: 'ch. 14' }],
  blocks: [
    {
      kind: 'example',
      title: 'Example: no two losses in a row',
      ask: [
        t`In how many ways can $n$ trades turn out, win (W) or loss (L), with no two losses in a row?`,
      ],
      work: [
        t`Call it $a_n$. If the last is W, the first $n-1$ can be any good list: $a_{n-1}$. If the last is L, the one before must be W, and the rest is any good list: $a_{n-2}$.`,
        { tex: t`a_n=a_{n-1}+a_{n-2},\qquad a_1=2,\ a_2=3` },
        t`So $2,3,5,8,13,21,34,55,89,144$. In $10$ fair trades you avoid back-to-back losses with probability $\tfrac{144}{1024}\approx0.14$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'characteristic',
      title: 'A formula for the pattern',
      steps: [
        {
          say: t`Take $a_n=a_{n-1}+a_{n-2}$. Try $a_n=x^n$ and divide by $x^{n-2}$.`,
          tex: t`x^2=x+1`,
          ask: {
            prompt: t`Put $a_n=x^n$ into the pattern. What must $x$ solve?`,
            options: [
              { tex: t`x^2=x+1` },
              {
                tex: t`x=x^2+1`,
                no: t`Divide $x^n=x^{n-1}+x^{n-2}$ by $x^{n-2}$. The left side becomes $x^2$.`,
              },
              { tex: t`x^2=2x`, no: t`$x^{n-2}/x^{n-2}$ is $1$, not $x$.` },
            ],
          },
        },
        {
          say: 'It has two roots.',
          tex: t`x_1=\frac{1+\sqrt5}2\approx1.618,\qquad x_2=\frac{1-\sqrt5}2\approx-0.618`,
        },
        {
          say: 'The pattern is linear, so any mix of two solutions is a solution too. Two starting values fix the mix.',
          tex: t`a_n=A\,x_1^n+B\,x_2^n`,
          ask: {
            prompt: 'How do you use both roots?',
            options: [
              { tex: t`a_n=A\,x_1^n+B\,x_2^n` },
              {
                tex: t`a_n=(x_1+x_2)^n`,
                no: t`$x_1+x_2=1$, so this never grows. Add solutions, do not add roots.`,
              },
              {
                tex: t`a_n=A\,x_1^n\,x_2^n`,
                no: 'A product of solutions does not solve a linear pattern. A sum does.',
              },
            ],
          },
        },
        {
          say: t`$x_2^n$ dies away, so in the end $a_n$ grows by a factor of $1.618$ each step. The chance of avoiding two losses in a row shrinks by $1.618/2$ each trade.`,
          tex: t`P_n=\frac{a_n}{2^n}\approx1.17\times0.809^n`,
          why: t`From $a_1=2$ and $a_2=3$ you get $a_0=1$, so $A+B=1$ and $Ax_1+Bx_2=2$. That gives $A=\dfrac{2-x_2}{x_1-x_2}\approx1.171$.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Second-order linear patterns',
      lines: [
        t`For $a_n=b\,a_{n-1}+c\,a_{n-2}$, solve $x^2=bx+c$.`,
        t`Two different roots: $a_n=Ax_1^n+Bx_2^n$. One double root: $a_n=(A+Bn)\,x_1^n$. The two starting values fix $A$ and $B$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a double root',
      ask: [t`Solve $a_n=\tfrac12a_{n-1}+\tfrac12a_{n+1}$ with $a_0=0$ and $a_N=1$.`],
      work: [
        t`Rewrite as $a_{n+1}=2a_n-a_{n-1}$. Then $x^2-2x+1=0$ has the double root $1$, so $a_n=A+Bn$. The ends give $a_n=\tfrac nN$, a straight line. This will be the fair gambler in the next section.`,
      ],
    },
    { kind: 'widget', id: 'streaks' },
  ],
  problems: [
    {
      ask: [t`Solve $a_n=3a_{n-1}-2a_{n-2}$ with $a_0=0$ and $a_1=1$.`],
      work: [
        t`$x^2-3x+2=0$ gives $1$ and $2$. $a_n=A+B2^n$ with $A+B=0$ and $A+2B=1$. So $a_n=2^n-1$.`,
      ],
    },
    {
      ask: [
        t`In how many ways can you climb $n$ stairs taking one or two at a time? How many for $10$ stairs?`,
      ],
      work: [
        t`Look at the last move: $s_n=s_{n-1}+s_{n-2}$ with $s_1=1$, $s_2=2$. That is $1,2,3,5,8,13,21,34,55,89$, so $89$.`,
      ],
    },
    {
      ask: [t`Solve $a_n=4a_{n-1}-4a_{n-2}$ with $a_0=1$ and $a_1=4$.`],
      work: [
        t`$x^2-4x+4=(x-2)^2$, a double root. $a_n=(A+Bn)2^n$, $A=1$, $2(1+B)=4$, so $B=1$ and $a_n=(n+1)2^n$.`,
      ],
    },
    {
      ask: [
        t`A biased coin shows heads with probability $p$. Let $q_n$ be the chance of no two heads in a row in $n$ tosses. Find a recursion.`,
      ],
      hint: 'Split on how the list starts: T, or HT.',
      work: [
        { tex: t`q_n=(1-p)\,q_{n-1}+p(1-p)\,q_{n-2},\qquad q_0=q_1=1` },
        t`Check with $p=\tfrac12$: $q_2=\tfrac12+\tfrac14=\tfrac34$, which is right.`,
      ],
    },
    {
      ask: [
        t`A share is in a calm or wild state. Each day it stays in its state with probability $0.9$ and switches with probability $0.1$. It is calm today. What is the chance $c_n$ that it is calm after $n$ days?`,
      ],
      work: [
        t`$c_n=0.9c_{n-1}+0.1(1-c_{n-1})=0.8c_{n-1}+0.1$. The resting point is $\tfrac12$. Measured from there the gap shrinks by $0.8$ a day:`,
        { tex: t`c_n=\tfrac12+\tfrac12(0.8)^n` },
        t`After $10$ days it is $0.554$. Today’s state is nearly forgotten. That is a Markov chain, and part 6 is full of them.`,
      ],
    },
  ],
};

const ruin: Section = {
  id: 'ruin',
  title: 'The gambler’s ruin',
  plain:
    'You bet one unit at a time until you reach a goal or lose everything. How likely is the goal? In a fair game, your share of the money. With even a small edge against you, almost never.',
  sources: [{ id: 'pishro-nik', at: 'ch. 14' }],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`You start with $i$ units and stop at $N$ or at $0$. Each bet wins one unit with probability $p$ and loses one with probability $q=1-p$, independently. Let $a_i$ be the chance of reaching $N$ first.`,
      ],
    },
    {
      kind: 'derive',
      id: 'ruin',
      title: 'Solve it completely',
      steps: [
        {
          say: 'Look one bet ahead.',
          tex: t`a_i=p\,a_{i+1}+q\,a_{i-1},\qquad a_0=0,\ a_N=1`,
        },
        {
          say: t`Write the left side as $p\,a_i+q\,a_i$ and collect differences.`,
          tex: t`a_{i+1}-a_i=\frac qp\,(a_i-a_{i-1})`,
          ask: {
            prompt: 'How does each step up compare with the one before it?',
            options: [
              { tex: t`a_{i+1}-a_i=\dfrac qp\,(a_i-a_{i-1})` },
              {
                tex: t`a_{i+1}-a_i=\dfrac pq\,(a_i-a_{i-1})`,
                no: t`From $p(a_{i+1}-a_i)=q(a_i-a_{i-1})$, divide by $p$.`,
              },
              { tex: t`a_{i+1}-a_i=a_i-a_{i-1}`, no: t`That is the fair case only, where $p=q$.` },
            ],
          },
        },
        {
          say: t`So the steps form a geometric list with ratio $r=q/p$. The first step is $a_1-a_0=a_1$. Add $i$ of them.`,
          tex: t`a_i=a_1\,(1+r+r^2+\cdots+r^{i-1})=a_1\,\frac{1-r^i}{1-r}`,
        },
        {
          say: t`Use $a_N=1$ to remove $a_1$.`,
          tex: t`a_i=\frac{1-(q/p)^i}{1-(q/p)^N}\qquad(p\ne q)`,
          ask: {
            prompt: t`Set $i=N$ and divide. What is $a_i$?`,
            options: [
              { tex: t`\dfrac{1-r^i}{1-r^N}` },
              {
                tex: t`\dfrac{1-r^N}{1-r^i}`,
                no: t`That is above $1$. Check the ends: $a_0$ must be $0$.`,
              },
              { tex: t`\dfrac{r^i}{r^N}`, no: t`At $i=0$ that is not zero.` },
            ],
          },
        },
        {
          say: t`If the game is fair, every step is equal and the answer is a straight line.`,
          tex: t`a_i=\frac iN\qquad(p=q=\tfrac12)`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Gambler’s ruin',
      lines: [
        t`Starting from $i$, with $r=q/p$, the chance to reach $N$ before $0$ is`,
        {
          tex: t`a_i=\begin{cases}\dfrac iN&p=\tfrac12\\[2ex]\dfrac{1-r^i}{1-r^N}&p\ne\tfrac12\end{cases}`,
        },
        t`The chance of ruin is $1-a_i$. The same sums from the other side show that playing for ever has probability zero.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a tiny edge, a long game',
      ask: [
        t`At roulette you win a bet on red with probability $\tfrac{18}{37}$. You have $50$ units and want $100$. How likely is it, one unit at a time? What if you bet all $50$ at once?`,
      ],
      work: [
        t`Here $r=\tfrac{19}{18}$.`,
        {
          tex: t`a_{50}=\frac{1-r^{50}}{1-r^{100}}=\frac1{1+r^{50}}\approx${reachTop(18 / 37, 50, 100).toFixed(3)}`,
        },
        t`One big bet gives $0.486$. When the game is against you, a long game lets the edge grind you down. So bold play is better, and not playing is best. When the edge is yours the opposite holds: bet small and often.`,
      ],
    },
    { kind: 'widget', id: 'ruin' },
    {
      kind: 'example',
      title: 'Example: against an endless bank',
      ask: [
        t`You have $i$ units, an edge $p>\tfrac12$, and no goal. What is the chance that you are ever ruined?`,
      ],
      work: [
        t`Let $N\to\infty$. Since $r<1$, $r^N\to0$ and $a_i\to1-r^i$. So`,
        { tex: t`P(\text{ruin})=\left(\frac qp\right)^i` },
        t`With $p=0.52$ and $10$ units this is $0.449$. With $50$ units it is $0.018$. The edge is the same. The capital decides whether you live to use it. If $p\le\tfrac12$ then ruin is certain, however rich you are. Bet sizing in topic 14.12 starts from here.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`You have $3$ units and your friend has $7$. You play a fair game until one is broke. What is your chance of winning everything?`,
      ],
      work: [t`$\tfrac{3}{10}$, your share of the money.`],
    },
    {
      ask: [
        t`A share price moves up or down one tick with equal chance. You bought and set a profit target $20$ ticks up and a stop $5$ ticks down. How often do you hit the target? What do you make on average?`,
      ],
      hint: t`Measure height from the stop: you start at $5$ and the top is at $25$.`,
      work: [
        t`$\tfrac5{25}=0.2$. On average $0.2\times20-0.8\times5=0$. No choice of stop and target makes money from a fair walk. It only changes how the wins and losses are shaped.`,
      ],
    },
    {
      ask: [
        t`With $p=0.6$ and $i=2$, find the chance of reaching $4$ before $0$. Check it against “winning by two” from the first section.`,
      ],
      work: [
        { tex: t`r=\tfrac23:\quad\frac{1-r^2}{1-r^4}=\frac1{1+r^2}=\frac{9}{13}\approx0.692` },
        t`The same as $\tfrac{p^2}{p^2+q^2}$. A lead of two from level is a ruin problem in the middle of $0$ to $4$.`,
      ],
    },
    {
      ask: [
        t`How much capital do you need, with $p=0.51$, to keep the chance of ever being ruined below $5\%$?`,
      ],
      work: [
        t`$\left(\tfrac{49}{51}\right)^i<0.05$ gives $i>\dfrac{\ln0.05}{\ln(49/51)}\approx74.9$. So $75$ units.`,
      ],
    },
    {
      ask: [t`Show that when $p$ is near $\tfrac12$, the formula for $p\ne q$ turns into $i/N$.`],
      work: [
        t`Put $r=1+h$ with $h$ small. Then $1-r^i\approx-ih$ and $1-r^N\approx-Nh$. The $h$ cancels and leaves $\tfrac iN$.`,
      ],
    },
    {
      ask: [
        t`Each bet is a draw with probability $d$, a win with $p$ and a loss with $q$. How does the chance of reaching $N$ change?`,
      ],
      work: [
        t`It does not, apart from $p+q$ now being below $1$. A draw leaves you where you are, so $a_i=pa_{i+1}+qa_{i-1}+da_i$, and the $d$ terms cancel. Only the ratio $q/p$ matters. Draws make the game longer, not different.`,
      ],
    },
  ],
};

export const RECURSION: readonly Section[] = [step, linear, ruin];

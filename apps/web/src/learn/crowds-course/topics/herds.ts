/** 16.3 Herding, 16.4 Power laws and crashes, 16.5 Thinking against the crowd. */
import type { Section } from '../../course/types';

const t = String.raw;

const herding: Section = {
  id: 'herding',
  title: 'Everyone is clever, and the crowd is wrong',
  plain:
    'Two restaurants stand side by side. One is empty, the other has a queue. You have heard good things about the empty one, but so many people cannot be wrong, so you join the queue. The person before you thought the same. This is not stupid. It is clever, for each of you. And together you may have learned nothing at all.',
  sources: [
    { id: 'power-laws', at: 'ch. 3' },
    { id: 'herd-behaviour', at: 'sections 2 to 4' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'A cascade',
      lines: [
        t`People choose one after another. Each has one private clue, right with chance $q>\tfrac12$, and sees what the others chose, but not their clues. A cascade begins when it is best to follow the others, whatever your own clue says.`,
      ],
    },
    {
      kind: 'derive',
      id: 'cascade',
      title: 'How soon do people stop thinking?',
      steps: [
        {
          say: t`The first person has only the clue, and follows it. So the second can read the first one’s clue from the choice. If the second clue disagrees, it is one against one, and we say that you then trust your own.`,
          tex: t`P(\text{two agree})=q^2+(1-q)^2`,
        },
        {
          say: t`Now two people chose A. You are third, and your clue says B. Count the clues.`,
          tex: t`\frac{P(A\mid AAB)}{P(B\mid AAB)}=\frac{q^2(1-q)}{(1-q)^2q}=\frac q{1-q}>1`,
          ask: {
            prompt: 'Two clues for A, one for B. What do you choose?',
            options: [
              { tex: t`A` },
              { tex: t`B`, no: 'Your clue is no better than theirs.' },
              { tex: t`\text{Toss a coin}`, no: 'It is two against one.' },
            ],
          },
          why: t`So you choose A with either clue. The fourth person knows this, and learns nothing from you. For the fourth it is still two clues for A. And so on, for ever. All knowledge that comes later is lost.`,
        },
        {
          say: t`If the first two disagree, it starts afresh. So the chance that the cascade is wrong is that of a wrong pair, among pairs that agree.`,
          tex: t`P(\text{wrong for ever})=\frac{(1-q)^2}{q^2+(1-q)^2}`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a hundred people, two opinions',
      ask: [
        t`Clues are right with chance $60\%$. How often does a long queue end up wrong? And if $101$ people voted in secret instead?`,
      ],
      work: [
        t`$\tfrac{0.16}{0.52}=31\%$. The secret vote is wrong in only $2\%$ of cases. The same people, the same clues. In the vote $101$ clues are counted, in the queue about two. The crowd is wise only while its members do not watch each other.`,
      ],
    },
    { kind: 'widget', id: 'queue' },
    {
      kind: 'text',
      lines: [
        t`A market is not quite a queue. The price moves as people buy, and that makes copying dearer, which slows a cascade. But nobody knows how many of the buyers had a clue. If you think that they all did, while most just followed, you see far more evidence than there is.`,
        t`People also move in groups at the same moment: friends, clients of one adviser, funds with the same model. Rama Cont and Jean-Philippe Bouchaud asked in 1997 what that does to prices.`,
      ],
    },
    {
      kind: 'derive',
      id: 'groups',
      title: 'What do groups do to the price?',
      steps: [
        {
          say: t`Link each pair of $N$ traders by chance, so that everyone has $c$ friends on average. Linked traders act as one. Let $S$ be the mean size of the group that a random trader is in. The trader counts one, and each friend brings a group of the same kind.`,
          tex: t`S=1+c\,S`,
          ask: {
            prompt: 'So how large is S?',
            options: [
              { tex: t`S=\tfrac1{1-c}` },
              { tex: t`S=1+c`, no: 'Friends have friends too.' },
              { tex: t`S=e^{c}`, no: 'Solve the line above for S.' },
            ],
          },
        },
        {
          say: t`Each group buys with chance $a$, sells with chance $a$, and else waits. The price follows the sum. A group of size $s$ brings variance $2as^2$.`,
          tex: t`\operatorname{Var}=2a\sum_{\text{groups}}s^2`,
        },
        {
          say: t`A group of size $s$ has $s$ members, and each of them sees size $s$. So the sum of $s^2$ is the sum over traders of their own group’s size.`,
          tex: t`\operatorname{Var}=2a\,N\,S=\frac{2aN}{1-c}`,
          why: t`With no friends, $c=0$, you get the variance of $N$ separate people. With $c=0.9$ it is ten times that. No one trades more often and there is no more news. And as $c$ comes near $1$ the group sizes follow a power law, with $P(\text{size}=s)\sim s^{-5/2}$, so the moves get fat tails.`,
        },
      ],
    },
    { kind: 'widget', id: 'groups' },
    {
      kind: 'example',
      title: 'Example: how much of the volatility is news?',
      ask: [
        t`A share has $30\%$ yearly volatility. You believe that news alone would give $13\%$. Which $c$ explains the rest in this model?`,
      ],
      work: [
        t`The variance is $\left(\tfrac{30}{13}\right)^2=5.3$ times larger, so $1-c=\tfrac1{5.3}$ and $c=0.81$. Four-fifths of a friend each. Studies of real order flow, which we meet in topic 17.5, also find that about $80\%$ of the activity is an answer to other activity.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, August 2007',
      ask: [
        t`From 6 to 9 August 2007 many share funds that run on models lost heavily, all at once, while the index hardly moved. On the 10th much of it came back. What happened?`,
      ],
      work: [
        t`No news explains it. The best account, by Amir Khandani and Andrew Lo, is that one large fund had to sell its book. Others held nearly the same shares, because they had learned from the same data. Their losses made them sell as well. Each had measured its risk as if it were alone. The missing number in every risk report was how many others hold the same.`,
      ],
    },
    {
      kind: 'care',
      title: 'Not every crowd is a herd',
      lines: [
        t`If a hundred people open umbrellas at once, they do not copy each other. It rains. Funds that all sell after a rate rise may each have thought for themselves. To speak of herding you must show that they would have acted differently had they not seen the others. That is hard with data and easy to claim on television.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`How often is the cascade wrong if clues are right with $70\%$? And $80\%$?`],
      work: [
        t`$\tfrac{0.09}{0.58}=15.5\%$ and $\tfrac{0.04}{0.68}=5.9\%$. In both cases that is only the wisdom of two people.`,
      ],
    },
    {
      ask: [
        t`Ten people have chosen A in a cascade. Then a public report appears, as good as one clue, and it says B. What does the next person do with a clue for B?`,
      ],
      work: [
        t`Choose B, or at least not be sure of A. The ten choices are worth two clues for A. Now there are two for B. So a long cascade can break on one small public fact. That is why fashions, and bubbles, end so suddenly.`,
      ],
    },
    {
      ask: [t`You run a meeting and want to know what people really think. What do you do?`],
      work: [
        t`Collect opinions in writing before anyone speaks. If people must speak, let the most junior begin. A judge’s clue is lost as soon as the boss has spoken.`,
      ],
    },
    {
      ask: [t`$c$ rises from $0.90$ to $0.95$. What happens to variance and volatility?`],
      work: [
        t`$\tfrac1{1-c}$ goes from $10$ to $20$. The variance doubles and the volatility grows by $41\%$. Near $1$, small changes in how much people talk make large changes in the market.`,
      ],
    },
    {
      ask: [t`For $c>1$ the formula $\tfrac1{1-c}$ is negative. What does the model do there?`],
      work: [
        t`The sum has no finite answer: one group now holds a finite share of all traders. When it sells there is nobody of similar size to buy. That is a crash in this model.`,
      ],
    },
  ],
};

const crashes: Section = {
  id: 'crashes',
  title: 'The last grain of sand',
  plain:
    'Drop sand on a table, grain by grain. A pile grows. Then one grain, like all the others, starts a slide that takes half the pile. Who is to blame, the grain? After each market crash people look for the news that did it. The sandpile says: look at the slope instead.',
  sources: [
    { id: 'power-laws', at: 'ch. 2, 4 and 5' },
    { id: 'power-law-data', at: 'sections 2 to 4' },
    { id: 'crash-points', at: 'sections 1 to 3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'The sandpile',
      lines: [
        t`Take a square board. Drop one grain at a time on a random field. A field with $4$ grains slips: it gives one to each neighbour. They may slip too. Grains at the edge fall off. The size of a slide is the number of slips. This is by Per Bak, Chao Tang and Kurt Wiesenfeld, 1987.`,
      ],
    },
    { kind: 'widget', id: 'pile' },
    {
      kind: 'example',
      title: 'Example: read the slides',
      ask: [
        t`On a board of $40$ by $40$ we dropped $30{,}000$ grains on a full pile. How large were the slides?`,
      ],
      work: [
        t`$57\%$ of grains did nothing. $26\%$ started more than $10$ slips, $12\%$ more than $100$, and $1.2\%$ more than $1000$. The largest had $5263$ slips, so fields slipped several times. There is no typical size. And note what nobody did: no one tuned the pile. It went to this edge by itself, and stays there. Physicists call it self-organised criticality.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Daniela Morar’s thesis puts traders in place of the fields and information in place of the sand: each passes on what has piled up. Whether markets really work so is open. But the lesson about blame stands. A small cause can have an effect of any size, if the system is loaded. So ask how loaded it is.`,
        t`In a market the load often has a plain name: debt.`,
      ],
    },
    {
      kind: 'derive',
      id: 'spiral',
      title: 'Why does a fall feed itself?',
      steps: [
        {
          say: t`Funds hold shares worth $A$, partly with borrowed money, at a leverage $L$: assets are $L$ times their own capital $E$. The lender demands that $L$ stays the same. Now prices fall by a share $x$.`,
          tex: t`E'=E-xA,\qquad A'=A-xA`,
        },
        {
          say: t`How much must they sell to be back at leverage $L$?`,
          tex: t`A'-L\,E'=(A-xA)-(A-LxA)=(L-1)\,xA`,
          ask: {
            prompt: 'Allowed assets are L times what is left of their capital, and LE = A.',
            options: [
              { tex: t`(L-1)xA` },
              { tex: t`xA`, no: 'That is what they lost, not what they must sell.' },
              { tex: t`LxA`, no: 'The fall already took xA away.' },
            ],
          },
          why: t`At $L=5$, a fall of $1\%$ forces sales of $4\%$ of everything they hold. They sell because it fell.`,
        },
        {
          say: t`Selling moves the price. If sales worth $D$ would push it down by all of its value, sales of $(L-1)xA$ push it by a share $gx$.`,
          tex: t`g=\frac{(L-1)A}{D}`,
        },
        {
          say: t`That new fall forces new sales, and so on. Add up all rounds.`,
          tex: t`x\,(1+g+g^2+\dots)=\frac{x}{1-g}`,
          why: t`This is the group formula from topic 16.3 again. At $g=0.5$ every fall is doubled. At $g=1$ there is no end: the market falls until someone without debt steps in, or a rule changes.`,
        },
      ],
    },
    { kind: 'widget', id: 'spiral' },
    {
      kind: 'example',
      title: 'Example: on the desk, how close to the edge?',
      ask: [
        t`Funds hold shares for ₹50,000 crore in a market where selling ₹1,000 crore moves the price by $1\%$. News takes $3\%$ off. What is the whole fall at leverage $1.5$, $2$ and $2.8$?`,
      ],
      work: [
        t`$D$ is ₹1,00,000 crore, so $\tfrac AD=0.5$. The echo $g$ is $0.25$, $0.5$ and $0.9$. The falls are $4\%$, $6\%$ and $30\%$. The news was the same. From a leverage of $2$ to $2.8$ nothing seems to happen for years, and every calm day makes the lender more generous.`,
      ],
    },
    {
      kind: 'derive',
      id: 'singular',
      title: 'Can a crash be announced by the rise before it?',
      steps: [
        {
          say: t`Suppose a crash would take a share $\kappa$ off the price, and comes in the next moment with chance $h\,dt$. While it does not come, the price must grow fast enough to pay for the danger. How fast, for a fair game?`,
          tex: t`\frac{dp}p=\kappa\,h(t)\,dt`,
          ask: {
            prompt: 'The gain while nothing happens must equal the expected loss.',
            options: [
              { tex: t`\kappa h\,dt` },
              { tex: t`h\,dt`, no: 'The crash does not take everything.' },
              { tex: t`-\kappa h\,dt`, no: 'Then nobody would hold it.' },
            ],
          },
          why: t`So a bubble can be rational. Everyone knows that it may burst, and is paid for waiting. The nearer the danger, the steeper the rise.`,
        },
        {
          say: t`Let the danger itself feed on imitation: the more act alike, the faster it spreads, $h'=b\,h^2$. Solve it.`,
          tex: t`\frac{d}{dt}\Big(\frac1h\Big)=-b\;\Rightarrow\;h=\frac1{b\,(t_c-t)}`,
          why: t`It does not just grow. It becomes infinite at a set time $t_c$. Johansen, Ledoit and Sornette build on this shape, add slow waves that get faster towards $t_c$, and fit it to prices before 1929 and 1987.`,
        },
      ],
    },
    {
      kind: 'care',
      title: 'Seen afterwards, every crash was announced',
      lines: [
        t`The full formula has seven free numbers. It will find a date in nearly any rising chart. Test it on all rises, and count also those that ended in peace. The same holds for power laws: a straight line on log paper is weak proof. A line drawn by least squares gives biased answers. Use maximum likelihood, choose where the tail begins with care, and compare with a rival such as the lognormal, as Clauset, Shalizi and Newman do.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: how well can you know a tail?',
      ask: [
        t`Ten years give $2500$ days. You use the worst $50$ and find a tail index of $3$. How sure is it, and what does it mean for a day twice as bad as your limit?`,
      ],
      work: [
        t`The error of Hill’s estimator from topic 4.5 is $\tfrac\alpha{\sqrt k}=\tfrac3{\sqrt{50}}=0.42$, so between $2.2$ and $3.8$. A day twice as bad happens on a share $2^{-\alpha}$ of the days beyond the limit: once in $4.6$ or once in $14$. A factor of three, from ten years of data.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Leverage is $4$. Prices fall $5\%$. How much of its holdings must a fund sell to be back at $4$? What share of its capital is gone?`,
      ],
      work: [
        t`$(4-1)\cdot5\%=15\%$ of what it held at the start, and it lost $4\cdot5\%=20\%$ of its capital.`,
      ],
    },
    {
      ask: [t`Now prices rise by $5\%$ and the same fund wants to stay at $4$. What does it do?`],
      work: [
        t`It buys $15\%$ more. The same rule pushes prices up in good times. This is a hedger who is short gamma, as in topic 11.4: buy high, sell low.`,
      ],
    },
    {
      ask: [
        t`Which two numbers could a regulator change in $g=(L-1)A/D$ in an hour? And in a year?`,
      ],
      work: [
        t`In an hour, almost only the demand for sales: pause trading or let lenders wait. A central bank can also buy, which raises $D$. In a year it can limit $L$, by asking for higher margins in calm times.`,
      ],
    },
    {
      ask: [
        t`Slides have $P(\text{size}>s)\approx C\,s^{-0.2}$ up to the size of the board. How much rarer is a slide ten times larger?`,
      ],
      work: [
        t`$10^{-0.2}=0.63$. Ten times larger is hardly rarer at all! For share returns with index $3$ it is a thousand times rarer. Not all power laws are equally wild.`,
      ],
    },
    {
      ask: [
        t`A bubble may burst with chance $2\%$ each month, and would then fall by half. What must it earn in a calm month to be fair? What does its chart look like?`,
      ],
      work: [
        t`$0.98\,(1+x)+0.02\cdot0.5=1$ gives $x\approx1.02\%$, or $13\%$ a year with hardly a bad month. It looks like the best and safest asset that there is.`,
      ],
    },
  ],
};

const against: Section = {
  id: 'against',
  title: 'Right is not enough',
  plain:
    'In an exam you get points for the right answer. In a market you get nothing for the right answer if everyone else has it too. It is already in the price. You are paid only for being right where most are wrong. That sounds like an invitation to disagree. It is the opposite: a warning that each time you disagree, someone is wrong, and it may well be you.',
  sources: [
    { id: 'bhansali', at: 'ch. 4 to 7' },
    { id: 'trades-quotes', at: 'ch. 20.2' },
  ],
  blocks: [
    {
      kind: 'table',
      head: ['', 'Same view as the crowd', 'Against the crowd'],
      rows: [
        ['You are right', 'You earn the market return', 'You earn more'],
        ['You are wrong', 'You lose with everyone', 'You lose alone'],
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Rupal Bhansali builds her book on this small table. Doing the opposite of the crowd out of principle is not the idea. The idea is to do the work, reach a view of your own, and act only where it differs and where you can say what the others have misread.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a win that was a loss',
      ask: [
        t`On 3 June 2024 the Nifty rose over $3\%$, after exit polls promised a very large majority for the ruling alliance. The next day the alliance won, and the index fell almost $6\%$. Why?`,
      ],
      work: [
        t`The price held more than a win. It held the size that the polls had promised, and the count was far closer. Whoever bought because “they will win” was right and lost. Never ask only what will happen. Ask what will happen compared with what the price already says.`,
      ],
    },
    {
      kind: 'derive',
      id: 'trust',
      title: 'How much of your disagreement should you believe?',
      steps: [
        {
          say: t`A share is worth $v$. The crowd says $v+e_c$, and that is the price. You say $v+e_y$. Both have errors with mean zero. You see only the difference $d$. What does it contain?`,
          tex: t`d=(v+e_y)-(v+e_c)=e_y-e_c`,
          ask: {
            prompt: 'The value drops out. What is left?',
            options: [
              { tex: t`e_y-e_c` },
              { tex: t`v-e_c`, no: 'The value is in both views.' },
              { tex: t`e_y`, no: 'The crowd errs too.' },
            ],
          },
          why: t`Read it slowly. Your disagreement is made of two mistakes, theirs and yours. Nothing else is in it.`,
        },
        {
          say: t`What you earn is value less price, $-e_c$. The best guess of it from $d$ is a line, as in topic 5.5: $\beta d$ with`,
          tex: t`\beta=\frac{\operatorname{Cov}(-e_c,\,d)}{\operatorname{Var}(d)}`,
        },
        {
          say: t`Let the errors have sizes $\sigma_c$ and $\sigma_y$, and correlation $\rho$.`,
          tex: t`\beta=\frac{\sigma_c^2-\rho\,\sigma_c\sigma_y}{\sigma_c^2+\sigma_y^2-2\rho\,\sigma_c\sigma_y}`,
          why: t`If you are as good as the crowd and think for yourself, believe half. If your error is twice as large, believe a fifth.`,
        },
        {
          say: t`When is your view worth nothing at all?`,
          tex: t`\beta=0\iff\rho\,\sigma_y=\sigma_c`,
          why: t`Your error may be twice the crowd’s, and correlated $0.5$ with it: you read the same news, only worse. Then your disagreement carries no information. A little worse still, and the right thing is to bet against yourself.`,
        },
      ],
    },
    { kind: 'widget', id: 'trust' },
    {
      kind: 'result',
      title: 'Two ways to have an edge',
      lines: [
        t`Make $\sigma_y$ small: know more than the crowd, which is hard in a share that a hundred analysts follow. Or make $\rho$ small: be wrong for other reasons than they are. Read what they do not read, ask in another order, look where nobody looks. A weak view that is independent beats a good view that is a copy.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: right, and ruined',
      ask: [
        t`A share costs ₹100 and is worth ₹60. You are sure of it, and right. You sell it short with ₹100 of capital per share, and your broker wants $30\%$ of the price as margin. Before it falls, it rises to ₹160. What happens?`,
      ],
      work: [
        t`At a price $P$ you have $200-P$ left. The broker closes you when this is below $0.3P$, so at $P=\tfrac{200}{1.3}$, or ₹154. You lose $54\%$ of your capital on an idea that was correct. With half the size you would have come through. A gap in value says nothing about when it closes, so size for the path and not for the end.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`John Maynard Keynes compared the market with a newspaper contest in which you win by picking the faces that most others will pick. You do not choose whom you like. You choose what the average expects the average to choose. Here is that contest in numbers: name a number from $0$ to $100$, and the one closest to two-thirds of the mean wins.`,
      ],
    },
    { kind: 'widget', id: 'guess' },
    {
      kind: 'example',
      title: 'Example: how deep does the crowd think?',
      ask: [
        t`If everyone names a random number the mean is $50$. What does a player say who thinks one step, two steps, for ever? What wins in reality?`,
      ],
      work: [
        t`$33$, then $22$, and for ever leads to $0$. The Financial Times ran the game for Richard Thaler in 1997. The mean was $18.9$ and $13$ won. Zero is what pure logic says, and it loses. In a bubble, logic says sell. The winner sells just before the others do.`,
      ],
    },
    {
      kind: 'care',
      title: 'Questions before you stand alone',
      lines: [
        t`Who sells to me, and what may they know? What exactly has the crowd misread? What would show me that I am wrong, and will I see it? When does the truth come out? How much can I lose before that? Bhansali starts with reasons to say no, since a list of reasons to say yes is easy to write for anything.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`The crowd’s error is $10\%$, yours $10\%$, with correlation $0.9$. You say $20\%$ below value. What do you expect to earn?`,
      ],
      work: [
        t`$\beta$ is still $\tfrac12$ by symmetry, so $10\%$. But a disagreement of $20\%$ is then very rare: its standard deviation is $10\sqrt{2\cdot0.1}=4.5\%$. When you suddenly differ by four and a half of these, first look for an error in your sheet.`,
      ],
    },
    {
      ask: [
        t`Of $100$ shares $10$ are truly mispriced. Your study finds $80\%$ of them, and also flags $20\%$ of the fair ones. What share of your finds is real?`,
      ],
      work: [
        t`$8$ real against $18$ false, so $31\%$. By Bayes, topic 1.5. To do better, cut the false alarms: a second, different check that lets only a quarter of them pass gives $8$ against $4.5$, which is $64\%$.`,
      ],
    },
    {
      ask: [
        t`A bookmaker’s odds say $70\%$ for a team. You are sure that it will win more often than not. Do you bet on it?`,
      ],
      work: [
        t`Not for that reason. You need to believe more than $70\%$. If you believe $60\%$, the good bet is on the other side, although you think that it will lose.`,
      ],
    },
    {
      ask: [
        t`Show that $\beta$ for two views without correlation is the rule for mixing two measurements by precision.`,
      ],
      work: [
        t`$\beta=\tfrac{\sigma_c^2}{\sigma_c^2+\sigma_y^2}=\tfrac{1/\sigma_y^2}{1/\sigma_c^2+1/\sigma_y^2}$. Your weight is your precision over the total. This is the Bayesian mean of topic 5.6, and the core of the Black–Litterman portfolio.`,
      ],
    },
    {
      ask: [
        t`In the guessing game half of the players think one step and half two steps. What should you say?`,
      ],
      work: [
        t`The mean is $\tfrac{33.3+22.2}2=27.8$ and two-thirds of it are $18.5$. You need to be one step ahead, not ten.`,
      ],
    },
  ],
};

export const HERDING = [herding];
export const CRASHES = [crashes];
export const AGAINST = [against];

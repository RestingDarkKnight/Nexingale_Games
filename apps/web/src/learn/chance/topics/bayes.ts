/** 1.5 Bayes' rule: turning a conditional round, in odds, and in the classic puzzles. */
import type { Section } from '../../course/types';
import { posterior } from '../maths';

const t = String.raw;

const rule: Section = {
  id: 'bayes',
  title: 'Turning it round',
  plain:
    'You often know how likely the evidence is if a claim is true. You want how likely the claim is, now that you have the evidence. Bayes’ rule turns one into the other, and it needs one more thing: how likely the claim was before.',
  sources: [{ id: 'pishro-nik', at: '1.4.3' }],
  blocks: [
    {
      kind: 'derive',
      id: 'bayes',
      title: 'Two ways to write “both”',
      steps: [
        {
          say: t`Let $H$ be a claim and $E$ the evidence. Write the chance of both in two ways.`,
          tex: t`P(H\mid E)\,P(E)=P(H\cap E)=P(E\mid H)\,P(H)`,
        },
        {
          say: 'Divide.',
          tex: t`P(H\mid E)=\frac{P(E\mid H)\,P(H)}{P(E)}`,
          ask: {
            prompt: t`Solve for $P(H\mid E)$.`,
            options: [
              { tex: t`\dfrac{P(E\mid H)\,P(H)}{P(E)}` },
              {
                tex: t`\dfrac{P(E\mid H)\,P(E)}{P(H)}`,
                no: t`Divide by what multiplies $P(H\mid E)$ on the left, which is $P(E)$.`,
              },
              {
                tex: t`P(E\mid H)`,
                no: 'Swapping the two sides of the bar for free is exactly the mistake the rule corrects.',
              },
            ],
          },
        },
        {
          say: t`$P(E)$ is found by splitting into “$H$ true” and “$H$ false”.`,
          tex: t`P(E)=P(E\mid H)P(H)+P(E\mid H^c)P(H^c)`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Bayes’ rule',
      lines: [
        t`For a partition $H_1,\dots,H_n$ and evidence $E$ with $P(E)>0$,`,
        { tex: t`P(H_j\mid E)=\frac{P(E\mid H_j)\,P(H_j)}{\sum_iP(E\mid H_i)\,P(H_i)}` },
        t`$P(H_j)$ is the prior, what you believed before. $P(E\mid H_j)$ is the likelihood, how well $H_j$ predicted the evidence. $P(H_j\mid E)$ is the posterior, what you should believe now.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a crash alarm',
      ask: [
        t`Crashes happen on $1\%$ of days. An alarm rings before $90\%$ of crashes. It also rings on $5\%$ of ordinary days. It has just rung. How likely is a crash?`,
      ],
      work: [
        {
          tex: t`P(C\mid R)=\frac{0.9(0.01)}{0.9(0.01)+0.05(0.99)}=\frac{0.009}{0.0585}\approx${posterior(0.01, 0.9, 0.05).toFixed(3)}`,
        },
        t`Only about $15\%$. Think of $10{,}000$ days. There are $100$ crashes, and $90$ of them set it off. There are $9{,}900$ ordinary days, and $495$ of those set it off too. So of $585$ rings, $90$ are real.`,
      ],
    },
    { kind: 'widget', id: 'alarm' },
    {
      kind: 'care',
      title: 'The base rate',
      lines: [
        t`Most people answer $90\%$ or $95\%$. They look at how good the alarm is and forget how rare the event is. When something is rare, even a good test gives mostly false alarms. In counting words like “one in a hundred days” the mistake nearly disappears, so use counts when you explain it.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the trader with a good year',
      ask: [
        t`One trader in $20$ has real skill and beats the market in $70\%$ of years. The others do so in $50\%$. A trader beats it five years in a row. How likely is it that they have skill?`,
      ],
      work: [
        {
          tex: t`\frac{0.05(0.7)^5}{0.05(0.7)^5+0.95(0.5)^5}\approx${posterior(0.05, 0.7 ** 5, 0.5 ** 5).toFixed(3)}`,
        },
        'Five perfect years, and it is still more likely luck. With one trader the record looks amazing. Among hundreds of traders without skill, some will have one like it.',
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A disease affects $1$ in $1000$. A test finds it $99\%$ of the time and is wrong for $1\%$ of healthy people. You test positive. How likely is it that you are ill?`,
      ],
      work: [
        {
          tex: t`\frac{0.001(0.99)}{0.001(0.99)+0.999(0.01)}\approx${posterior(0.001, 0.99, 0.01).toFixed(3)}`,
        },
        t`About $9\%$.`,
      ],
    },
    {
      ask: [
        'One of three cards is red on both sides, one is black on both sides, and one is red on one side only. You draw a card and see a red face. What is the chance that the other side is red?',
      ],
      hint: 'You are looking at a face, not at a card.',
      work: [
        t`$P(\text{red}\mid RR)=1$ and $P(\text{red}\mid RB)=\tfrac12$, with priors of $\tfrac13$ each:`,
        { tex: t`\frac{\frac13\cdot1}{\frac13\cdot1+\frac13\cdot\frac12}=\frac23` },
      ],
    },
    {
      ask: [
        t`Venue X gets $60\%$ of orders and fills $90\%$ of them. Venue Y gets the rest and fills $70\%$. An order was not filled. Where was it probably sent?`,
      ],
      work: [
        {
          tex: t`P(Y\mid\text{not filled})=\frac{0.4(0.3)}{0.4(0.3)+0.6(0.1)}=\frac{0.12}{0.18}=\frac23`,
        },
      ],
    },
    {
      ask: [
        t`Informed traders send $20\%$ of buy and sell orders. When a share is about to rise, they always buy. The others buy or sell with equal chance. You think a rise is as likely as a fall. A buy order arrives. How likely is a rise now?`,
      ],
      hint: t`$P(\text{buy}\mid\text{rise})=0.2+0.8\times0.5$.`,
      work: [
        t`$P(\text{buy}\mid\text{rise})=0.6$. If a fall is coming the informed all sell, so $P(\text{buy}\mid\text{fall})=0.4$.`,
        { tex: t`P(\text{rise}\mid\text{buy})=\frac{0.5(0.6)}{0.5(0.6)+0.5(0.4)}=0.6` },
        'This is why a market maker raises both quotes after a buy, and why a spread exists even with no costs. Topic 18.1 builds it into a full model.',
      ],
    },
    {
      ask: [
        t`In the alarm example, how low must the false alarm rate be for a ring to mean a crash with probability one half?`,
      ],
      work: [
        t`The two kinds of ring must be equally common: $0.99f=0.009$, so $f\approx0.0091$. The alarm may ring on fewer than one ordinary day in a hundred.`,
      ],
    },
  ],
};

const odds: Section = {
  id: 'odds',
  title: 'Bayes in odds',
  plain:
    'Written in odds, Bayes’ rule is one multiplication. Each piece of evidence multiplies your odds by how much better one story explains it than the other. You can do it in your head.',
  sources: [{ id: 'pishro-nik', at: '1.4.3' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Odds',
      lines: [
        t`The odds of $H$ are $\dfrac{P(H)}{P(H^c)}$. A probability of $0.75$ is odds of $3$, said “three to one”. Going back, odds of $o$ mean a probability of $\dfrac o{1+o}$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'odds',
      title: 'The denominator cancels',
      steps: [
        {
          say: t`Write Bayes’ rule for $H$ and for “not $H$”.`,
          tex: t`P(H\mid E)=\frac{P(E\mid H)P(H)}{P(E)},\quad P(H^c\mid E)=\frac{P(E\mid H^c)P(H^c)}{P(E)}`,
        },
        {
          say: 'Divide one by the other. The hard part, the chance of the evidence itself, drops out.',
          tex: t`\frac{P(H\mid E)}{P(H^c\mid E)}=\frac{P(H)}{P(H^c)}\times\frac{P(E\mid H)}{P(E\mid H^c)}`,
          ask: {
            prompt: 'What multiplies the prior odds?',
            options: [
              { tex: t`\dfrac{P(E\mid H)}{P(E\mid H^c)}` },
              {
                tex: t`\dfrac{P(H\mid E)}{P(E)}`,
                no: t`$P(E)$ was in both fractions and has cancelled.`,
              },
              {
                tex: t`\dfrac{P(E\mid H)}{1-P(E\mid H)}`,
                no: t`Compare how well the two stories predict the same evidence. $1-P(E\mid H)$ is about other evidence.`,
              },
            ],
          },
        },
        {
          say: 'With two pieces of evidence that are independent given each story, multiply twice.',
          tex: t`\text{odds after}=\text{odds before}\times L_1\times L_2`,
          why: t`$P(E_1\cap E_2\mid H)=P(E_1\mid H)P(E_2\mid H)$, and the same for $H^c$. The ratio splits into $L_1L_2$. The order in which the evidence comes makes no difference.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Odds form',
      lines: [
        { tex: t`\text{posterior odds}=\text{prior odds}\times\text{likelihood ratio}` },
        t`A likelihood ratio of $1$ is no evidence at all. Evidence is strong only if one story predicts it much better than the other.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the alarm, in one line',
      ask: [
        'Redo the crash alarm: 1% base rate, 90% hits, 5% false alarms. Then let a second, independent alarm of the same kind ring as well.',
      ],
      work: [
        t`Prior odds $1:99$. Each ring multiplies by $0.90/0.05=18$.`,
        t`One ring: $18:99$, which is $\tfrac{18}{117}=0.154$. Two rings: $324:99$, which is $0.766$.`,
        'One alarm is weak because the event is rare. Two that truly fail for different reasons are strong. If both read the same data feed, the second ring adds little.',
      ],
    },
    { kind: 'widget', id: 'coin-evidence' },
    {
      kind: 'text',
      lines: [
        t`Take logs and the multiplication becomes addition: each fact adds $\log L$ to the score. A running score that you stop when it is high or low enough is a real method for testing, and logistic regression in topic 15.3 is the same idea with weights learned from data.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Your odds for a rise are $1:1$. A signal comes that is twice as likely before a rise as before a fall. What is your probability now? After three such signals, independent given the direction?`,
      ],
      work: [t`Odds $2:1$, so $\tfrac23$. After three, $8:1$, so $\tfrac89$.`],
    },
    {
      ask: [
        t`A coin is fair with prior probability $0.9$ and two-headed otherwise. How many heads in a row before you think it is probably two-headed?`,
      ],
      work: [
        t`Prior odds for two-headed are $1:9$. Each head multiplies by $2$. You need $2^n>9$, so $n=4$. One tail and the odds drop to zero.`,
      ],
    },
    {
      ask: [
        t`A witness is right $80\%$ of the time. $15\%$ of cabs are blue and $85\%$ green. The witness says “blue”. How likely is blue?`,
      ],
      work: [
        t`Prior odds $15:85$, likelihood ratio $0.8/0.2=4$. Posterior $60:85$, so $\tfrac{60}{145}\approx0.41$. Green is still more likely.`,
      ],
    },
    {
      ask: [t`If your prior probability for a claim is exactly $0$, what can evidence do?`],
      work: [
        t`Nothing. Zero times any ratio is zero. The same goes for certainty. This is why it is wise to leave a little weight on “my model is wrong”.`,
      ],
    },
    {
      ask: [
        t`A signal has likelihood ratio $L$ if it fires. Can its silence also be evidence? Take $P(\text{fires}\mid H)=0.9$ and $P(\text{fires}\mid H^c)=0.5$.`,
      ],
      work: [
        t`Yes. Silence has ratio $\tfrac{0.1}{0.5}=0.2$, which counts against $H$ five to one. Firing gives only $1.8$. Here the dog that did not bark is the stronger clue.`,
      ],
    },
  ],
};

const puzzles: Section = {
  id: 'puzzles',
  title: 'Puzzles that fool people',
  plain:
    'Three famous puzzles, each hiding a real mistake. The cure is the same every time: write down how the news reached you, not only what it said.',
  sources: [{ id: 'pishro-nik', at: '1.4.5' }],
  blocks: [
    { kind: 'head', title: 'Monty Hall' },
    {
      kind: 'text',
      lines: [
        'There is a prize behind one of three doors. You pick door 1. The host, who knows where the prize is, opens another door and shows that it is empty. You may switch. Should you?',
      ],
    },
    {
      kind: 'derive',
      id: 'monty',
      title: 'The host’s rule is the evidence',
      steps: [
        {
          say: t`Say the host opens door 3. Let $H_i$ be “the prize is behind door $i$”. All three start equal.`,
          tex: t`P(H_1)=P(H_2)=P(H_3)=\tfrac13`,
        },
        {
          say: 'How likely was the host to open door 3 in each case? If the prize is behind 1 they could open 2 or 3.',
          tex: t`P(\text{opens }3\mid H_1)=\tfrac12`,
        },
        {
          say: 'If it is behind 2 they had no choice, since they never open your door or the prize.',
          tex: t`P(\text{opens }3\mid H_2)=1`,
          ask: {
            prompt:
              'The prize is behind door 2 and you hold door 1. How likely is it that the host opens door 3?',
            options: [
              { tex: '1' },
              {
                tex: t`\tfrac12`,
                no: 'Door 2 has the prize and door 1 is yours. Only door 3 is left to open.',
              },
              {
                tex: t`\tfrac13`,
                no: 'That would be a host who opens any door at random. This one follows a rule.',
              },
            ],
          },
        },
        {
          say: 'So door 2 predicted what you saw twice as well as door 1. The odds double.',
          tex: t`P(H_2\mid\text{opens }3)=\frac{\frac13\cdot1}{\frac13\cdot\frac12+\frac13\cdot1}=\frac23`,
        },
      ],
    },
    { kind: 'widget', id: 'monty' },
    {
      kind: 'care',
      title: 'Change the host, change the answer',
      lines: [
        t`Suppose the host does not know, opens a door at random, and it happens to be empty. Then $P(\text{opens 3, empty}\mid H_1)=P(\text{opens 3, empty}\mid H_2)$ and it is $\tfrac12$ either way. You saw the same thing, but it means something else.`,
      ],
    },
    { kind: 'head', title: 'Two children' },
    {
      kind: 'example',
      title: 'At least one girl',
      ask: [
        'A family has two children. (a) The older is a girl. (b) You ask “is at least one a girl?” and hear yes. In each case, what is the chance that both are girls?',
      ],
      work: [
        t`(a) Two families are left, $GG$ and $GB$: $\tfrac12$. (b) Three are left, $GG$, $GB$ and $BG$: $\tfrac13$.`,
        t`And if you just happen to meet one of the children in the street and she is a girl? Then $GG$ predicts that twice as well as $GB$ or $BG$ does, and the answer is $\tfrac12$ again. What you were told is the same as in (b). How you came to know it is not.`,
      ],
    },
    { kind: 'head', title: 'Simpson’s paradox' },
    {
      kind: 'table',
      head: ['Fills', 'Small orders', 'Large orders', 'All orders'],
      rows: [
        ['Broker A', '81 of 87 (93%)', '192 of 263 (73%)', '273 of 350 (78%)'],
        ['Broker B', '234 of 270 (87%)', '55 of 80 (69%)', '289 of 350 (83%)'],
      ],
    },
    {
      kind: 'text',
      lines: [
        'Broker A is better with small orders. Broker A is better with large orders. Yet broker B is better overall. How?',
        t`Both totals are weighted averages. A was mostly sent the hard, large orders and B the easy ones. The rate you want is the one for the order in your hand. If you do not know its size, weigh both brokers with the same mix of sizes. (The numbers come from a famous study of kidney stone treatments. Here they wear a trading coat.)`,
      ],
    },
    {
      kind: 'result',
      title: 'Why it can happen',
      lines: [
        { tex: t`P(F\mid A)=\sum_iP(F\mid A,B_i)\,P(B_i\mid A)` },
        t`The weights $P(B_i\mid A)$ depend on $A$. Winning in every case does not mean winning the average, if the cases are met in different proportions.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        'There are 100 doors. You pick one and the host opens 98 empty ones. What is the chance that switching wins?',
      ],
      work: [
        t`You were right with probability $\tfrac1{100}$ and the host’s action never changes that, since they can always do it. The other door holds the remaining $\tfrac{99}{100}$.`,
      ],
    },
    {
      ask: [
        'Three prisoners, A, B and C. One, chosen at random, will be freed. A asks the guard to name one of the others who will not be freed. The guard says “B”. A thinks their chance rose from 1/3 to 1/2. Did it?',
      ],
      work: [
        t`No. It is Monty Hall with A’s own place as the chosen door. A stays at $\tfrac13$ and C moves to $\tfrac23$. The guard could always name someone, so A learned nothing about A.`,
      ],
    },
    {
      ask: [
        'A bag holds one ball, black or white with equal chance. You add a white ball, shake, and draw a white one. What is the chance that the ball left inside is white?',
      ],
      work: [
        t`If the first was white, you draw white for sure. If black, with probability $\tfrac12$. The odds are $2:1$, so $\tfrac23$.`,
      ],
    },
    {
      ask: [
        'Weigh both brokers with the same mix of sizes: of all 700 orders, 357 were small and 343 large. Which one is better, and by how much?',
      ],
      work: [
        t`A: $0.51\times0.931+0.49\times0.730\approx${(((81 / 87) * 357 + (192 / 263) * 343) / 700).toFixed(3)}$. B: $0.51\times0.867+0.49\times0.688\approx${(((234 / 270) * 357 + (55 / 80) * 343) / 700).toFixed(3)}$. Broker A fills about five in a hundred more.`,
      ],
    },
    {
      ask: [
        'A fund shows you its ten year record, which beats the market. You later learn that funds with bad records are quietly closed. What should you do with the record?',
      ],
      work: [
        t`Ask how likely you were to see a good record. If the bad ones are never shown, then $P(\text{shown a good record})$ is high whether or not the fund has skill, and the likelihood ratio is close to $1$. It is almost no evidence. This is survivorship bias.`,
      ],
    },
  ],
};

export const BAYES: readonly Section[] = [rule, odds, puzzles];

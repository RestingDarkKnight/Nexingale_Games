/** The trade up to the order: the idea, the evidence, the price, the size. */
import type { Section } from '../../course/types';

const t = String.raw;

const idea: Section = {
  id: 'idea',
  title: 'Everyone is afraid of one night',
  plain:
    'A company reports its results in ten days. Nobody knows what it will say, so people buy options as insurance, and options get dear. Every trade starts with a sentence of the kind: they are wrong because. Here is ours: people pay too much for insurance against a night that scares them. It may be true. This course follows that one sentence from the first thought to the last rupee. You make the choices, and they stay with you until the end.',
  sources: [
    { id: 'bhansali', at: 'ch. 1' },
    { id: 'natenberg', at: 'ch. 6' },
    { id: 'hull', at: '20.8' },
  ],
  blocks: [
    {
      kind: 'table',
      head: ['What you see today', ''],
      rows: [
        ['The share', '₹1000'],
        ['Results', 'In the night after trading day 10'],
        ['The options', 'End after 21 trading days, one lot is 250 shares'],
        ['Call and put at 1000', '₹39.20 each'],
        ['Implied volatility', '34%'],
        ['Implied volatility of options that end before the results', '22%'],
        ['Your money', '₹10 lakh'],
      ],
    },
    {
      kind: 'text',
      lines: [
        t`The company, the prices and the nights are made up. We know the truth behind them, and show it at the end. Until then you know only what a trader would know.`,
      ],
    },
    {
      kind: 'derive',
      id: 'night',
      title: 'How large a night do the prices expect?',
      steps: [
        {
          say: t`Variances of separate days add, topic 3.3. An option over $T=21$ days sees $20$ to $21$ quiet days and one special night. Let $\sigma_q$ be the quiet yearly volatility and $m$ the size of the night, one standard deviation.`,
          tex: t`\sigma_{\text{imp}}^2\,\tfrac{21}{252}=\sigma_q^2\,\tfrac{21}{252}+m^2`,
        },
        {
          say: t`Options that end before the results do not contain the night. So they show $\sigma_q=22\%$. Solve for $m$.`,
          tex: t`m=\sqrt{\big(\sigma_{\text{imp}}^2-\sigma_q^2\big)\tfrac{21}{252}}`,
          ask: {
            prompt: 'What may you subtract?',
            options: [
              { tex: t`\text{variances}` },
              {
                tex: t`\text{volatilities}`,
                no: 'Standard deviations do not add, so they do not subtract.',
              },
              { tex: t`\text{prices}`, no: 'The two options have different ends.' },
            ],
          },
        },
        {
          say: t`Put in the numbers.`,
          tex: t`m=\sqrt{(0.1156-0.0484)\cdot\tfrac1{12}}=7.5\%`,
          why: t`So prices say: a typical move of ₹75 in that one night. That is as much as $29$ normal days together, since $\big(\tfrac{7.5}{1.39}\big)^2=29$. The word “implied volatility of 34%” hides it. You found it with one subtraction.`,
        },
      ],
    },
    { kind: 'widget', id: 'crush' },
    {
      kind: 'text',
      lines: [
        t`Now the crowd. Who buys here? Owners of the share who cannot sleep. People who hope for a big win from a small stake. Both care little if they pay ₹39 or ₹32. Who sells? Market makers, who do not want a pile of this, topic 18.2. So the price may be too high, and stay so. That is a reason. “It looks high” is none.`,
      ],
    },
    {
      kind: 'definition',
      term: 'A straddle',
      lines: [
        t`A call and a put with the same strike and the same end. Whoever sells one gets ₹78.40 here and pays the distance of the share from ₹1000 at the end. It is a bet on the size of a move and not on its direction, topic 9.9.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: write the idea down',
      ask: [
        t`Put the idea in four lines: what the price says, what you think, why others are wrong, and what would prove you wrong.`,
      ],
      work: [
        t`The price says: a night of $7.5\%$. I think: nearer to $6\%$. Why: those who buy pay for sleep and dreams, and those who sell are full. I am wrong if past nights of this company were as large as $7.5\%$, or if I learn of a reason why this one is special. Now date it and do not touch it again. After the night you will remember it differently.`,
      ],
    },
    { kind: 'widget', id: 'side' },
    {
      kind: 'example',
      title: 'Example: against whom?',
      ask: [
        t`A friend sells because “fear is always overpriced”. In March 2020 options were at their dearest in years, and then markets moved even more than they said. What is missing in the sentence?`,
      ],
      work: [
        t`A price. Fear is sometimes too dear and sometimes too cheap. Vineer Bhansali warns of the lazy contrarian: being against the crowd is worth nothing by itself. You need to be different and right, topic 16.5.`,
      ],
    },
    {
      kind: 'care',
      title: 'Passing is a trade as well',
      lines: [
        t`Most ideas should end here or in the next chapter. You lose nothing by not trading. If each of the next steps leaves something of the edge, go on. If one of them eats it, stop. That is what all these steps are for.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Another share has $40\%$ implied volatility for an option of $42$ days with results inside, and $25\%$ quiet. Which night do prices expect? Books: volatility and chance.`,
      ],
      work: [t`$\sqrt{(0.16-0.0625)\cdot\tfrac{42}{252}}=12.7\%$.`],
    },
    {
      ask: [
        t`Which implied volatility will the 21-day option of our share show on the morning after the results, if nothing else changes?`,
      ],
      work: [
        t`$22\%$. The night is over and only quiet days are left. This fall from $42\%$, on the evening before, is called the crush. Nobody can profit from knowing it: it is in the price of all.`,
      ],
    },
    {
      ask: [
        t`The evening before the results $11$ days are left. Show that the option shows $42\%$ then, though nobody has become more afraid.`,
      ],
      work: [
        t`Variance left: $0.0484\cdot\tfrac{11}{252}+0.075^2=0.00211+0.00563=0.00774$. A year of that is $0.00774\cdot\tfrac{252}{11}=0.177$, and its root $42\%$. The same night is spread over fewer days.`,
      ],
    },
    {
      ask: [
        t`Someone says: “Implied volatility is 34%, realised volatility over the last month was 20%, so options are far too dear.” What is wrong with it?`,
      ],
      work: [
        t`The last month held no results. You must compare a month with a night in it to a month with a night in it. Of the gap in variance the night explains nearly all. What can be too dear is the night, and that needs other evidence.`,
      ],
    },
    {
      ask: [
        t`If prices are right on average, topic 16.2, how can the seller still earn on average?`,
      ],
      work: [
        t`As pay for risk. The seller takes a loss that comes when others lose too, or that is hard to spread. So even a gain that lasts does not prove that buyers are fools. It may be a wage. It still can be worth having.`,
      ],
    },
  ],
};

const evidence: Section = {
  id: 'evidence',
  title: 'Twenty-four nights of proof',
  plain:
    'An idea is cheap. Now ask the past: how large were the moves after earlier results? The company has reported 24 times. That sounds like a lot, and it is not. This chapter is about how much 24 numbers can say, and about the number that is not among them.',
  sources: [
    { id: 'ruppert', at: 'ch. 5 and 19' },
    { id: 'power-law-data', at: 'section 3' },
    { id: 'aldridge', at: 'ch. 16' },
    { id: 'islp', at: 'ch. 5' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'size-error',
      title: 'The size of a night, with its error',
      steps: [
        {
          say: t`Let $r_1,\dots,r_n$ be the moves of past nights. Their direction does not matter to us and their mean is small. So estimate the variance by`,
          tex: t`\hat v=\frac1n\sum r_i^2,\qquad\hat m=\sqrt{\hat v}`,
        },
        {
          say: t`$\hat v$ is a mean of $n$ numbers $r_i^2$. What is its error, topic 5.3?`,
          tex: t`\text{se}(\hat v)=\frac{\text{sd}(r^2)}{\sqrt n}`,
          ask: {
            prompt: 'It is the usual error of a mean.',
            options: [
              { tex: t`\tfrac{\text{sd}(r^2)}{\sqrt n}` },
              { tex: t`\tfrac{\text{sd}(r)}{\sqrt n}`, no: 'We average the squares.' },
              { tex: t`\tfrac{\text{sd}(r^2)}n`, no: 'Errors shrink with the root.' },
            ],
          },
        },
        {
          say: t`A small change in $v$ changes the root by $\tfrac1{2\sqrt v}$ times as much. So`,
          tex: t`\text{se}(\hat m)=\frac{\text{sd}(r^2)}{2\,\hat m\,\sqrt n}`,
          why: t`For a bell curve it is $\tfrac{\hat m}{\sqrt{2n}}$, so $14\%$ of $\hat m$ for $n=24$. With fat tails it is larger. Here is the trap: if no wild night is in your sample, both the size and the error come out too small. You feel surest when you know least.`,
        },
      ],
    },
    { kind: 'widget', id: 'past' },
    {
      kind: 'example',
      title: 'Example: 24 nights, and a verdict',
      ask: [
        t`You find a typical night of $5.9\%$ with an error of $1.4\%$. Prices say $7.5\%$. Is this proof?`,
      ],
      work: [
        t`The gap is $\tfrac{7.5-5.9}{1.4}=1.1$ standard errors. In a test, topic 5.4, this would not count as proof at all. It is a hint. If you had chosen this company since it looked best among fifty, it would be even less, topic 18.8.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`A trader still has to decide. Bayes helps, topic 5.6. Before looking at this company you knew something about all companies: in general, insurance against results tends to be a little too dear. Mix that with the $24$ nights, each weighted by one over its squared error. Several weak reasons that point the same way can be enough for a small bet. None of them is enough for a large one.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: mix two opinions',
      ask: [
        t`Over many companies the true night was on average $85\%$ of what prices said, give or take $15\%$. For us that means $6.4\%\pm1.1\%$. Your sample says $5.9\%\pm1.4\%$. What do you believe?`,
      ],
      work: [
        t`Weights $\tfrac1{1.1^2}=0.83$ and $\tfrac1{1.4^2}=0.51$. The mix is $\tfrac{0.83\cdot6.4+0.51\cdot5.9}{1.34}=6.2\%$, with an error of $\tfrac1{\sqrt{1.34}}=0.86\%$. The price is $1.5$ errors away. Better, and still no certainty.`,
      ],
    },
    {
      kind: 'derive',
      id: 'missing',
      title: 'The night that is not in the data',
      steps: [
        {
          say: t`Suppose that one night in ten is wild. How likely do $24$ nights show none at all?`,
          tex: t`0.9^{24}=8\%`,
        },
        {
          say: t`Turn it around. You saw none in $n$ nights. Up to which chance $p$ of a wild night would that still happen in $5\%$ of all cases?`,
          tex: t`(1-p)^n=0.05\;\Rightarrow\;p\approx\frac3n`,
          ask: {
            prompt: 'ln 0.05 is about −3, and ln(1 − p) about −p.',
            options: [
              { tex: t`p\approx\tfrac3n` },
              { tex: t`p\approx\tfrac1n`, no: 'That would be seen with 63 percent.' },
              { tex: t`p=0`, no: 'Not seen is not the same as impossible.' },
            ],
          },
          why: t`The rule of three. After $24$ calm nights a wild one may still have a chance of $12\%$. So plan as if it exists. The next two chapters do.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: how a machine would fool you',
      ask: [
        t`You train a model on $50$ companies with $24$ nights each, to say which options are too dear. It is right in $70\%$ of the cases. Later you see that you used the volatility “of the month”, which includes the night. What happened?`,
      ],
      work: [
        t`The answer was among the inputs. Topic 15.2 calls it a leak. A high volatility of the month tells the model that the night was large. Take only what was known on the day of the trade, and split by date and not by chance. Usually $70\%$ becomes $52\%$.`,
      ],
    },
    {
      kind: 'care',
      title: 'Same company, new story',
      lines: [
        t`Some of the $24$ nights are six years old. Was the company the same then? Fewer nights that are alike may be worth more than many that are not. And check the calendar: a court case or a new boss in the same week makes this night a different one.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`For a bell curve, how many nights do you need to tell $6\%$ from $7.5\%$ with two standard errors? Books: data and volatility.`,
      ],
      work: [
        t`$2\cdot\tfrac{6}{\sqrt{2n}}=1.5$ gives $n=32$. That is eight years of results, and with fat tails more.`,
      ],
    },
    {
      ask: [
        t`$23$ nights had a size of $4.5\%$ each, and one had $20\%$. What is $\hat m$ with and without that one?`,
      ],
      work: [
        t`$\sqrt{\tfrac{23\cdot20.25+400}{24}}=6.0\%$ and $4.5\%$. One night holds almost half of the variance. If you throw it out as an “outlier”, you throw out the very thing that you sell insurance against.`,
      ],
    },
    {
      ask: [
        t`You look at $50$ companies. For none is there a real edge. How many show a gap of $1.65$ errors or more in your favour?`,
      ],
      work: [
        t`About $5\%$ of $50$, so two or three. If you tell only about these, you have three wonderful ideas.`,
      ],
    },
    {
      ask: [
        t`Which of these are known on the day of the trade: today’s implied volatility, the volume of the result day, the list of today’s index members applied to 2015?`,
      ],
      work: [
        t`Only the first. The volume comes later. The list of today leaves out companies that failed, some of them in just such a night.`,
      ],
    },
    {
      ask: [
        t`Two companies in the same business report on two days in a row. Are their nights two independent pieces of evidence?`,
      ],
      work: [
        t`No. The second has often moved with the first. This matters twice: for the evidence, and for your risk if you trade both.`,
      ],
    },
  ],
};

const value: Section = {
  id: 'value',
  title: 'What is it worth to you?',
  plain:
    'You think that the night is smaller than prices say. Say it in rupees. For this you price the option twice: once with the opinion of the market, and once with yours. The difference is your edge. It is smaller than you hoped, and that is good to know now.',
  sources: [
    { id: 'hull', at: 'ch. 15 and 20.8' },
    { id: 'merton-jumps', at: 'whole paper' },
    { id: 'natenberg', at: 'ch. 5' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'straddle',
      title: 'A straddle in your head',
      steps: [
        {
          say: t`A straddle pays $|S_T-K|$. With no interest and strike at the money, its value is the mean distance. For a bell curve with standard deviation $s$ in rupees:`,
          tex: t`\E|X|=2\int_0^\infty\frac{x\,e^{-x^2/2s^2}}{s\sqrt{2\pi}}\,dx`,
        },
        {
          say: t`Put $y=\tfrac{x^2}{2s^2}$. What is left?`,
          tex: t`\E|X|=s\sqrt{\frac2\pi}\approx0.8\,s`,
          ask: {
            prompt: 'The integral of x e^(−x²/2s²) from zero is s².',
            options: [
              { tex: t`s\sqrt{\tfrac2\pi}` },
              { tex: t`s`, no: 'The mean distance is less than the root of the mean square.' },
              { tex: t`\tfrac s2`, no: 'Two times s squared, over s times the root of 2π.' },
            ],
          },
        },
        {
          say: t`Here $s=S\sqrt{w}$, where $w$ is the total variance until the end.`,
          tex: t`\text{straddle}\approx0.8\,S\sqrt w`,
          why: t`With $w=0.34^2\cdot\tfrac1{12}=0.00963$ it is $0.8\cdot98$ = ₹78. The full Black–Scholes formula of topic 10.4 says ₹78.38. You can do this in your head while others open a program.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: your price',
      ask: [
        t`You believe in quiet days of $20\%$ and a night of $5.7\%$. What is the straddle worth to you?`,
      ],
      work: [
        t`$w=\tfrac{0.04}{12}+0.057^2=0.00333+0.00326=0.0066$. The root is $8.1\%$, so $0.8\cdot81$ = ₹65. The market pays ₹78. If you are right, there are ₹13 in it.`,
      ],
    },
    {
      kind: 'derive',
      id: 'two-worlds',
      title: 'A night with two faces',
      steps: [
        {
          say: t`Now be more honest. Say that the night is usual, with size $m_1$, or with chance $p$ wild, with size $m_2$. If you knew which, Black–Scholes would hold with the total variance $w_1$ or $w_2$. What is the price if you do not know?`,
          tex: t`C=(1-p)\,C_{BS}(w_1)+p\,C_{BS}(w_2)`,
          ask: {
            prompt: 'An expectation can be split by cases, topic 1.4.',
            options: [
              { tex: t`(1-p)C(w_1)+pC(w_2)` },
              {
                tex: t`C\big((1-p)w_1+pw_2\big)`,
                no: 'Average the prices, not the variances: a price is not a straight line in w.',
              },
              { tex: t`\max(C(w_1),C(w_2))`, no: 'That is a worst case, not a mean.' },
            ],
          },
          why: t`This is Merton’s jump formula with at most one jump, topic 13.1.`,
        },
        {
          say: t`Take $m_1=4.5\%$, $m_2=12\%$, $p=\tfrac1{10}$. The variance is the same $5.7\%$ squared as before.`,
          tex: t`0.9\cdot58.4+0.1\cdot106=63.2`,
          why: t`A little less than ₹65: at the money, a fat tail makes the middle taller, so a straddle is worth less. But far strikes are worth more. The same variance, spread in another way.`,
        },
      ],
    },
    { kind: 'widget', id: 'fair' },
    {
      kind: 'example',
      title: 'Example: how wrong must you be?',
      ask: [
        t`The market’s price of ₹78 is fair if wild nights come more often than you think. How often?`,
      ],
      work: [
        t`At $p=0.2$ the straddle is worth ₹68, at $0.3$ ₹73, at $0.4$ ₹77.50. So wild nights would have to come four times in ten. You saw $24$ nights. If four in ten were wild, about ten of them would be. This is a stronger argument than any average. Ask not “what do I believe”, but “what must be true so that I lose”.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: which option is too dear?',
      ask: [
        t`The market uses one bell for the night. With your two faces, compare a put at 1000 and a put at 880, which costs ₹4.20.`,
      ],
      work: [
        t`At ₹1000 you find ₹31.60 for a price of ₹39.20. At ₹880 your value is about ₹2.10 for ₹4.20. In rupees the edge is in the middle. The far put costs twice what it is worth, but that is only ₹2.10, and all the pain is in it. This is why the next chapter thinks about buying it.`,
      ],
    },
    {
      kind: 'care',
      title: 'The price is right for the hedge, not for you',
      lines: [
        t`Black–Scholes says what it costs to copy an option, topic 10.4. No one can copy an option through a night. So ₹63 is not “the” fair price. It is a mean under your beliefs, and it says nothing of the risk. In an incomplete market, topic 11.5, there is a whole range of prices that no one can call wrong.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A straddle costs ₹50 on a share at ₹1250 and ends in $16$ trading days. Which volatility is that, in your head?`,
      ],
      work: [
        t`$\sqrt w=\tfrac{50}{0.8\cdot1250}=5\%$ over $16$ days, so $1.25\%$ a day and about $20\%$ a year.`,
      ],
    },
    {
      ask: [
        t`A mean move of ₹78 pays for the straddle. So does the seller win if the share moves by less than ₹78? How often is that, for a bell curve with $s=98$?`,
      ],
      work: [
        t`Yes, at the end. $P(|Z|<0.8)=58\%$. A fair bet, and still the seller wins more often than not. Winning often is no proof of an edge.`,
      ],
    },
    {
      ask: [
        t`Show with Jensen’s inequality: at the money and for the same variance, a mixture of two bells gives a cheaper straddle than one bell.`,
      ],
      work: [
        t`$\E|X|=0.8\,\E[\sqrt w]$ and the root is concave. So by Jensen $\E\sqrt w<\sqrt{\E w}$.`,
      ],
    },
    {
      ask: [
        t`You believe in $6.5\%$ for the night in place of $5.7\%$, with quiet days of $20\%$ and one bell. What is left of the edge?`,
      ],
      work: [
        t`$w=0.00333+0.00423=0.00756$, the root is $8.7\%$ and the straddle ₹69.40. The edge is ₹9 in place of ₹13. A third of it hangs on less than one percentage point that you cannot measure.`,
      ],
    },
    {
      ask: [
        t`The call costs ₹39.20 and the put ₹39.20 with a strike of ₹1000. Someone offers the put for ₹36. No opinion on the night is needed. What do you do?`,
      ],
      work: [
        t`Parity, topic 9.8: buy the put and the share, sell the call. You pay $36+1000-39.20=996.80$ and get ₹1000 at the end. Free money needs no view. It also never lasts long enough for you to read this.`,
      ],
    },
  ],
};

const size: Section = {
  id: 'size',
  title: 'How much can one night take?',
  plain:
    'You have an edge of about fifteen rupees and a night that can cost three hundred. The question is no longer whether you are right. The question is if you are still here when you are wrong. This chapter picks two things: whether to buy insurance yourself, and how many lots to trade. More traders have died of this chapter than of all others.',
  sources: [
    { id: 'thorp', at: 'whole paper' },
    { id: 'natenberg', at: 'ch. 11 and 13' },
    { id: 'hull', at: 'ch. 22' },
    { id: 'min-max', at: 'section 1' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`A sold straddle has no floor. If the share opens $20\%$ away, it costs ₹200 less the ₹78 that you got: ₹122 a share, or ₹30,000 a lot. You can put in a floor. Buy a put at ₹880 for ₹4.20 and a call at ₹1120 for ₹6.40. Now you get only ₹67.80. But at the end you can never lose more than $120-67.80$ = ₹52.20.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Iron butterfly',
      lines: [
        t`A sold straddle with a bought put below and a bought call above. Traders call the bought options wings. The largest loss is the distance to the wing, less what you were paid.`,
      ],
    },
    { kind: 'widget', id: 'shape' },
    {
      kind: 'derive',
      id: 'wrong-kelly',
      title: 'Kelly with a bell curve, and why it kills you',
      steps: [
        {
          say: t`Your money is $W$. A trade earns $X$ per lot, with mean $\mu$ and standard deviation $s$. With $n$ lots the mean growth of the logarithm is, for small bets,`,
          tex: t`g(n)\approx\frac{n\mu}W-\frac{n^2(s^2+\mu^2)}{2W^2}`,
        },
        {
          say: t`Which $n$ is best, topic 14.12?`,
          tex: t`n^*=\frac{\mu\,W}{s^2+\mu^2}`,
          ask: {
            prompt: 'Set the derivative with respect to n to zero.',
            options: [
              { tex: t`\tfrac{\mu W}{s^2+\mu^2}` },
              { tex: t`\tfrac{\mu W}{s}`, no: 'The second term has s squared.' },
              { tex: t`\tfrac{2\mu W}{s^2+\mu^2}`, no: 'That is where the growth is zero again.' },
            ],
          },
        },
        {
          say: t`Sell the straddle and hold it. Over many simulated trades $\mu$ is ₹14 a share, ₹3480 a lot, and $s$ is ₹51, ₹12,900 a lot. With ₹10 lakh:`,
          tex: t`n^*=\frac{3480\cdot10^6}{12900^2+3480^2}\approx19.5`,
        },
        {
          say: t`But the short formula cut off the logarithm after the square. It does not know the wild night. Put the real gains into $\E\ln(1+\tfrac{nX}W)$ and search.`,
          tex: t`n^*\approx9,\qquad g(n)<0\text{ from }n=16`,
          why: t`With $19$ lots you would have an edge, a formula with a famous name, and a wealth that shrinks for sure. The bell curve told you to bet twice too much. If tails are fat, never size by the standard deviation alone.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: the limits come first',
      ask: [
        t`You decide: a $25\%$ night may not cost more than a tenth of my money. How many straddles is that? How many iron butterflies?`,
      ],
      work: [
        t`The straddle is worth ₹250 then and brought ₹78, so you lose ₹172 a share, ₹43,000 a lot. A tenth of ₹10 lakh is ₹1 lakh, so two lots. The butterfly loses ₹52 a share, ₹13,000 a lot: seven lots. Same pain, but for two lots you expect ₹7000 and for seven butterflies ₹12,900. Per rupee of worst case, insurance pays for itself.`,
      ],
    },
    {
      kind: 'result',
      title: 'Bet half of what you think is best',
      lines: [
        t`Near its top the growth curve is flat: half of the best size gives three quarters of the growth with half of the swings. And you do not know $\mu$. In the last chapter an error of one point in the night took a third of the edge. If your edge is only half of what you think, half the size is just right, and the full size earns nothing.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the broker has a say',
      ask: [
        t`For a sold straddle your broker asks for a margin of about ₹2 lakh per lot on a share position of ₹2.5 lakh. After a bad morning it is raised by half. You sold $4$ lots with ₹10 lakh. What happens on the morning after a $15\%$ fall?`,
      ],
      work: [
        t`The loss is about ₹72 a share, ₹72,000. You are left with ₹9.3 lakh, but the margin is now ₹12 lakh. You are forced to buy back half at the worst prices of the day, while all others who sold do the same. That is the loop of topic 16.4, and you are inside. Trade so small that nobody can ever force you.`,
      ],
    },
    {
      kind: 'care',
      title: 'It is one bet',
      lines: [
        t`Selling straddles on ten companies feels like ten bets. In most weeks it is. In a crisis all nights are wild, and it is one. Count it as one when you set the limit.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`You sell $5$ straddles for ₹78.40 a share and keep them. The share ends at ₹850. What do you lose, in rupees and in percent of ₹10 lakh?`,
      ],
      work: [t`$150-78.40$ = ₹71.60 a share, times $1250$: ₹89,500, or $9\%$.`],
    },
    {
      ask: [
        t`Wings at $900$ and $1100$ cost ₹15 together. What is the largest loss at the end? And the largest gain?`,
      ],
      work: [
        t`You get ₹63.40. Largest loss ₹36.60, largest gain ₹63.40. Narrow wings make a bet with nearly even odds, and you pay more spread for each rupee of risk.`,
      ],
    },
    {
      ask: [
        t`A straddle loses ₹378 a share in the worst of $8000$ simulated lives. You have $12$ lots and ₹10 lakh. What is left? How many trades like that until you are back, at a gain of ₹3480 a lot and trade?`,
      ],
      work: [
        t`It costs ₹11.3 lakh, so you owe the broker money. You never come back. That is what $\ln0=-\infty$ in Kelly’s formula means.`,
      ],
    },
    {
      ask: [t`Show that half of the best size gives three quarters of the best growth.`],
      work: [
        t`$g(n)=an-bn^2$ has its top $\tfrac{a^2}{4b}$ at $\tfrac a{2b}$. At $\tfrac a{4b}$ it is $\tfrac{a^2}{4b}-\tfrac{a^2}{16b}=\tfrac34\cdot\tfrac{a^2}{4b}$.`,
      ],
    },
    {
      ask: [
        t`Your Value at Risk with $95\%$ is ₹45 a share. Your colleague says: “So a loss of ₹120 is impossible.” Answer with topic 14.4.`,
      ],
      work: [
        t`VaR says where the worst $5\%$ begin, not how deep they go. The mean of these is the expected shortfall, about ₹128 for this trade. For a seller of insurance the second number is the only honest one.`,
      ],
    },
  ],
};

export const BEFORE = { idea: [idea], evidence: [evidence], value: [value], size: [size] };

/** 15.1 Learning from examples, 15.2 preparing market data, 15.3 curves and classes. */
import type { Section } from '../../course/types';

const t = String.raw;

const learning: Section = {
  id: 'learning',
  title: 'Remembering is not learning',
  plain:
    'Give a machine enough freedom and it will fit any past perfectly. That is memory. Learning means doing well on a day it has never seen. Everything in this part turns on the gap between the two, and in markets the gap is wide, because most of what you see is noise.',
  sources: [{ id: 'deep-learning', at: 'ch. 4 and 5.1 to 5.4' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Learning from examples',
      lines: [
        t`You have pairs $(x_i,y_i)$, a family of functions $f_w$ with weights $w$, and a loss that says how bad a guess is. Training makes the mean loss on the examples small. What counts is the mean loss on new pairs from the same source: the test error.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Three kinds. Supervised: the answer $y$ is given, as in “did the price rise?”. Unsupervised: only $x$ is given, and you look for structure, topic 15.5. By reward: nobody gives the answer, you act and get paid, topic 15.9.`,
      ],
    },
    {
      kind: 'derive',
      id: 'bias-variance',
      title: 'Where the test error comes from',
      steps: [
        {
          say: t`The truth is $y=f(x)+\varepsilon$, noise with variance $\sigma^2$. You train on a random sample and get $\hat f$. Take the error at one new point, on average over samples and noise.`,
          tex: t`\E(y-\hat f)^2=\E(f+\varepsilon-\hat f)^2=\sigma^2+\E(f-\hat f)^2`,
          why: t`The new noise is independent of everything in training, so the cross term is zero.`,
        },
        {
          say: t`Put the mean guess $m=\E\hat f$ in the middle.`,
          tex: t`\E(f-\hat f)^2=(f-m)^2+\E(\hat f-m)^2`,
          ask: {
            prompt: 'What happened to the cross term this time?',
            options: [
              { tex: t`\E(\hat f-m)=0` },
              { tex: t`f=m`, no: 'Only for a model without any systematic error.' },
              { tex: t`\text{It is dropped}`, no: 'Nothing is dropped. It is exactly zero.' },
            ],
          },
        },
        {
          say: 'So there are three parts.',
          tex: t`\text{test error}=\underbrace{\sigma^2}_{\text{noise}}+\underbrace{(f-m)^2}_{\text{bias}^2}+\underbrace{\E(\hat f-m)^2}_{\text{variance}}`,
          why: t`A stiff model has bias: it cannot bend to the truth. A loose one has variance: it bends to the noise of this one sample. The first part nobody can beat.`,
        },
      ],
    },
    { kind: 'widget', id: 'fit' },
    {
      kind: 'example',
      title: 'Example: fifteen points',
      ask: [
        t`A smooth curve plus noise of size $0.25$ gives $15$ points. Fit polynomials of degree $1$, $4$, $9$ and $11$. Compare the typical miss on these points and on $400$ new ones.`,
      ],
      work: [
        t`Degree $1$: $0.34$ and $0.42$. Degree $4$: $0.17$ and $0.28$, close to the best possible $0.25$. Degree $9$: $0.12$ and $3.4$. Degree $11$: $0.10$ and $42$. The training error falls all the way. If you look only at it, you choose the worst one.`,
      ],
    },
    {
      kind: 'result',
      title: 'Two cures',
      lines: [
        t`Validation: cut the data in three. Train on the first part, choose the degree on the second, and report the error on the third, used once.`,
        t`Regularisation: put a price on large weights, $\text{loss}+\tfrac\lambda2\lVert w\rVert^2$. With degree $11$ and $\lambda=0.1$ the test miss falls from $42$ to $0.31$. The freedom is still there, but it now costs something.`,
      ],
    },
    {
      kind: 'derive',
      id: 'descent',
      title: 'Gradient descent, and why it can be slow',
      steps: [
        {
          say: t`Walk downhill, a step in proportion to the slope.`,
          tex: t`w\leftarrow w-\eta\,\nabla L(w)`,
        },
        {
          say: t`Near the bottom each direction is a parabola with its own curvature $c$: $L=\tfrac12cw^2$. One step does`,
          tex: t`w\leftarrow(1-\eta c)\,w`,
          ask: {
            prompt: t`For which $\eta$ does this shrink?`,
            options: [
              { tex: t`0<\eta<\tfrac2c` },
              {
                tex: t`\text{any }\eta>0`,
                no: t`With $\eta c=3$ you jump to $-2w$, and further each time.`,
              },
              { tex: t`\eta<\tfrac1{c^2}`, no: t`Look at $|1-\eta c|<1$.` },
            ],
          },
        },
        {
          say: t`All directions share one $\eta$. The steepest, $c_{\max}$, sets the limit, and the flattest, $c_{\min}$, waits. At the best $\eta$ each step shrinks the error by`,
          tex: t`\frac{\kappa-1}{\kappa+1},\qquad\kappa=\frac{c_{\max}}{c_{\min}}`,
          why: t`For $\kappa=20$ that is $0.905$: $23$ steps for one more digit. Momentum, which remembers the last step, turns $\kappa$ into $\sqrt\kappa$: $0.634$, about $5$ steps.`,
        },
      ],
    },
    { kind: 'widget', id: 'valley' },
    {
      kind: 'example',
      title: 'Example: on the desk, how weak is a good signal?',
      ask: [
        t`Your signal has correlation $0.05$ with the return of the next day. How much of the variance does it explain? How many days until you can be sure it is real? Is it worth anything?`,
      ],
      work: [
        t`$0.05^2=0.25\%$. The other $99.75\%$ is noise. The $t$ value is about $0.05\sqrt n$, so $t=2$ needs $1600$ days, more than six years. Yet it is worth a lot: on $500$ shares with independent noise the yearly Sharpe ratio is about $0.05\sqrt{500\cdot252}=18$ before costs. Real signals overlap, so expect a small part of that. Machines for cats and dogs work with little noise. Here the noise is nearly all there is.`,
      ],
    },
    {
      kind: 'care',
      title: 'New pairs from the same source?',
      lines: [
        t`The whole theory assumes that tomorrow comes from the same source as the training data. Pictures of cats do not change because you classify them. Markets do: others find the same signal, rules change, and your own trades move the price. So a test error in finance is a hope with a date on it.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Training error $0.1$, test error $0.9$. Which part of the error is large, and what do you do? And with $0.8$ and $0.9$?`,
      ],
      work: [
        t`Variance: use more data, fewer freedoms, or a price on weights. In the second case it is bias or plain noise: more freedom or better inputs may help, more data will not.`,
      ],
    },
    {
      ask: [t`Two directions have curvature $1$ and $9$. Which step size is best?`],
      work: [
        t`$\eta=\tfrac2{1+9}=0.2$. Then $1-0.2=0.8$ and $1-1.8=-0.8$: both shrink equally fast.`,
      ],
    },
    {
      ask: [
        t`You test $30$ settings on the validation set and report the best score. Why is that too good?`,
      ],
      work: [
        t`It is the best of $30$ noisy numbers, topic 14.11. Choosing is learning. So the validation set is used up, and only the untouched test set gives an honest number.`,
      ],
    },
    {
      ask: [
        t`Show that the price $\tfrac\lambda2w^2$ in $L=\tfrac c2(w-a)^2$ pulls the best weight towards zero. By how much?`,
      ],
      work: [
        t`$c(w-a)+\lambda w=0$, so $w=\tfrac{c}{c+\lambda}a$. Directions that the data know well, with large $c$, hardly move. The vague ones go to zero.`,
      ],
    },
    {
      ask: [t`Why do people use a small random part of the data for each step?`],
      work: [
        t`The slope from $100$ examples has an error only ten times that of $10000$, and costs a hundredth. Many rough steps beat a few exact ones. The noise also helps to leave bad flat spots.`,
      ],
    },
  ],
};

const preparing: Section = {
  id: 'market-data',
  title: 'Keep the future out of the past',
  plain:
    'Most wonderful back-tests are wonderful for one reason: somewhere the machine saw tomorrow. It is rarely on purpose. A mean over the whole table, a random split, or a corrected number is enough. This topic teaches you to find such leaks, and we build one on purpose.',
  sources: [
    { id: 'aldridge', at: 'ch. 9' },
    { id: 'hilpisch-py', at: 'ch. 3' },
  ],
  blocks: [
    {
      kind: 'table',
      head: ['Fault', 'What it looks like', 'Cure'],
      rows: [
        [
          'Splits and dividends',
          'A fall of 50% overnight',
          'Use adjusted prices, keep the raw ones',
        ],
        ['Only survivors', 'No share ever went to zero', 'Data with dead companies'],
        [
          'Corrected numbers',
          'Profits known before they were published',
          'Store the date of each version',
        ],
        ['Different clocks', 'News after the trade it caused', 'One clock, and a delay'],
        [
          'Bad prints',
          'A price of 0.01 for one tick',
          'Compare with neighbours, mark, do not smooth',
        ],
        ['Bid-ask bounce', 'Returns that flip each tick', 'Use the middle price'],
      ],
    },
    {
      kind: 'derive',
      id: 'bounce',
      title: 'The bounce: volatility that is not there',
      steps: [
        {
          say: t`The true middle is $m_t$. Trades happen at the bid or the ask, half a spread $\tfrac s2$ away, with a random side $q_t=\pm1$.`,
          tex: t`p_t=m_t+\tfrac s2q_t`,
        },
        {
          say: t`The return you see has an extra part.`,
          tex: t`\Delta p_t=\Delta m_t+\tfrac s2(q_t-q_{t-1})`,
        },
        {
          say: t`$\operatorname{Var}q=1$ and the sides are independent. So`,
          tex: t`\operatorname{Var}\Delta p=\sigma^2+\frac{s^2}2,\qquad\operatorname{Cov}(\Delta p_t,\Delta p_{t-1})=-\frac{s^2}4`,
          ask: {
            prompt: 'What does the negative covariance do to a careless machine?',
            options: [
              { tex: t`\text{It “learns” to fade moves}` },
              {
                tex: t`\text{Nothing}`,
                no: 'It is a pattern, and it is strong. Machines love it.',
              },
              {
                tex: t`\text{It learns trends}`,
                no: 'The sign is negative: up is followed by down.',
              },
            ],
          },
          why: t`A machine trained on trade prices finds that rises are followed by falls. True, and worthless: to earn it you would have to sell at the ask and buy at the bid.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: one-minute data',
      ask: [
        t`The spread is $10$ basis points, true volatility $5$ per minute. What do you measure from trades?`,
      ],
      work: [
        t`$\sqrt{25+50}=8.7$ basis points, $73\%$ too much. The correlation of neighbours is $-\tfrac{25}{75}=-0.33$. On daily data with volatility $150$ the same spread changes nothing.`,
      ],
    },
    {
      kind: 'result',
      title: 'Scaling, the honest way',
      lines: [
        t`Machines like inputs of size one. So subtract a mean and divide by a volatility. But both must come from the past only: from the training period, or from a rolling window that ends yesterday. A mean over the whole table knows whether the market will be higher later on.`,
        t`Prefer returns to prices. Prices of different years are never comparable, returns divided by recent volatility nearly are.`,
      ],
    },
    {
      kind: 'derive',
      id: 'overlap',
      title: 'The leak of overlapping days',
      steps: [
        {
          say: t`You want to guess the sign of the next $20$ days. Row $i$ has the answer`,
          tex: t`y_i=r_{i+1}+\dots+r_{i+20}`,
        },
        {
          say: t`How much do the answers of two neighbouring days have in common?`,
          tex: t`\operatorname{corr}(y_i,\,y_{i+1})=\frac{19}{20}`,
          ask: {
            prompt: t`Now mix the rows at random into training and test. What does a test row on day $i$ find in training?`,
            options: [
              { tex: t`\text{Nearly its own answer}` },
              {
                tex: t`\text{Only older days}`,
                no: 'That needs a split by time. This one was random.',
              },
              { tex: t`\text{Independent days}`, no: t`Day $i+1$ shares $19$ of $20$ returns.` },
            ],
          },
        },
        {
          say: t`Split by time and leave out the rows whose answers reach into the test period.`,
          tex: t`\text{train: }i\le T-20,\qquad\text{test: }i>T`,
          why: t`The gap must be at least as long as the answer looks ahead.`,
        },
      ],
    },
    { kind: 'widget', id: 'leak' },
    {
      kind: 'example',
      title: 'Example: a miracle on coin flips',
      ask: [
        t`The widget uses pure random numbers. No method can guess them. A simple neighbour rule guesses the sign of the next $20$ days. What does it score?`,
      ],
      work: [
        t`With a random split $60\%$ over five trials. With a split by time and a gap $48\%$, which is noise around $50\%$. For a one-day answer there is no overlap, and the random split shows $50\%$ too. A trader with $60\%$ would be rich. This one is only careless.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, find the leaks',
      ask: [
        t`“We used the $500$ companies now in the index, ten years of daily closes, inputs scaled to mean zero, quarterly profits by quarter, a random fifth for testing, and trade at the close of the signal day.”`,
      ],
      work: [
        t`Five. Today’s members are the winners of the last ten years. The scaling used all years. Profits of a quarter are published weeks after it ends. The random split leaks through overlap. And a signal that needs the close cannot trade at that close. Each one alone can make a bad idea look good.`,
      ],
    },
    {
      kind: 'care',
      title: 'Clean, but do not wash away',
      lines: [
        t`The crash of March 2020 looks like an error to a filter that removes everything beyond five standard deviations. The best rule: change nothing silently. Mark what you doubt, keep the raw file, and check large moves against a second source. Your profit and loss lives in those days.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Neighbouring trade returns have covariance $-4$ (in squared basis points). How large is the spread?`,
      ],
      work: [
        t`$\tfrac{s^2}4=4$, so $4$ basis points. Roll used this in 1984 when quotes were hard to get.`,
      ],
    },
    {
      ask: [
        t`Your answer looks five days ahead and your inputs look $60$ days back. How long must the gap be?`,
      ],
      work: [
        t`Five days for the answers. The inputs of the first test days also use returns from the training period, but these were known by then, so that is allowed.`,
      ],
    },
    {
      ask: [
        t`You fill a missing price with the mean of the day before and the day after. Is that a leak?`,
      ],
      work: [t`Yes, the day after is the future. Use the last known price, and mark it as old.`],
    },
    {
      ask: [
        t`A year has $252$ days. How many independent answers does it hold for a $20$-day horizon?`,
      ],
      work: [
        t`About $\tfrac{252}{20}=12.6$, not $252$. Error bars that treat all rows as independent are too small by $\sqrt{20}=4.5$.`,
      ],
    },
    {
      ask: [t`How do you test a whole system for leaks, without reading the code?`],
      work: [
        t`Feed it random prices. If it earns money, it sees the future. Also shift all signals by one more day: a real slow signal loses a little, a leak loses all.`,
      ],
    },
  ],
};

const classes: Section = {
  id: 'classes',
  title: 'Up or down: drawing the border',
  plain:
    'Often you do not need a number but a yes or no: will it rise, will they pay? Logistic regression answers with a chance. A support vector machine looks for the widest street between the two camps. Both start with a straight line, and one small trick lets them bend.',
  sources: [
    { id: 'deep-learning', at: '5.7' },
    { id: 'islp', at: '4.3 and ch. 9' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Logistic regression',
      lines: [
        t`A line for the log of the odds:`,
        {
          tex: t`\ln\frac p{1-p}=w^\top x\quad\Longleftrightarrow\quad p=s(w^\top x),\;\;s(z)=\frac1{1+e^{-z}}`,
        },
        t`It is Bayes’ rule from topic 1.5, with evidence that adds up, and with weights learned from data.`,
      ],
    },
    {
      kind: 'derive',
      id: 'logistic',
      title: 'How the weights are found',
      steps: [
        {
          say: t`Make the seen answers as likely as possible. Take minus the log of the likelihood.`,
          tex: t`L=-\sum_i\big[y_i\ln p_i+(1-y_i)\ln(1-p_i)\big]`,
        },
        {
          say: t`First the slope of $s$.`,
          tex: t`s'(z)=s(z)\,(1-s(z))`,
        },
        {
          say: t`Now differentiate one term in $z_i=w^\top x_i$.`,
          tex: t`-\frac{y_i}{p_i}p_i(1-p_i)+\frac{1-y_i}{1-p_i}p_i(1-p_i)`,
          ask: {
            prompt: 'Simplify.',
            options: [
              { tex: t`p_i-y_i` },
              {
                tex: t`y_i-p_i`,
                no: 'Check the sign: too high a guess must give a positive slope.',
              },
              { tex: t`p_i(1-p_i)`, no: 'That is only the slope of s.' },
            ],
          },
          why: t`Guess less truth. It is the same form as in linear regression, and it is why this loss fits this curve.`,
        },
        {
          say: 'All together:',
          tex: t`\nabla L=\sum_i(p_i-y_i)\,x_i`,
          why: t`There is no formula for the zero, but the valley has one bottom only. Newton’s method finds it in a few steps.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: read a weight',
      ask: [
        t`Two inputs, both scaled. The fit gives $z=-0.7+0.8x_1+3.5x_2$. What is the chance at $x=(0,\,0.5)$? What does one more unit of $x_1$ do?`,
      ],
      work: [
        t`$z=1.05$, $p=\tfrac1{1+e^{-1.05}}=74\%$. One unit of $x_1$ multiplies the odds by $e^{0.8}=2.2$. Not the chance: from $74\%$ to $86\%$.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`The border $w^\top x=0$ is straight. To bend it, add new inputs: $x_1^2$, $x_1x_2$, $x_2^2$. In the new inputs the border is still a plane, seen from the old ones it is a curve. The model stays linear in the weights, so training is as easy as before.`,
      ],
    },
    { kind: 'widget', id: 'border' },
    {
      kind: 'example',
      title: 'Example: 120 days, a bent border',
      ask: [
        t`The true border in the widget is a parabola with some noise, so that even the truth is right only $90\%$ of the time. How do the models do on new days?`,
      ],
      work: [
        t`Straight line: $77\%$. With squares: $88\%$. A support vector machine with a wide bell kernel: $87\%$, and with a very narrow one $81\%$, though it is right on $97.5\%$ of the days it was trained on.`,
      ],
    },
    {
      kind: 'derive',
      id: 'margin',
      title: 'Support vectors: the widest street',
      steps: [
        {
          say: t`Now $y=\pm1$. Scale $w$ so that the closest points of both camps have $w^\top x+b=\pm1$. How wide is the street between them?`,
          tex: t`\text{width}=\frac2{\lVert w\rVert}`,
          why: t`Go from one kerb to the other along $w$: $w^\top(x_+-x_-)=2$, and divide by the length of $w$.`,
        },
        {
          say: t`So the widest street has the shortest $w$. Points on the wrong side pay a fine.`,
          tex: t`\min_w\;\tfrac12\lVert w\rVert^2+C\sum_i\max\big(0,\,1-y_i(w^\top x_i+b)\big)`,
        },
        {
          say: t`Which points matter for the solution?`,
          tex: t`w=\sum_i\alpha_iy_ix_i,\qquad 0\le\alpha_i\le C`,
          ask: {
            prompt: t`A point far on the right side has $\alpha_i=$`,
            options: [
              { tex: t`0` },
              { tex: t`C`, no: 'That is for points that pay a fine.' },
              { tex: t`\text{any value}`, no: 'Move it a little: the street does not change.' },
            ],
          },
          why: t`Only the points at the kerb or beyond carry the street: the support vectors.`,
        },
        {
          say: t`The guess needs only products of points.`,
          tex: t`f(x)=\sum_i\alpha_iy_i\,x_i^\top x+b\;\to\;\sum_i\alpha_iy_i\,K(x_i,x)+b`,
          why: t`So replace each product by a kernel $K$, which is a product in some larger space. The bell $e^{-\lVert x-z\rVert^2/2h^2}$ belongs to a space with infinitely many inputs. You never have to go there.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a kernel by hand',
      ask: [t`For two inputs show that $K(x,z)=(x^\top z)^2$ is a product of longer vectors.`],
      work: [
        t`$(x_1z_1+x_2z_2)^2=x_1^2z_1^2+x_2^2z_2^2+2x_1x_2z_1z_2$. That is the product of $(x_1^2,\,x_2^2,\,\sqrt2x_1x_2)$ with the same for $z$. One multiplication and a square, instead of three inputs.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, when to act',
      ask: [
        t`Your model gives a chance $p$ of a rise. A right trade earns $5$ basis points after costs, a wrong one loses $8$. When do you trade?`,
      ],
      work: [
        t`$5p-8(1-p)>0$, so $p>\tfrac8{13}=61.5\%$. Being right more than half of the time is not the goal. This is why you want a chance and not just a yes, and why the chance must be honest: of all days with $p=60\%$ about $60\%$ should rise. Check that with a table.`,
      ],
    },
    {
      kind: 'care',
      title: 'Ninety-eight per cent right, and useless',
      lines: [
        t`If $2\%$ of borrowers default, the rule “nobody defaults” is right $98\%$ of the time. Never judge by the share of right answers alone when one class is rare. Ask: of those I flagged, how many were true? Of the true ones, how many did I flag? And what does each mistake cost?`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$z=0$, $2$, $-2$. Give the chances.`],
      work: [t`$50\%$, $88\%$, $12\%$.`],
    },
    {
      ask: [
        t`Two camps on a line: minus at $0$ and $1$, plus at $3$ and $5$. Where is the border with the widest street? Which points are support vectors?`,
      ],
      work: [
        t`At $2$, with the street from $1$ to $3$. The points $1$ and $3$. The point $5$ could be anywhere to the right.`,
      ],
    },
    {
      ask: [
        t`The camps can be split perfectly by a line. What happens to the weights of logistic regression without a price on them?`,
      ],
      work: [
        t`They grow without end: steeper is always more likely. The chances go to $0$ and $1$, a false certainty. A small price on the weights stops it.`,
      ],
    },
    {
      ask: [
        t`How many inputs do you get from $10$ inputs with all squares and products? With $100$?`,
      ],
      work: [
        t`$10+55=65$, and $100+5050=5150$. This is why kernels, trees and networks were invented.`,
      ],
    },
    {
      ask: [
        t`A flag for fraud: $1\%$ of trades are bad. The test finds $90\%$ of them and wrongly flags $5\%$ of the good. How many of the flagged are bad?`,
      ],
      work: [t`$\tfrac{0.009}{0.009+0.0495}=15\%$. Bayes again.`],
    },
  ],
};

export const LEARNING = [learning];
export const PREPARING = [preparing];
export const CLASSES = [classes];

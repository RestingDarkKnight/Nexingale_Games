/** 15.4 Trees and forests, 15.5 structure, 15.6 networks, 15.7 sequences, 15.8 attention. */
import type { Section } from '../../course/types';

const t = String.raw;

const trees: Section = {
  id: 'trees',
  title: 'Twenty questions, asked by a crowd',
  plain:
    'A decision tree asks one simple question after another: is volatility above 20%? Did it rise yesterday? Anyone can read it. One deep tree is jumpy and learns noise by heart. A hundred of them, each a little different, vote, and the vote is among the best tools for tables of data.',
  sources: [
    { id: 'islp', at: 'ch. 8' },
    { id: 'deep-learning', at: '5.7.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Gini mixture',
      lines: [
        t`In a group with share $p$ of ones, the chance that two random members differ:`,
        { tex: t`G=2p(1-p)` },
        t`Zero for a pure group, $\tfrac12$ for an even mix.`,
      ],
    },
    {
      kind: 'derive',
      id: 'split',
      title: 'Grow a tree: one split',
      steps: [
        {
          say: t`Ten days, six of them up. Before any question:`,
          tex: t`G=2\cdot0.6\cdot0.4=0.48`,
        },
        {
          say: t`Ask “is the signal above $0.3$?”. Five days say no, with one up. Five say yes, with five up.`,
          tex: t`G_{\text{no}}=2\cdot0.2\cdot0.8=0.32,\qquad G_{\text{yes}}=0`,
        },
        {
          say: t`Weigh the two groups by their size.`,
          tex: t`\tfrac5{10}(0.32)+\tfrac5{10}(0)=0.16`,
          ask: {
            prompt: 'So the gain of the question is…',
            options: [
              { tex: t`0.48-0.16=0.32` },
              { tex: t`0.16`, no: 'That is what is left, not what was gained.' },
              { tex: t`0.48`, no: 'Only if both groups were pure afterwards.' },
            ],
          },
          why: t`The tree tries every input and every cut, takes the best, and then does the same in each group. It never looks two questions ahead.`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`A tree needs no scaling, handles gaps and odd shapes, and finds “if both, then” by itself. Its borders are boxes. And it is unstable: change three days and the first question may change, and with it the whole tree.`,
      ],
    },
    {
      kind: 'derive',
      id: 'bagging',
      title: 'Why a crowd of trees is calmer',
      steps: [
        {
          say: t`Draw the training days with replacement, as often as there are days, and grow a tree. Do it $n$ times and take the mean. Each tree has variance $\sigma^2$ and any two have correlation $\rho$.`,
          tex: t`\operatorname{Var}\Big(\frac1n\sum f_i\Big)=\rho\sigma^2+\frac{1-\rho}n\sigma^2`,
        },
        {
          say: t`More trees kill the second part. What limits you?`,
          tex: t`n\to\infty:\quad\rho\,\sigma^2`,
          ask: {
            prompt: 'So how can you lower it further?',
            options: [
              { tex: t`\text{Make the trees differ}` },
              { tex: t`\text{Grow more trees}`, no: t`$n$ has gone from the formula already.` },
              {
                tex: t`\text{Make trees identical}`,
                no: t`Then $\rho=1$ and the crowd is one tree.`,
              },
            ],
          },
          why: t`A random forest allows only a few random inputs at each question. Each tree gets worse, but they agree less, and the vote gets better. It is topic 14.2 again: mix things that do not move together.`,
        },
      ],
    },
    { kind: 'widget', id: 'forest' },
    {
      kind: 'example',
      title: 'Example: one tree, many trees',
      ask: [
        t`The $120$ days from topic 15.3 again. Compare trees of depth $1$, $4$ and $10$, and forests, on the training days and on $2000$ new days.`,
      ],
      work: [
        t`Depth $1$: $83\%$ and $75\%$. Depth $4$: $97\%$ and $85\%$. Depth $10$: $97.5\%$ and $84.7\%$. One random tree $94\%$ and $82.5\%$, a forest of $100$: $100\%$ and $85.7\%$. The forest knows all training days by heart and is still the best of them on new ones. But logistic regression with the right squares had $88\%$: knowing the shape beats any crowd.`,
      ],
    },
    {
      kind: 'result',
      title: 'Boosting: trees that correct each other',
      lines: [
        t`Grow a small tree. Look at its errors. Grow the next small tree on the errors and add a little of it:`,
        { tex: t`F_{k}(x)=F_{k-1}(x)+\eta\,\text{tree}_k(x),\qquad\text{tree}_k\approx y-F_{k-1}` },
        t`A forest lowers variance, boosting lowers bias. Boosting can overfit if it runs too long, so stop when the validation error turns up. On tables of numbers it is often the hardest rival for a neural network.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a free test set',
      ask: [
        t`Each tree draws $n$ days with replacement from $n$. How many days does it never see? What can you do with them?`,
      ],
      work: [
        t`$(1-\tfrac1n)^n\to e^{-1}=37\%$. Ask each tree only about the days it did not see. That gives a test error without a test set, called out of bag. For market data beware: neighbouring days overlap, topic 15.2, so draw whole blocks.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, what matters?',
      ask: [
        t`A forest predicts defaults from $20$ inputs. The head of risk asks which ones matter. How do you find out without looking inside?`,
      ],
      work: [
        t`Take test data and shuffle one column, so that its link with the answer is cut. How much worse is the score? Do it for each column. Watch out for twins: if two inputs say the same, shuffling one costs nothing, though the pair is vital. Shuffle them together.`,
      ],
    },
    {
      kind: 'care',
      title: 'Trees cannot leave home',
      lines: [
        t`Each answer is a mean of training answers. So a forest never predicts a loss larger than the largest it saw, nor a price above the old top. For levels that drift, such as prices, that is fatal. Give it returns and ratios, and use another tool for the far tail.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`A group has $8$ ups and $8$ downs. A split gives $(8,2)$ and $(0,6)$. Gain?`],
      work: [
        t`Before $0.5$. Left $2\cdot0.8\cdot0.2=0.32$ with weight $\tfrac{10}{16}$, right $0$. After $0.2$. Gain $0.3$.`,
      ],
    },
    {
      ask: [
        t`Trees have variance $1$ and correlation $0.4$. Variance of $10$ and of $1000$ trees?`,
      ],
      work: [t`$0.4+0.06=0.46$, and $0.4006$. After a few dozen, more trees hardly help.`],
    },
    {
      ask: [
        t`How many groups can a tree of depth $d$ have? Why is $d=10$ too deep for $120$ days?`,
      ],
      work: [t`$2^d=1024$, more than there are days. Each group would hold one day: pure memory.`],
    },
    {
      ask: [
        t`The answer depends only on whether $x_1$ and $x_2$ have the same sign, and both are symmetric. What does the first question gain?`,
      ],
      work: [
        t`Nothing. On each side of $x_1=0$ there are still half of each. Yet after it the second question is perfect. A tree that stops when the first gain is small never finds this. Grow deep, then cut back.`,
      ],
    },
    {
      ask: [t`Why does boosting use small trees and a small $\eta$?`],
      work: [
        t`Each tree should correct a little and leave room for others. Large steps chase the noise of single days. Half the $\eta$ needs about twice as many trees, and is usually a bit better.`,
      ],
    },
  ],
};

const structure: Section = {
  id: 'structure',
  title: 'Finding families without being told',
  plain:
    'Nobody labels which shares belong together. Sectors are one guess, but markets have their own families, and they change. Two old methods find them: one looks for the directions in which data stretch, the other for groups that sit close together.',
  sources: [
    { id: 'deep-learning', at: '5.8' },
    { id: 'hull', at: '22.9' },
    { id: 'ruppert', at: 'ch. 18' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'components',
      title: 'Principal components, derived',
      steps: [
        {
          say: t`Data with mean zero and covariance $\Sigma$. Look along a direction $v$ of length one. The variance there is`,
          tex: t`\operatorname{Var}(v^\top x)=v^\top\Sigma v`,
        },
        {
          say: t`Make it large with $v^\top v=1$. One multiplier.`,
          tex: t`2\Sigma v-2\lambda v=0`,
          ask: {
            prompt: 'So the best direction is…',
            options: [
              { tex: t`\text{an eigenvector of }\Sigma` },
              {
                tex: t`\text{the largest column of }\Sigma`,
                no: 'Test it: it rarely solves the equation.',
              },
              { tex: t`\text{the mean of the data}`, no: 'The mean is zero here.' },
            ],
          },
          why: t`Put it back: the variance is $v^\top\lambda v=\lambda$. So take the largest eigenvalue first, then the next.`,
        },
        {
          say: t`Keep the first $k$. What is lost?`,
          tex: t`\text{lost share}=\frac{\lambda_{k+1}+\dots+\lambda_n}{\lambda_1+\dots+\lambda_n}`,
          why: t`No other $k$ directions lose less. In topic 14.3 three of ten were enough for a yield curve.`,
        },
      ],
    },
    {
      kind: 'definition',
      term: 'k-means',
      lines: [
        t`Choose $k$. Put $k$ centres somewhere. Then repeat: give each point to its nearest centre, and move each centre to the mean of its points. Stop when nothing changes.`,
      ],
    },
    {
      kind: 'derive',
      id: 'kmeans',
      title: 'Why it always ends',
      steps: [
        {
          say: t`Watch the total of squared distances from points to their centres.`,
          tex: t`J=\sum_i\lVert x_i-c_{g(i)}\rVert^2`,
        },
        {
          say: t`Giving a point to a nearer centre lowers $J$. And which place for the centre of a fixed group is best?`,
          tex: t`\sum_{i\in g}2(c-x_i)=0\;\Rightarrow\;c=\bar x_g`,
          why: t`The mean minimises squared distance, topic 2.2. So moving the centre lowers $J$ too.`,
        },
        {
          say: t`$J$ falls at each step and there are finitely many ways to group.`,
          tex: t`J_0\ge J_1\ge J_2\ge\dots`,
          ask: {
            prompt: 'Does it find the best grouping?',
            options: [
              { tex: t`\text{Only a local best}` },
              { tex: t`\text{Always the best}`, no: 'Try the widget with several starts.' },
              { tex: t`\text{It may run for ever}`, no: t`$J$ cannot fall for ever.` },
            ],
          },
        },
      ],
    },
    { kind: 'widget', id: 'groups' },
    {
      kind: 'example',
      title: 'Example: how many families?',
      ask: [
        t`$60$ shares come from three hidden families. The best $J$ for $k=1$ to $6$ is $45.5$, $18.6$, $6.8$, $5.7$, $4.8$, $3.9$. What do you choose?`,
      ],
      work: [
        t`$J$ always falls, with $60$ groups it is zero. Look for the bend: from $2$ to $3$ it falls by $11.8$, after that by about $1$ each time. So three. And one start in eight got stuck at $17.4$ with $k=3$: always use several starts and keep the best.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: from correlation to distance',
      ask: [
        t`You want to group shares by how they move together. Turn a correlation $\rho$ into a distance.`,
      ],
      work: [
        t`Scale each return series to length one. Then $\lVert x-z\rVert^2=2-2\rho$, so the distance is $\sqrt{2(1-\rho)}$: zero for $\rho=1$, $0.89$ for $0.6$, $1.41$ for $0$, and $2$ for $-1$. If a hedge is as good as a twin for you, use $1-|\rho|$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a fairer mix',
      ask: [
        t`You hold ten shares with equal weights: eight banks that move as one, a drug maker and a gold miner. How diversified are you? What do families offer?`,
      ],
      work: [
        t`Hardly: $80\%$ sits in one bet. Group first: three families, one third each, and equal weights inside. The banks now get $4\%$ each. This needs no inverse of a covariance matrix, which topic 14.2 found so shaky, and it holds up better on new data.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`A third way draws a family tree. Start with each share alone, join the two closest, then the next two, until one is left. Cut the tree where you like. And a network that squeezes its input through a narrow middle and rebuilds it, an autoencoder, finds bent versions of principal components. With straight units it finds exactly the same space.`,
      ],
    },
    {
      kind: 'care',
      title: 'It will always find groups',
      lines: [
        t`Pour in pure noise and ask for four groups: you get four groups. So test it. Do the same families come out on another year? On half of the shares? And scale first, as k-means sees only distance: an input in rupees drowns one in per cent.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Points $1$, $2$, $9$, $11$ on a line, centres start at $1$ and $2$. Run k-means with $k=2$.`,
      ],
      work: [
        t`Round 1: $\{1\}$ and $\{2,9,11\}$ with centres $1$ and $7.33$. Round 2: $2$ is nearer to $1$, so $\{1,2\}$ and $\{9,11\}$ with $1.5$ and $10$. Done, $J=0.5+2=2.5$.`,
      ],
    },
    {
      ask: [t`Eigenvalues are $6$, $2$, $1$, $1$. How many components keep $80\%$?`],
      work: [t`Two: $\tfrac{8}{10}$.`],
    },
    {
      ask: [
        t`$100$ shares and $60$ days of returns. How many eigenvalues of the sample covariance are not zero?`,
      ],
      work: [
        t`At most $59$. So at least $41$ directions seem to have no risk at all. An optimiser will bet everything on them. Shrink or use factors.`,
      ],
    },
    {
      ask: [
        t`Why should you use correlation and not covariance to find families of shares and bonds?`,
      ],
      work: [
        t`With covariance the wild ones are far from everything. You would group by volatility.`,
      ],
    },
    {
      ask: [t`k-means likes round groups of similar size. Name data for which it fails.`],
      work: [
        t`A small dense group beside a large wide one, or two long thin clouds side by side. It cuts them in the wrong place, since it knows only distance to a centre.`,
      ],
    },
  ],
};

const networks: Section = {
  id: 'networks',
  title: 'A network, down to the last derivative',
  plain:
    'A neural network is a chain of simple steps: multiply, add, bend, and again. Training is the chain rule, done in the right order so that nothing is computed twice. You will do it once by hand. After that no library can impress you.',
  sources: [{ id: 'deep-learning', at: 'ch. 6, 7 and 8' }],
  blocks: [
    {
      kind: 'definition',
      term: 'One hidden layer',
      lines: [
        { tex: t`h=\tanh(Wx+b),\qquad f=v^\top h+c` },
        t`$W$ and $b$ make straight cuts through the inputs, $\tanh$ bends, $v$ adds up. With $n$ inputs and $m$ hidden units there are $m(n+2)+1$ weights.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Without the bend, two layers would be one: $V(Wx)=(VW)x$. With it, a wide enough layer can come as close as you like to any continuous function on a box. That promise says nothing about how many units you need, nor whether training finds them. More layers can fold space many times with few weights, which is why deep beats wide.`,
      ],
    },
    {
      kind: 'derive',
      id: 'backprop',
      title: 'Backpropagation by hand',
      steps: [
        {
          say: t`The smallest network: one input, one hidden unit, no constants. Loss $\tfrac12(f-y)^2$. Take $x=2$, $w=0.5$, $v=1$, $y=0$ and go forward.`,
          tex: t`z=wx=1,\quad h=\tanh1=0.762,\quad f=vh=0.762,\quad L=0.290`,
        },
        {
          say: t`Now go back. How does the loss change with $f$?`,
          tex: t`\frac{\partial L}{\partial f}=f-y=0.762`,
        },
        {
          say: t`One step further, to the two things that made $f$.`,
          tex: t`\frac{\partial L}{\partial v}=0.762\cdot h=0.580,\qquad\frac{\partial L}{\partial h}=0.762\cdot v=0.762`,
        },
        {
          say: t`Through the bend, with $\tanh'=1-h^2=0.420$, and on to $w$.`,
          tex: t`\frac{\partial L}{\partial w}=0.762\cdot0.420\cdot x`,
          ask: {
            prompt: 'Which is…',
            options: [
              { tex: t`0.640` },
              { tex: t`0.320`, no: t`You forgot $x=2$.` },
              { tex: t`1.523`, no: t`You forgot the slope of the bend, $0.420$.` },
            ],
          },
          why: t`Each step uses the result of the step after it. So one trip back gives the slopes for all weights, at about the cost of one trip forward. Going forward instead you would need one trip for each weight.`,
        },
        {
          say: t`Step down with $\eta=0.1$: $v=0.942$, $w=0.436$.`,
          tex: t`f=0.942\tanh(0.872)=0.662,\qquad L=0.219`,
          why: t`The loss fell from $0.290$ to $0.219$. Repeat a million times, with a million weights.`,
        },
      ],
    },
    { kind: 'widget', id: 'network' },
    {
      kind: 'example',
      title: 'Example: how much training?',
      ask: [
        t`The $120$ days from topic 15.3. A network with $8$ hidden units has how many weights? How does it do after $300$ and $1000$ rounds? And one with $30$ units?`,
      ],
      work: [
        t`$8\cdot4+1=33$. After $300$ rounds $92.5\%$ on training days and $86.4\%$ on new ones. After $1000$: $94.2\%$ and $84.0\%$. With $30$ units: $95\%$ and $84.7\%$. Training longer made it worse. Stopping early is the cheapest cure there is.`,
      ],
    },
    {
      kind: 'result',
      title: 'Holding a network back',
      lines: [
        t`Early stopping: keep the weights with the best validation error. Weight decay: the price on weights from topic 15.1. Dropout: switch off random units in each round, so that none can rely on another. It acts like a forest of thinned networks. More data beats all three.`,
      ],
    },
    {
      kind: 'derive',
      id: 'adam',
      title: 'Adam: a step size for each weight',
      steps: [
        {
          say: t`Slopes $g$ from small batches are noisy. Keep a running mean of them.`,
          tex: t`m\leftarrow0.9\,m+0.1\,g`,
        },
        {
          say: t`And a running mean of their squares.`,
          tex: t`s\leftarrow0.999\,s+0.001\,g^2`,
        },
        {
          say: t`Step by the first over the root of the second.`,
          tex: t`w\leftarrow w-\eta\,\frac{m}{\sqrt s+\epsilon}`,
          ask: {
            prompt:
              'A weight has slopes that are always ten times larger. How large are its steps?',
            options: [
              { tex: t`\text{The same}` },
              { tex: t`\text{Ten times larger}`, no: t`$m$ and $\sqrt s$ both grow tenfold.` },
              { tex: t`\text{Ten times smaller}`, no: 'Both parts of the fraction grow alike.' },
            ],
          },
          why: t`So each direction gets a step that suits it, which cures the long valley of topic 15.1. At the start both means are too close to zero. The full method divides by $1-0.9^t$ and $1-0.999^t$ to correct that.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a job no line can do',
      ask: [
        t`$y=1$ if exactly one of two switches is on. Show that no straight line works. Then build it from two units that give $1$ if their input is above zero.`,
      ],
      work: [
        t`On the square the ones sit at two opposite corners, and no line separates opposite corners. Unit 1: $x_1+x_2-0.5$, “at least one”. Unit 2: $x_1+x_2-1.5$, “both”. Output: unit 1 less unit 2.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a network that prices',
      ask: [
        t`A Heston price takes one millisecond, and calibration needs $20000$ of them for each of $50$ shares. What can a network do here, and why is this use so safe?`,
      ],
      work: [
        t`$1000$ seconds. Train a network once on a million prices from the slow formula, then ask it in microseconds. There is no noise in the answers and as much data as you like, so overfitting is not a worry. You can measure the largest error on a fine grid before you trust it. The hard case is the other one: noisy markets and one history.`,
      ],
    },
    {
      kind: 'care',
      title: 'Same data, other seed',
      lines: [
        t`Networks start from random weights, and each start ends in another valley. If two seeds give opposite trades for tomorrow, you have found noise. Train ten, take the mean, and look at how much they differ. That spread is the cheapest warning light you can buy.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`How many weights has a network with $20$ inputs, two hidden layers of $64$, and one output?`,
      ],
      work: [t`$20\cdot64+64=1344$, $64\cdot64+64=4160$, $64+1=65$. Together $5569$.`],
    },
    {
      ask: [t`Repeat the hand calculation with $x=1$, $w=0$, $v=1$, $y=1$.`],
      work: [
        t`$h=0$, $f=0$, $\tfrac{\partial L}{\partial f}=-1$, $\tfrac{\partial L}{\partial v}=0$, $\tfrac{\partial L}{\partial w}=-1\cdot1\cdot1=-1$. Only $w$ moves at first.`,
      ],
    },
    {
      ask: [t`What goes wrong if all weights start at zero?`],
      work: [
        t`All hidden units are the same and get the same slopes, so they stay the same for ever. Random starts break the tie.`,
      ],
    },
    {
      ask: [t`Why is $\max(0,z)$ often used in place of $\tanh$ in deep networks?`],
      work: [
        t`For large $|z|$ the slope of $\tanh$ is nearly zero, and a product of many small slopes vanishes. The slope of $\max(0,z)$ is one wherever the unit is on. It is also cheap.`,
      ],
    },
    {
      ask: [
        t`Your training loss jumps up and down and then becomes “not a number”. What do you try first?`,
      ],
      work: [
        t`A step size ten times smaller. Then check the inputs for size and gaps, and cap the length of the slope.`,
      ],
    },
  ],
};

const sequences: Section = {
  id: 'sequences',
  title: 'Machines with a memory',
  plain:
    'Prices come one after the other, and order matters. A recurrent network reads them one by one and carries a small note from step to step. The trouble is that notes fade. The LSTM fixes that with a door that can stay shut, and you will recognise an old friend in it.',
  sources: [{ id: 'deep-learning', at: 'ch. 10' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Recurrent network',
      lines: [
        { tex: t`h_t=\tanh(Wx_t+Uh_{t-1}+b),\qquad \hat y_t=v^\top h_t` },
        t`The same weights at every step. $h_t$ is the memory.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: you know one already',
      ask: [
        t`Show that the volatility rule of topic 5.8, $v_t=\lambda v_{t-1}+(1-\lambda)r_t^2$, is a recurrent network without a bend. How far does it remember for $\lambda=0.94$?`,
      ],
      work: [
        t`$h=v$, input $r^2$, $W=1-\lambda$, $U=\lambda$. A return from $k$ days ago has weight $0.06\cdot0.94^k$. Half of the memory is gone after $\tfrac{\ln0.5}{\ln0.94}=11$ days. GARCH is one with a constant added. So recurrent networks are not exotic. They are GARCH with more numbers in the memory.`,
      ],
    },
    {
      kind: 'derive',
      id: 'vanish',
      title: 'Why plain memory fades',
      steps: [
        {
          say: t`How does the memory now depend on the memory $k$ steps ago? Chain rule, one step at a time. For one unit:`,
          tex: t`\frac{\partial h_t}{\partial h_{t-1}}=u\,(1-h_t^2)`,
        },
        {
          say: t`Over $k$ steps the factors multiply.`,
          tex: t`\frac{\partial h_t}{\partial h_{t-k}}=\prod_{j}u\,(1-h_j^2)`,
          ask: {
            prompt: t`The factor is $0.9$ each time. What is left after $50$ steps?`,
            options: [
              { tex: t`0.5\%` },
              { tex: t`45\%`, no: t`That is $0.9\cdot0.5$. It is $0.9^{50}$.` },
              { tex: t`90\%`, no: 'That is after one step.' },
            ],
          },
          why: t`With $1.1$ it is $117$: the slope explodes. Only a factor of exactly one keeps a memory alive, and nothing in training holds it there.`,
        },
        {
          say: t`Exploding is easy to cure: cap the length of the slope at $c$.`,
          tex: t`g\leftarrow g\cdot\min\Big(1,\frac c{\lVert g\rVert}\Big)`,
          why: t`Fading is not. The slope is simply gone, and the network never learns that something fifty days ago mattered.`,
        },
      ],
    },
    {
      kind: 'definition',
      term: 'LSTM',
      lines: [
        t`A second memory $c_t$, the cell, with three doors between $0$ and $1$. Each door is a small logistic regression on $x_t$ and $h_{t-1}$: forget $f_t$, write $i_t$, read $o_t$.`,
        {
          tex: t`\begin{aligned}c_t&=f_t\,c_{t-1}+i_t\tanh(W_cx_t+U_ch_{t-1}+b_c)\\ h_t&=o_t\tanh(c_t)\end{aligned}`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'lstm',
      title: 'Why the cell remembers',
      steps: [
        {
          say: t`Along the cell the memory is not squeezed. It is only multiplied by the forget door.`,
          tex: t`\frac{\partial c_t}{\partial c_{t-1}}=f_t`,
          why: t`Leaving aside the weaker paths through $h$.`,
        },
        {
          say: t`If the network wants to keep a note, it opens the door fully.`,
          tex: t`f_t\approx1\;\Rightarrow\;\frac{\partial c_t}{\partial c_{t-k}}\approx1`,
          ask: {
            prompt: 'Who decides when to forget?',
            options: [
              { tex: t`\text{The network, at each step}` },
              { tex: t`\text{A fixed }\lambda`, no: 'That was the old volatility rule.' },
              { tex: t`\text{The programmer}`, no: t`$f_t$ is computed from $x_t$ and $h_{t-1}$.` },
            ],
          },
          why: t`It is the rule $v_t=\lambda v_{t-1}+\dots$ with a $\lambda$ that depends on the news. After a shock it can drop the past in one step.`,
        },
      ],
    },
    { kind: 'widget', id: 'memory' },
    {
      kind: 'text',
      lines: [
        t`The GRU is a lighter cousin with two doors and one memory: $h_t=(1-z_t)h_{t-1}+z_t\tilde h_t$. What is forgotten makes room for what is written. It has a quarter fewer weights and is often as good.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: count before you train',
      ask: [
        t`An LSTM with $5$ inputs and $32$ units. How many weights? You have ten years of daily data. Comment.`,
      ],
      work: [
        t`Four small networks of size $32(5+32)+32$: $4\cdot1216=4864$ weights, against $2520$ days. It could learn the history by heart. Use fewer units, train one model on many shares together, or stay with GARCH and its three numbers.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a rival for GARCH',
      ask: [
        t`A colleague’s LSTM predicts tomorrow’s volatility with an error of $18\%$. How do you judge it?`,
      ],
      work: [
        t`Against the simplest rivals on the same days: yesterday’s value, the $0.94$ rule, GARCH, and the mean of the last day, week and month of realised volatility. If these have $18.5\%$, ask whether the difference is more than noise and worth the trouble. Networks win when they get more inputs, such as the order book, or many shares at once. On one series of daily closes they rarely do.`,
      ],
    },
    {
      kind: 'care',
      title: 'Predicting yesterday',
      lines: [
        t`Train a network on prices and draw its guess for each day against the truth. The two lines lie on top of each other, and people celebrate. Look closer: the guess is the truth, one day late. For a random walk “tomorrow is like today” is the best guess and it earns nothing. Always judge on returns.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`The factor per step is $0.95$. After how many steps is less than $1\%$ left?`],
      work: [t`$\tfrac{\ln0.01}{\ln0.95}=90$ steps.`],
    },
    {
      ask: [t`A slope has length $8$ and the cap is $1$. What do you do to it?`],
      work: [t`Divide it by $8$. The direction stays, only the length changes.`],
    },
    {
      ask: [t`Which door values turn an LSTM cell into a plain sum of its inputs?`],
      work: [
        t`$f=1$, $i=1$. If the input is a return, the cell is then the log price. With $i=1$ and $f=0$ it only knows today.`,
      ],
    },
    {
      ask: [
        t`Training on a sequence of $10000$ steps needs all memories of the way. What do people do?`,
      ],
      work: [
        t`Cut the chain: run forward for, say, $100$ steps, go back over these, keep the memory but not the slopes, and go on. Links longer than $100$ steps are then not learned.`,
      ],
    },
    {
      ask: [t`How many weights has a GRU with $5$ inputs and $32$ units?`],
      work: [t`Three small networks: $3\cdot1216=3648$.`],
    },
  ],
};

const attentionTopic: Section = {
  id: 'attention',
  title: 'Attention, from one line to GPT',
  plain:
    'A recurrent network squeezes the whole past into one note. Attention does not: at each step it looks at everything that came before and decides what matters now. Stack this a few dozen times, train it to guess the next word, and you have the machine behind GPT. The core is one line of maths.',
  sources: [
    { id: 'attention', at: 'section 3' },
    { id: 'd2l', at: 'chapter on attention and transformers' },
    { id: 'deep-learning', at: '12.4' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Attention',
      lines: [
        t`Each word is a vector $x_i$. From it make three: a query $q_i=Qx_i$, “what am I looking for?”, a key $k_i=Kx_i$, “what do I offer?”, and a value $v_i=Vx_i$, “what do I say?”. Then`,
        {
          tex: t`y_i=\sum_ja_{ij}v_j,\qquad a_{ij}=\frac{e^{q_i\cdot k_j/\sqrt d}}{\sum_me^{q_i\cdot k_m/\sqrt d}}`,
        },
        t`The weights $a_{ij}$ are positive and add up to one for each $i$. The rule that makes them is called softmax.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: by hand',
      ask: [
        t`Three words with keys $(1,0)$, $(0,1)$ and $(1,1)$. The first asks with $q=(1,0)$. Where does it look?`,
      ],
      work: [
        t`Products $1$, $0$, $1$. Divided by $\sqrt2$: $0.71$, $0$, $0.71$. Exponentials $2.03$, $1$, $2.03$, sum $5.06$. Weights $40\%$, $20\%$, $40\%$. Its new vector is the same mix of the three values.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`You have met this before. The neighbour rule of topic 15.2 also takes a mean of answers, weighted by how similar the question is. The new part is that the machine learns what “similar” means, through $Q$ and $K$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'root',
      title: 'Why divide by the root of d?',
      steps: [
        {
          say: t`At the start the entries of $q$ and $k$ are random with mean $0$ and variance $1$. There are $d$ of them.`,
          tex: t`q\cdot k=\sum_{m=1}^dq_mk_m`,
        },
        {
          say: t`Each product has mean $0$ and variance $1$, and they are independent.`,
          tex: t`\operatorname{Var}(q\cdot k)=d`,
          ask: {
            prompt: t`For $d=64$ the scores have size…`,
            options: [
              { tex: t`\text{about }8` },
              { tex: t`\text{about }1`, no: 'Only after dividing.' },
              { tex: t`\text{about }64`, no: t`$64$ is the variance. Take the root.` },
            ],
          },
        },
        {
          say: t`Two scores of $8$ and $0$ give the weights`,
          tex: t`\frac{e^8}{e^8+1}=99.97\%`,
          why: t`One word gets everything, and the slope of the softmax is nearly zero, so nothing is learned. After dividing by $\sqrt d$ scores have size one and the weights stay soft.`,
        },
      ],
    },
    { kind: 'widget', id: 'attention' },
    {
      kind: 'result',
      title: 'From one layer to a transformer',
      lines: [
        t`Mask: to guess the next word, word $i$ may look only at $j\le i$. Set the other scores to $-\infty$. This is topic 7.3, no looking ahead, in one line of code.`,
        t`Heads: run several small attentions side by side. One may follow grammar, another names.`,
        t`Order: attention does not know who came first, since a sum has no order. So add to each $x_i$ a vector that encodes its place.`,
        t`Block: attention, then a small network on each word alone. Around each of the two, add the input to the output, so that slopes have a free way back, and rescale.`,
        t`Stack the block many times. At the end one more matrix turns each vector into a chance for every word in the dictionary.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: count the weights of GPT-3',
      ask: [
        t`Vectors have length $d=12288$, and there are $96$ blocks. The matrices $Q$, $K$, $V$ and the output matrix are $d\times d$ in total. The small network goes from $d$ to $4d$ and back.`,
      ],
      work: [
        t`Attention $4d^2$, small network $8d^2$. A block has $12d^2=1.81$ billion. Times $96$: $174$ billion. The published number is $175$ billion. The rest is the dictionary and small change. You have just counted the whole machine.`,
      ],
    },
    {
      kind: 'derive',
      id: 'next',
      title: 'What it is trained for',
      steps: [
        {
          say: t`Show it text. At every place it gives a chance to each possible next word. The loss is minus the log of the chance it gave to the word that came.`,
          tex: t`L=-\frac1n\sum_t\ln p(w_{t+1}\mid w_1,\dots,w_t)`,
          why: t`It is the loss of topic 15.3 with a dictionary in place of yes and no.`,
        },
        {
          say: t`$e^L$ is called perplexity. If the machine is unsure among $20$ equally likely words, then`,
          tex: t`e^L=20`,
          ask: {
            prompt: 'And a perfect one?',
            options: [
              { tex: t`1` },
              { tex: t`0`, no: t`$L=0$, and $e^0=1$.` },
              { tex: t`\infty`, no: 'Large is bad here.' },
            ],
          },
        },
        {
          say: t`One text of $1000$ words gives $1000$ lessons at once, with no human to mark them.`,
          tex: t`\text{cost of attention}\propto n^2d`,
          why: t`Each word looks at each other, so a text twice as long costs four times as much. Unlike a recurrent network all places can be computed at the same time, and this made the size possible.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, where it helps',
      ask: [t`Name one good and one bad use of transformers in trading.`],
      work: [
        t`Good: reading. Ten thousand filings, news items or central bank speeches turned into numbers, by a model that learned language from far more text than you own. But check its dates: a model trained on last year’s internet knows how last year ended, so a back-test on that year is a leak, topic 15.2. Bad: a large transformer on one series of daily prices. There are a few thousand noisy examples for millions of weights.`,
      ],
    },
    {
      kind: 'care',
      title: 'Fluent is not true',
      lines: [
        t`The machine is trained to say what is likely to come next, not what is right. It will invent a number, a paper or a price in perfect style. In a desk tool let it point to the source of each claim, and let code do the arithmetic. And attention weights show where it looked, not why it decided.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Scores $2$, $1$, $0$. Compute the softmax.`],
      work: [t`$7.39$, $2.72$, $1$, sum $11.11$: $67\%$, $24\%$, $9\%$.`],
    },
    {
      ask: [t`What do the weights become if all scores are multiplied by $100$? By $0$?`],
      work: [
        t`All weight on the largest, and equal weights. The factor is one over the “temperature” you can set in chat programs.`,
      ],
    },
    {
      ask: [t`With a mask, what are the weights of the very first word?`],
      work: [t`It sees only itself: $100\%$.`],
    },
    {
      ask: [t`Show that without place vectors, shuffling the words only shuffles the outputs.`],
      work: [
        t`$y_i$ is a sum over all $j$ and depends on the pairs $(q_i,k_j)$. A sum does not care about order. So “dog bites man” and “man bites dog” would give the same vectors.`,
      ],
    },
    {
      ask: [t`Reading $4000$ words takes one second of attention. And $32000$?`],
      work: [t`$8^2=64$ seconds. Long texts need tricks: windows, shared keys, or summaries.`],
    },
  ],
};

export const TREES = [trees];
export const STRUCTURE = [structure];
export const NETWORKS = [networks];
export const SEQUENCES = [sequences];
export const ATTENTION = [attentionTopic];

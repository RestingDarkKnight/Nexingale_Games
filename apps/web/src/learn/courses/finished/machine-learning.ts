/** Machine Learning for Trading, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'machines/learning': {
    intro:
      'A model that fits past data perfectly may still predict poorly. This lesson defines training and test error, derives the bias–variance decomposition, and presents validation, regularisation and gradient descent.',
    heads: {
      'Learning from examples': 'Supervised learning',
      'Where the test error comes from': 'The bias–variance decomposition',
      'Example: fifteen points': 'Example: polynomial regression',
      'Two cures': 'Validation and regularisation',
      'Gradient descent, and why it can be slow': 'Gradient descent and conditioning',
      'Example: on the desk, how weak is a good signal?':
        'Example: the strength of a trading signal',
      'New pairs from the same source?': 'Non-stationary data',
    },
    swaps: [
      [
        'noisy numbers, topic 14.11.',
        'noisy numbers (see “The Sharpe Ratio and Backtest Overfitting”).',
      ],
    ],
    summary: [
      'The test error is the mean loss on new data from the same source.',
      'Expected squared test error equals noise plus squared bias plus variance.',
      'Choose the model on validation data and report the error on test data that is used once.',
      'Gradient descent slows down when the curvatures of the loss differ greatly.',
    ],
    checks: [
      q(
        t`A model has squared bias $0.02$, variance $0.05$ and noise variance $0.10$. What is its expected squared test error?`,
        ['0.17', '0.07', '0.12', '0.10'],
        'The three parts add up.',
      ),
      q(
        'Training error falls while validation error rises. What is happening?',
        ['Overfitting', 'Underfitting', 'The learning rate is too small'],
        'The model fits noise in the training data.',
      ),
      q(
        t`A signal has correlation $0.1$ with the next return. What share of the variance does it explain?`,
        ['1%', '10%', '0.1%', '31.6%'],
        t`$R^2=0.1^2$.`,
      ),
    ],
  },
  'machines/market-data': {
    intro:
      'Many excellent back-tests rest on information that was not available at the time. This lesson shows how to build inputs from market data, measures the effect of the bid–ask bounce, and explains the main sources of data leakage.',
    heads: {
      'The bounce: volatility that is not there': 'The bid–ask bounce',
      'Example: one-minute data': 'Example: volatility from one-minute data',
      'Scaling, the honest way': 'Scaling without look-ahead',
      'The leak of overlapping days': 'Leakage from overlapping labels',
      'Example: a miracle on coin flips': 'Example: apparent skill on random data',
      'Example: on the desk, find the leaks': 'Example: finding leaks in a back-test',
      'Clean, but do not wash away': 'Outliers and data cleaning',
    },
    summary: [
      t`The bid–ask bounce adds $s^2/2$ to the variance of trade-price changes and creates negative autocorrelation.`,
      'Scale inputs with means and volatilities computed from past data only.',
      'Labels that span several days overlap, so a random split leaks the answer.',
      'Split by time and leave a gap as long as the label horizon.',
    ],
    checks: [
      q(
        t`The spread is $4$ and the true variance per step is $8$. What is the variance of trade-price changes?`,
        ['16', '8', '12', '24'],
        t`$8+4^2/2$.`,
      ),
      q(
        t`Labels are returns over the next $10$ days. How should you separate training and test data?`,
        ['By time, with a gap of 10 days', 'At random', 'By time, without a gap'],
        'The last training labels would otherwise reach into the test period.',
      ),
      q(
        'You test a strategy on today’s index members over the last ten years. What is the error?',
        ['Survivorship bias', 'Overlapping labels', 'The bid–ask bounce'],
        'Companies that failed or left the index are missing.',
      ),
    ],
  },
  'machines/classes': {
    intro:
      'Classification predicts a category instead of a number. This lesson derives logistic regression from maximum likelihood, introduces support vector machines and kernels, and shows how to turn a probability into a trading decision.',
    heads: {
      'How the weights are found': 'Fitting by maximum likelihood',
      'Example: read a weight': 'Example: interpreting a coefficient',
      'Example: 120 days, a bent border': 'Example: a nonlinear decision boundary',
      'Support vectors: the widest street': 'Support vector machines',
      'Example: a kernel by hand': 'Example: a polynomial kernel',
      'Example: on the desk, when to act': 'Example: a trading threshold',
      'Ninety-eight per cent right, and useless': 'Accuracy with rare classes',
    },
    summary: [
      'Logistic regression models the log-odds as a linear function of the inputs.',
      t`The gradient of the loss is $\sum_i(p_i-y_i)x_i$.`,
      'A support vector machine maximises the margin between the classes. Kernels allow curved boundaries.',
      'Trade when the probability exceeds loss divided by gain plus loss.',
    ],
    checks: [
      q(
        t`A logistic model gives $z=0$. What is the predicted probability?`,
        ['50%', '0%', '100%', 'It depends on the weights'],
        t`$1/(1+e^0)=\tfrac12$.`,
      ),
      q(
        t`A correct trade earns $6$ and a wrong one loses $4$. Above which probability should you trade?`,
        ['40%', '50%', '60%', '67%'],
        t`$6p>4(1-p)$ gives $p>0.4$.`,
      ),
      q(
        'One per cent of loans default. A model that always predicts “no default” has what accuracy?',
        ['99%, and it is useless', '99%, so it is excellent', '50%'],
        'It finds none of the defaults. Look at precision and recall instead.',
      ),
    ],
  },
  'machines/trees': {
    intro:
      'Decision trees split data with a sequence of simple questions. This lesson derives how splits are chosen, why averaging many trees reduces variance, and how boosting reduces bias.',
    heads: {
      'Gini mixture': 'Gini impurity',
      'Grow a tree: one split': 'Choosing a split',
      'Why a crowd of trees is calmer': 'Bagging and random forests',
      'Example: one tree, many trees': 'Example: one tree and a forest',
      'Boosting: trees that correct each other': 'Boosting',
      'Example: a free test set': 'Example: out-of-bag error',
      'Example: on the desk, what matters?': 'Example: permutation importance',
      'Trees cannot leave home': 'Trees cannot extrapolate',
    },
    swaps: [['It is topic 14.2 again:', 'It is diversification again:']],
    summary: [
      'A split is chosen to reduce the weighted Gini impurity as much as possible.',
      t`The mean of $n$ trees has variance $\rho\sigma^2+\dfrac{1-\rho}n\sigma^2$.`,
      'Random forests lower the correlation between trees. Boosting fits new trees to the remaining errors.',
      'Trees average training answers, so they cannot predict beyond the range they have seen.',
    ],
    checks: [
      q(
        t`A group has $20\%$ ones. What is its Gini impurity?`,
        ['0.32', '0.2', '0.16', '0.5'],
        t`$2\times0.2\times0.8$.`,
      ),
      q(
        t`Trees have variance $1$ and pairwise correlation $0.3$. What is the variance of the mean of very many trees?`,
        ['0.3', '0', '1', '0.7'],
        t`Only the term $\rho\sigma^2$ remains.`,
      ),
      q(
        'About what share of the days is not used by one bootstrap tree?',
        ['37%', '0%', '50%', '63%'],
        t`$(1-1/n)^n\to e^{-1}$.`,
      ),
    ],
  },
  'machines/structure': {
    intro:
      'Unsupervised learning looks for structure without labels. This lesson derives principal components, explains k-means and hierarchical clustering, and uses clusters to build a more balanced portfolio.',
    heads: {
      'Principal components, derived': 'Deriving the principal components',
      'Why it always ends': 'Convergence of k-means',
      'Example: how many families?': 'Example: choosing the number of clusters',
      'Example: from correlation to distance': 'Example: a distance from correlations',
      'Example: on the desk, a fairer mix': 'Example: a cluster-based portfolio',
      'It will always find groups': 'Validating clusters',
    },
    summary: [
      'The principal components are the eigenvectors of the covariance matrix, and the eigenvalues are their variances.',
      t`Keeping $k$ components loses the share of the remaining eigenvalues.`,
      'Each step of k-means lowers the total squared distance, so it always stops, sometimes at a poor solution.',
      'Clustering returns groups even for pure noise, so test them on other data.',
    ],
    checks: [
      q(
        t`The eigenvalues of a covariance matrix are $6$, $3$ and $1$. What share of the variance do two components explain?`,
        ['90%', '60%', '67%', '30%'],
        t`$(6+3)/10$.`,
      ),
      q(
        t`What is the distance $\sqrt{2(1-\rho)}$ for a correlation of $0.5$?`,
        ['1', '0.5', '0.71', '1.41'],
        t`$\sqrt{2\times0.5}=1$.`,
      ),
      q(
        'The k-means objective falls with every extra cluster. How do you choose the number of clusters?',
        [
          'Look for the bend where the gain becomes small',
          'Take the largest possible number',
          'Take the smallest objective',
        ],
        'The objective reaches zero when each point is its own cluster.',
      ),
    ],
  },
  'machines/networks': {
    intro:
      'A neural network combines linear steps and simple nonlinear functions. This lesson defines a network with one hidden layer, derives backpropagation by hand, and presents the methods used to train networks and control overfitting.',
    heads: {
      'One hidden layer': 'A network with one hidden layer',
      'Backpropagation by hand': 'Backpropagation',
      'Example: how much training?': 'Example: early stopping',
      'Holding a network back': 'Regularising a network',
      'Adam: a step size for each weight': 'The Adam optimiser',
      'Example: a job no line can do': 'Example: the XOR problem',
      'Example: on the desk, a network that prices': 'Example: a network as a fast pricer',
      'Same data, other seed': 'Dependence on the random seed',
    },
    summary: [
      t`A hidden layer computes $h=\tanh(Wx+b)$ and the output is $v^\top h+c$.`,
      'Backpropagation is the chain rule applied from the output back to the inputs.',
      'Early stopping, weight decay and dropout reduce overfitting.',
      'Train several networks from different seeds and compare them.',
    ],
    checks: [
      q(
        t`How many weights does a network with $3$ inputs, $5$ hidden units and one output have, constants included?`,
        ['26', '20', '15', '21'],
        t`$5(3+2)+1=26$.`,
      ),
      q(
        'What does a network with two linear layers and no activation function compute?',
        ['A linear function', 'Any continuous function', 'A quadratic function'],
        t`$V(Wx)=(VW)x$.`,
      ),
      q(
        t`Validation error rises from round $300$ on, while training error still falls. Which weights do you keep?`,
        ['Those of round 300', 'Those of the last round', 'The initial weights'],
        'This is early stopping.',
      ),
    ],
  },
  'machines/sequences': {
    intro:
      'Recurrent networks process a series step by step and carry a memory. This lesson shows that volatility smoothing is already a recurrent model, explains why gradients vanish, and derives how the LSTM avoids this.',
    heads: {
      'Example: you know one already': 'Example: exponential smoothing as a recurrent network',
      'Why plain memory fades': 'Vanishing and exploding gradients',
      'Why the cell remembers': 'Memory in the LSTM cell',
      'Example: count before you train': 'Example: counting the weights of an LSTM',
      'Example: on the desk, a rival for GARCH': 'Example: comparing an LSTM with GARCH',
      'Predicting yesterday': 'Lagged predictions',
    },
    swaps: [
      [
        'volatility rule of topic 5.8,',
        'volatility rule of the lesson “Historical Volatility, EWMA and GARCH”,',
      ],
    ],
    summary: [
      t`A recurrent network applies the same weights at each step: $h_t=\tanh(Wx_t+Uh_{t-1}+b)$.`,
      'The effect of old inputs is a product of many factors, so it vanishes or explodes.',
      'The LSTM cell is multiplied only by the forget gate, so it can keep information for long.',
      'Compare every model with simple benchmarks on the same days.',
    ],
    checks: [
      q(
        t`Each step multiplies the gradient by $0.5$. What remains after $10$ steps?`,
        ['About 0.001', '0.05', '0.5', '5'],
        t`$0.5^{10}=1/1024$.`,
      ),
      q(
        t`With exponential smoothing at $\lambda=0.9$, what weight does the squared return of two days before the latest one have?`,
        ['0.081', '0.1', '0.9', '0.81'],
        t`$0.1\times0.9^2$.`,
      ),
      q(
        'A network predicts prices, and its curve looks like the true one shifted by a day. What has it learned?',
        ['To repeat the last price', 'To forecast the market', 'Nothing about prices at all'],
        'For a random walk the last price is the best guess, and it is worthless for trading.',
      ),
    ],
  },
  'machines/attention': {
    intro:
      'Attention lets each element of a sequence use information from all earlier ones directly. This lesson defines queries, keys and values, derives the scaling factor, and assembles the transformer that language models are built on.',
    heads: {
      'Example: by hand': 'Example: attention weights by hand',
      'Why divide by the root of d?': 'The scaling factor',
      'From one layer to a transformer': 'The transformer block',
      'Example: count the weights of GPT-3': 'Example: counting the weights of GPT-3',
      'What it is trained for': 'Training objective and cost',
      'Example: on the desk, where it helps': 'Example: uses in trading',
      'Fluent is not true': 'Fluency and accuracy',
    },
    swaps: [
      [
        'This is topic 7.3, no looking ahead, in one line of code.',
        'This is an adapted process, with no looking ahead, in one line of code.',
      ],
      ['It is the loss of topic 15.3 with', 'It is the loss of logistic regression with'],
    ],
    summary: [
      t`Attention output: $y_i=\sum_ja_{ij}v_j$, with softmax weights from $q_i\cdot k_j/\sqrt d$.`,
      t`Dividing by $\sqrt d$ keeps the scores at a stable size.`,
      'A mask prevents each position from seeing later ones.',
      'The model is trained to predict the next token. The cost of attention grows with the square of the length.',
    ],
    checks: [
      q(
        'Two scores are equal. What are the softmax weights?',
        ['One half each', 'One and zero', 'They depend on the values'],
        'Equal exponentials share the weight equally.',
      ),
      q(
        'A text becomes three times as long. By what factor does the cost of attention grow?',
        ['9', '3', '6', '27'],
        t`The cost is proportional to $n^2$.`,
      ),
      q(
        'A language model trained on last year’s news is back-tested on last year’s prices. What is wrong?',
        ['It already knows what happened', 'It has too few weights', 'Nothing'],
        'This is data leakage through the training text.',
      ),
    ],
  },
  'machines/reward': {
    intro:
      'In reinforcement learning an agent learns from rewards instead of correct answers. This lesson defines states, actions and policies, derives the Bellman equation and Q-learning, and applies them to a small trading problem.',
    heads: {
      'The game': 'States, actions and rewards',
      'The value of an action': 'The Bellman equation and Q-learning',
      'Example: greedy is wrong': 'Example: a one-day view is not optimal',
      'Example: how long does it take?': 'Example: learning speed',
      'Try new things, or use what you know?': 'Exploration and exploitation',
      'Example: on the desk, what is the state?': 'Example: designing an execution agent',
      'It will do what you pay for': 'Choosing the reward',
    },
    swaps: [
      ['Part 18 solves', 'The course “Market Microstructure” solves'],
      ['as in topic 5.8, whose', 'as in the lesson “Historical Volatility, EWMA and GARCH”, whose'],
    ],
    summary: [
      'A policy maps states to actions and aims at a large discounted total reward.',
      t`Bellman: $Q(s,a)=\E[r+\gamma\max_{a'}Q(s',a')]$.`,
      t`Q-learning moves $Q(s,a)$ a small step towards $r+\gamma\max Q(s',a')$.`,
      'The agent optimises exactly the reward it is given, including its loopholes.',
    ],
    checks: [
      q(
        t`A reward of $1$ is paid every day for ever, with $\gamma=0.9$. What is the total value, starting today?`,
        ['10', '9', '1', 'Infinite'],
        t`$1/(1-0.9)$.`,
      ),
      q(
        t`$Q=2$, $r=1$, $\gamma=0.9$, the best next value is $3$ and $\eta=0.1$. What is the new $Q$?`,
        ['2.17', '3.7', '2.37', '2.1'],
        t`The target is $1+2.7=3.7$, and $2+0.1\times1.7=2.17$.`,
      ),
      q(
        'Why does the agent sometimes act at random?',
        ['To discover better actions', 'To save computing time', 'To lower the risk'],
        'Without exploration it never learns the value of actions it has not tried.',
      ),
    ],
  },
  'machines/fake-markets': {
    intro:
      'Real markets have only one history, but training often needs many. This lesson compares simulation, resampling and generative adversarial networks, and lists the statistical properties that artificial data must reproduce.',
    heads: {
      'Three marks of a real market': 'Stylised facts of returns',
      'Example: grade four forgers': 'Example: comparing four generators',
      'GAN, a generative adversarial network': 'Generative adversarial network (GAN)',
      'What the game leads to': 'The optimum of the GAN game',
      'Example: on the desk, test a generator': 'Example: testing a generator',
      'Example: the detective’s guess': 'Example: the optimal discriminator',
      'No new information': 'Synthetic data adds no information',
    },
    swaps: [
      [
        'Any fake must pass at least these three, topics 4.5 and 12.1.',
        'Any fake must pass at least these three (see “Volatility Models: ARCH and GARCH”).',
      ],
      [
        'need many paths, as in topic 15.12, and',
        'need many paths, as in the lesson “Deep Hedging”, and',
      ],
    ],
    summary: [
      'Returns are nearly uncorrelated, their sizes are correlated for weeks, and their tails are fat.',
      'Shuffling days keeps the tails and destroys volatility clustering.',
      t`The optimal discriminator is $D^*=\dfrac p{p+q}$, and the generator’s optimum is $q=p$.`,
      'Synthetic data cannot make a weak signal more certain.',
    ],
    checks: [
      q(
        t`At a point the real density is $0.3$ and the generated density is $0.1$. What does the optimal discriminator answer?`,
        ['75%', '30%', '50%', '25%'],
        t`$0.3/(0.3+0.1)$.`,
      ),
      q(
        'You shuffle the order of the daily returns. Which property is lost?',
        ['Volatility clustering', 'Fat tails', 'The mean'],
        'The set of values stays the same, but their order carried the clustering.',
      ),
      q(
        'A signal is significant only after adding a million synthetic days built from the same data. What do you conclude?',
        [
          'Nothing new, since the information is the same',
          'The signal is real',
          'The market has changed',
        ],
        'The synthetic days repeat the luck of the original sample.',
      ),
    ],
  },
  'machines/vol-networks': {
    intro:
      'Implied volatility usually rises when the index falls. This lesson models that reaction with a regression and a neural network, and uses the prediction to improve the delta hedge.',
    heads: {
      'Why it matters: the delta you should use': 'The minimum variance delta',
      'Example: the size of the repair': 'Example: correcting the delta',
      'The rival with three numbers': 'The Hull–White benchmark',
      'Example: a line, a network, and the truth': 'Example: regression and network compared',
      'The whole surface at once': 'Modelling the whole surface',
      'Example: teach it the rules': 'Example: enforcing no-arbitrage',
      'Example: on the desk, is it really better?': 'Example: judging an improvement',
      'Same day, many options': 'The effective sample size',
    },
    swaps: [
      [
        'across strikes, topic 9.8, and',
        'across strikes (see “Put–Call Parity and No-Arbitrage Bounds”), and',
      ],
      ['with time, topic 12.3.', 'with time (see “Volatility Smiles and Surfaces”).'],
    ],
    summary: [
      t`The minimum variance delta is $\Delta_{BS}+\mathcal V\beta$, where $\beta$ is the reaction of implied volatility to the price.`,
      t`For an index $\beta$ is negative, so the best delta of a call is below the Black–Scholes delta.`,
      'A network must beat a simple formula with three parameters to be worth using.',
      'Options quoted on the same day share one market move, so split data by day.',
    ],
    checks: [
      q(
        t`A call has Black–Scholes delta $0.50$ and vega $0.2$ per point. Volatility falls by $0.5$ points per unit rise in the index. What is the minimum variance delta?`,
        ['0.40', '0.50', '0.60', '0.25'],
        t`$0.50+0.2\times(-0.5)$.`,
      ),
      q(
        t`A data set holds $1000$ options on each of $250$ days. How many independent market moves does it contain?`,
        ['About 250', '250,000', '1000'],
        'All options of a day react to the same move.',
      ),
      q(
        'A network predicts call prices that violate convexity in the strike. What does this mean?',
        [
          'The predictions allow an arbitrage',
          'The volatility is too low',
          'The training was too short, and nothing else',
        ],
        'A butterfly with negative cost would be free money.',
      ),
    ],
  },
  'machines/deep-hedging': {
    intro:
      'Deep hedging trains a neural network to hedge an option by simulating many paths and minimising a risk measure. This lesson defines the problem, checks that the network recovers delta without costs, and studies what changes when trading is costly.',
    heads: {
      'The job': 'The hedging problem',
      'How it learns': 'Training the network',
      'Example: it finds delta': 'Example: hedging without costs',
      'Example: with costs it beats delta': 'Example: hedging with costs',
      'And the price': 'Indifference pricing',
      'Example: the world is wilder than the simulator': 'Example: a wrong volatility',
      'Example: on the desk, what is it good for?': 'Example: hedging a book of options',
      'What you must be able to answer': 'Model risk and control',
    },
    swaps: [
      [
        'It is topic 15.6 along time, as in topic 15.7.',
        'It is backpropagation along time, as in recurrent networks.',
      ],
      [
        'fakes of topic 15.10, and',
        'artificial series of the lesson “Generative Models for Market Data”, and',
      ],
    ],
    summary: [
      'The hedge at each date is the output of a network that sees time, price and current holding.',
      'Training minimises a risk measure of the final result over simulated paths.',
      'Without costs the network comes close to the Black–Scholes delta.',
      'With costs it trades less often and accepts slightly more risk for lower cost.',
    ],
    checks: [
      q(
        'Why must the current holding be an input when trading costs money?',
        [
          'The best trade depends on what you already hold',
          'The option price depends on it',
          'It makes the network larger',
        ],
        'With costs it pays to stay inside a band around delta, so the position matters.',
      ),
      q(
        t`The option’s model price is $5$ and the remaining risk of a hedged seller is worth $0.8$. What should the seller charge at least?`,
        ['5.8', '5', '4.2', '0.8'],
        'The seller must be compensated for the risk and costs that remain.',
      ),
      q(
        'A hedger is trained only on paths without jumps. What is the main danger?',
        [
          'It is unprepared for a price gap',
          'It trades too rarely on calm days',
          'It cannot find delta',
        ],
        'The network can only prepare for markets that the simulator produces.',
      ),
    ],
  },
};

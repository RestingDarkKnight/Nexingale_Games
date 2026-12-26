/** 5.5 Linear regression: the best line, the best plane, and how they mislead. */
import type { Section } from '../../course/types';

const t = String.raw;

const line: Section = {
  id: 'least-squares',
  title: 'The best straight line',
  plain:
    'Draw the line through a cloud of points that has the smallest squared misses. Its slope says how much one thing moves with another. In finance that slope has names: beta, and hedge ratio.',
  sources: [
    { id: 'pishro-nik', at: '8.5' },
    { id: 'ruppert', at: '9.2, 11.10' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Simple linear regression',
      lines: [
        {
          tex: t`Y_i=\beta_0+\beta_1x_i+\varepsilon_i,\qquad\E\varepsilon_i=0,\ \operatorname{Var}\varepsilon_i=\sigma^2`,
        },
        t`The errors are uncorrelated with each other and with $x$. The line describes the mean of $Y$ for a given $x$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'ols',
      title: 'Least squares',
      steps: [
        {
          say: 'Choose the line with the smallest sum of squared misses.',
          tex: t`Q(b_0,b_1)=\sum_i(y_i-b_0-b_1x_i)^2`,
        },
        {
          say: t`Slope of $Q$ in $b_0$ equal to zero: the misses add to zero, so the line goes through the centre of the cloud.`,
          tex: t`b_0=\bar y-b_1\bar x`,
        },
        {
          say: t`Put that in, and set the slope in $b_1$ to zero.`,
          tex: t`\sum_i(x_i-\bar x)\big[(y_i-\bar y)-b_1(x_i-\bar x)\big]=0`,
        },
        {
          say: t`Solve for $b_1$.`,
          tex: t`\hat\beta_1=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^2}=\frac{s_{xy}}{s_x^2}=r\,\frac{s_y}{s_x}`,
          ask: {
            prompt: 'What is the slope in words?',
            options: [
              { tex: t`\text{covariance over the variance of }x` },
              {
                tex: t`\text{covariance over the variance of }y`,
                no: t`That is the slope of $x$ on $y$, a different line.`,
              },
              { tex: t`\text{the correlation}`, no: 'Only if both have the same spread.' },
            ],
          },
        },
      ],
    },
    { kind: 'widget', id: 'fit-line' },
    {
      kind: 'result',
      title: 'How sure is the slope?',
      lines: [
        {
          tex: t`\mathrm{se}(\hat\beta_1)=\frac s{\sqrt{\sum(x_i-\bar x)^2}},\qquad s^2=\frac{\sum\hat\varepsilon_i^2}{n-2}`,
        },
        t`It is better with more data, less noise, and a wider spread of $x$. The share of variance explained is $R^2=1-\tfrac{\sum\hat\varepsilon_i^2}{\sum(y_i-\bar y)^2}=r^2$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: beta by hand',
      ask: [
        t`Five months of returns in %. Index: $-2,-1,0,1,2$. Share: $-3,-1,0,2,2$. Find beta, alpha and $R^2$.`,
      ],
      work: [
        t`$\bar x=0$, $\bar y=0$. $s_{xy}$ sum: $6+1+0+2+4=13$. $\sum x^2=10$. $\hat\beta=1.3$, $\hat\alpha=0$.`,
        t`Misses: $-0.4,0.3,0,0.7,-0.6$, sum of squares $1.1$. $\sum y^2=18$, so $R^2=0.94$. $s=\sqrt{1.1/3}=0.61$ and the error of beta is $\tfrac{0.61}{\sqrt{10}}=0.19$.`,
        t`To hedge ₹100 of the share, sell ₹130 of the index. The $R^2$ is the share of variance that the hedge removes.`,
      ],
    },
    {
      kind: 'care',
      title: 'There are two lines',
      lines: [
        t`The line of $y$ on $x$ has slope $r\tfrac{s_y}{s_x}$. The line of $x$ on $y$, drawn in the same picture, has slope $\tfrac1r\tfrac{s_y}{s_x}$, which is steeper. Decide which one you want to predict. If $x$ itself is measured with noise, the first slope comes out too flat.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$r=0.6$, $s_x=2\%$, $s_y=3\%$. Find the slope and the share explained.`],
      work: [t`$0.6\times1.5=0.9$, and $R^2=0.36$.`],
    },
    {
      ask: [t`Show that the errors of the fit are uncorrelated with $x$ in the sample.`],
      work: [
        t`The second equation says $\sum(x_i-\bar x)\hat\varepsilon_i=0$. That is what “best line” means: nothing straight is left to use.`,
      ],
    },
    {
      ask: [t`Show that if the errors are normal, least squares is maximum likelihood.`],
      work: [
        t`$\ell=-\tfrac n2\ln\sigma^2-\tfrac Q{2\sigma^2}$. Largest where $Q$ is smallest, for any $\sigma$.`,
      ],
    },
    {
      ask: [
        t`You measure $x$ with noise: you see $x+u$, where $u$ is independent with variance $\sigma_u^2$. What does the slope converge to?`,
      ],
      work: [
        t`$\beta\,\dfrac{\sigma_x^2}{\sigma_x^2+\sigma_u^2}$. It shrinks towards zero. More data do not help.`,
      ],
    },
    {
      ask: [
        t`A regression of a fund’s daily returns on the index over three years gives alpha $0.02\%$ a day with $s=0.6\%$. Is alpha there?`,
      ],
      work: [
        t`Error $\approx\tfrac{0.6}{\sqrt{756}}=0.022\%$, so $t=0.9$. It would be $5\%$ a year, if it were real. You cannot tell.`,
      ],
    },
  ],
};

const plane: Section = {
  id: 'many-regressors',
  title: 'Many explanations at once',
  plain:
    'With several explanations the best line becomes a best plane, and one matrix formula covers every case. Each slope now answers a narrower question: what does this one add, with the others held still?',
  sources: [
    { id: 'pishro-nik', at: '8.5.4' },
    { id: 'ruppert', at: '9.3 to 9.6, 10.1, 13.3' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'normal-equations',
      title: 'The formula',
      steps: [
        {
          say: t`Put the data in a matrix $X$: a row per observation, a column per explanation, and a first column of ones.`,
          tex: t`\mathbf y=X\boldsymbol\beta+\boldsymbol\varepsilon`,
        },
        {
          say: t`The fit $X\hat{\boldsymbol\beta}$ is the point closest to $\mathbf y$ among all combinations of the columns. So the miss stands at a right angle to each column.`,
          tex: t`X^\top(\mathbf y-X\hat{\boldsymbol\beta})=0`,
          ask: {
            prompt: t`The miss is at a right angle to every column of $X$. How do you write that?`,
            options: [
              { tex: t`X^\top(\mathbf y-X\hat{\boldsymbol\beta})=0` },
              { tex: t`\mathbf y-X\hat{\boldsymbol\beta}=0`, no: 'That asks for a perfect fit.' },
              {
                tex: t`\mathbf y^\top X=0`,
                no: t`That says $\mathbf y$ itself has nothing to do with the columns.`,
              },
            ],
          },
        },
        {
          say: 'Solve.',
          tex: t`\hat{\boldsymbol\beta}=(X^\top X)^{-1}X^\top\mathbf y`,
        },
        {
          say: 'The errors of the slopes and how they are linked:',
          tex: t`\operatorname{Cov}(\hat{\boldsymbol\beta})=\sigma^2(X^\top X)^{-1}`,
          why: t`$\hat{\boldsymbol\beta}=\boldsymbol\beta+(X^\top X)^{-1}X^\top\boldsymbol\varepsilon$. Use $\operatorname{Cov}(A\boldsymbol\varepsilon)=\sigma^2AA^\top$.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Gauss and Markov',
      lines: [
        t`If the errors have mean zero, equal variance and no correlation, no other unbiased rule that is linear in $\mathbf y$ has smaller variance. If they do not, least squares is still unbiased, but the printed errors of the slopes are wrong.`,
      ],
    },
    { kind: 'head', title: 'Five ways to fool yourself' },
    {
      kind: 'text',
      lines: [
        t`1. Twins. If two explanations have correlation $\rho$, the variance of each slope is multiplied by $\tfrac1{1-\rho^2}$, the variance inflation factor. At $\rho=0.95$ that is $10$. The fit is fine, but you cannot say which twin did it.`,
        t`2. Something left out. If $z$ matters and moves with $x$, the slope of $x$ takes the credit: it is off by $\beta_z\times$ (the slope of $z$ on $x$).`,
        t`3. Too many. $R^2$ never falls when you add a column, even one of random numbers. With $n$ points and $p$ useless columns it is about $\tfrac pn$ by luck. Look at adjusted $R^2$, BIC or fresh data.`,
        t`4. One point rules. A point far out in $x$ pulls the line to itself. Fit again without it.`,
        t`5. Time. If neighbouring errors are linked, or if both series wander, the printed $t$-values can be absurd. Topic 5.7 shows how two unrelated random walks “explain” each other.`,
      ],
    },
    { kind: 'widget', id: 'twins' },
    {
      kind: 'example',
      title: 'Example: a bank share and two indices',
      ask: [
        t`You explain a bank’s returns with the market ($\beta=1.4$ alone). Then you add the bank index. The market slope falls to $0.2$ and the bank index gets $0.9$. What happened?`,
      ],
      work: [
        t`The bank index carries the market inside it, with a slope of about $1.33$: $0.2+0.9\times1.33=1.4$. Both regressions are right. The first asks what happens to the bank when the market moves. The second asks what happens if the market moves and the bank index does not, which is a rare kind of day.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Check that the matrix formula gives the simple slope for one explanation with $\bar x=0$.`,
      ],
      work: [
        t`$X^\top X=\begin{pmatrix}n&0\\0&\sum x^2\end{pmatrix}$ and $X^\top\mathbf y=\begin{pmatrix}\sum y\\\sum xy\end{pmatrix}$, so $\hat\beta_0=\bar y$ and $\hat\beta_1=\tfrac{\sum xy}{\sum x^2}$.`,
      ],
    },
    {
      ask: [t`You regress $60$ monthly returns on $12$ random columns. What $R^2$ do you expect?`],
      work: [t`About $\tfrac{12}{59}=20\%$. Many published models of monthly returns have less.`],
    },
    {
      ask: [
        t`Two explanations have correlation $0.8$. By what factor do the errors of the slopes grow compared with uncorrelated ones?`,
      ],
      work: [t`$\tfrac1{\sqrt{1-0.64}}=1.67$.`],
    },
    {
      ask: [
        t`Ice cream sales $x$ and drownings $y$ have a positive slope. Name $z$, and the sign of the bias.`,
      ],
      work: [
        t`Heat. It raises both, so the bias is positive. Holding temperature still, the slope should be near zero.`,
      ],
    },
    {
      ask: [
        t`Ridge regression uses $(X^\top X+kI)^{-1}X^\top\mathbf y$. What does $k>0$ do for twins, and what does it cost?`,
      ],
      work: [
        t`It makes the matrix safe to invert and shares the effect between the twins, so the slopes vary far less. It pulls all slopes towards zero, which is a bias. It is shrinkage again, and topic 15.2 studies it.`,
      ],
    },
  ],
};

export const REGRESSION: readonly Section[] = [line, plane];

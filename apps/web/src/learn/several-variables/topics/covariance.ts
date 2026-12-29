/** 3.3 Covariance and correlation: moving together, and the bell in two dimensions. */
import type { Section } from '../../course/types';
import { safestWeight, twoAssetVol } from '../maths';

const t = String.raw;
const f = (x: number, d = 3) => x.toFixed(d);

const covariance: Section = {
  id: 'covariance',
  title: 'Moving together',
  plain:
    'Covariance asks whether two numbers tend to be above their averages at the same time. Correlation puts it on a scale from minus one to one. It is what decides how much a portfolio is worth more than its parts.',
  sources: [{ id: 'pishro-nik', at: '5.3.1' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Covariance and correlation',
      lines: [
        { tex: t`\operatorname{Cov}(X,Y)=\E\big[(X-\mu_X)(Y-\mu_Y)\big]=\E[XY]-\E X\,\E Y` },
        { tex: t`\rho=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\,\sigma_Y}` },
        t`Covariance has units. Correlation has none, and does not change when you rescale or shift either variable by a positive factor.`,
      ],
    },
    {
      kind: 'derive',
      id: 'sum-variance',
      title: 'The variance of any sum',
      steps: [
        {
          say: t`Take both means as zero. It changes nothing. Square the sum.`,
          tex: t`\operatorname{Var}(aX+bY)=\E[(aX+bY)^2]`,
        },
        {
          say: 'Open it up.',
          tex: t`=a^2\operatorname{Var}X+b^2\operatorname{Var}Y+2ab\operatorname{Cov}(X,Y)`,
          ask: {
            prompt: 'What is the cross term?',
            options: [
              { tex: t`2ab\operatorname{Cov}(X,Y)` },
              { tex: t`ab\operatorname{Cov}(X,Y)`, no: t`$(u+v)^2$ has $2uv$ in the middle.` },
              { tex: t`0`, no: t`Only if they are uncorrelated.` },
            ],
          },
        },
        {
          say: t`A variance is never negative, for any $a$ and $b$. Choose $a=\tfrac1{\sigma_X}$ and $b=\pm\tfrac1{\sigma_Y}$.`,
          tex: t`2\pm2\rho\ge0\;\Rightarrow\;-1\le\rho\le1`,
        },
        {
          say: t`At $\rho=\pm1$ the variance is zero, so one is an exact straight-line function of the other.`,
          tex: t`\frac Y{\sigma_Y}=\pm\frac X{\sigma_X}+\text{constant}`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: two shares',
      ask: [
        t`Share 1 has volatility $20\%$, share 2 has $30\%$, and $\rho=0.3$. What is the volatility of half and half? Which mix is the calmest?`,
      ],
      work: [
        t`$0.25(0.04)+0.25(0.09)+2(0.25)(0.3)(0.2)(0.3)=0.0415$, so $${f(100 * twoAssetVol(0.5, 0.2, 0.3, 0.3), 1)}\%$. The average of the two is $25\%$.`,
        t`Set the slope in $w$ to zero:`,
        {
          tex: t`w^*=\frac{\sigma_2^2-\rho\sigma_1\sigma_2}{\sigma_1^2+\sigma_2^2-2\rho\sigma_1\sigma_2}\approx${f(safestWeight(0.2, 0.3, 0.3), 2)}`,
        },
        t`With $${f(100 * safestWeight(0.2, 0.3, 0.3), 0)}\%$ in share 1 the volatility is $${f(100 * twoAssetVol(safestWeight(0.2, 0.3, 0.3), 0.2, 0.3, 0.3), 1)}\%$, less than either alone, although you hold some of the wilder one.`,
      ],
    },
    { kind: 'widget', id: 'two-shares' },
    {
      kind: 'care',
      title: 'Zero correlation is not independence',
      lines: [
        t`Let $X\sim N(0,1)$ and $Y=X^2$. Then $\operatorname{Cov}(X,Y)=\E[X^3]=0$, yet $Y$ is known exactly once you see $X$. Correlation sees only straight lines. A sold straddle has almost no correlation with the market and is ruined by any large move in it.`,
      ],
    },
    { kind: 'widget', id: 'nothing' },
    {
      kind: 'result',
      title: 'The floor under diversification',
      lines: [
        t`Hold $n$ shares in equal parts, each with volatility $\sigma$ and every pair with correlation $\rho$. Then`,
        {
          tex: t`\operatorname{Var}=\frac{\sigma^2}n+\frac{n-1}n\,\rho\,\sigma^2\;\longrightarrow\;\rho\,\sigma^2`,
        },
        t`With $\sigma=30\%$ and $\rho=0.25$, no number of shares takes you below $15\%$. What cannot be spread away is the market itself.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`From the table in topic 3.1, give falls, flat and rises the values $-1,0,1$. Find the correlation of A and B.`,
      ],
      work: [
        t`$\E A=\E B=0.1$, $\E[A^2]=\E[B^2]=0.7$, so each variance is $0.69$. $\E[AB]=0.20+0.25-0.05-0.05=0.35$. Covariance $0.34$ and $\rho=0.493$.`,
      ],
    },
    {
      ask: [
        t`Show that $\operatorname{Cov}(X+Z,Y)=\operatorname{Cov}(X,Y)+\operatorname{Cov}(Z,Y)$. Then find $\operatorname{Cov}(X+Y,X-Y)$ when the variances are equal.`,
      ],
      work: [
        t`It follows from the linearity of the mean. Then $\operatorname{Var}X-\operatorname{Var}Y=0$: the sum and the difference are uncorrelated.`,
      ],
    },
    {
      ask: [
        t`You own share 1 with $\sigma_1=25\%$ and hedge with an index of $\sigma_2=15\%$, $\rho=0.8$. How much index do you sell per rupee of share, and what volatility is left?`,
      ],
      work: [
        t`$h=\rho\dfrac{\sigma_1}{\sigma_2}=1.33$. Left: $\sigma_1\sqrt{1-\rho^2}=25\%\times0.6=15\%$. A correlation of $0.8$ sounds high, and it removes only $40\%$ of the risk.`,
      ],
    },
    {
      ask: [t`Three shares, each pair with the same correlation $\rho$. How low can $\rho$ be?`],
      work: [
        t`The variance of the sum is $3\sigma^2+6\rho\sigma^2\ge0$, so $\rho\ge-\tfrac12$. In general $\rho\ge-\tfrac1{n-1}$. Everyone cannot be everyone else’s opposite.`,
      ],
    },
    {
      ask: [
        t`Two funds each have correlation $0.7$ with the market. Must they be positively correlated with each other?`,
      ],
      work: [
        t`Write each as $0.7M+\sqrt{0.51}\,\varepsilon_i$. Their correlation is $0.49+0.51\operatorname{Corr}(\varepsilon_1,\varepsilon_2)$, which can be as low as $-0.02$. Being alike to a third thing guarantees little unless the squares add to more than one.`,
      ],
    },
  ],
};

const bivariate: Section = {
  id: 'two-bells',
  title: 'The bell in two dimensions',
  plain:
    'Two normal variables that move together make a tilted hill. Cut the hill anywhere and the slice is again a bell. The centre of the slice moves with the news, but less than you might think. That is why extreme results are usually followed by milder ones.',
  sources: [{ id: 'pishro-nik', at: '5.3.2' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Bivariate normal',
      lines: [
        t`$(X,Y)$ is bivariate normal if every combination $aX+bY$ is normal. Two standard ones with correlation $\rho$ can be built from independent $Z_1,Z_2\sim N(0,1)$:`,
        { tex: t`X=Z_1,\qquad Y=\rho Z_1+\sqrt{1-\rho^2}\,Z_2` },
      ],
    },
    {
      kind: 'derive',
      id: 'slice-bell',
      title: 'Everything from the construction',
      steps: [
        {
          say: t`Check the variance of $Y$ and the correlation.`,
          tex: t`\operatorname{Var}Y=\rho^2+(1-\rho^2)=1,\qquad\E[XY]=\rho`,
        },
        {
          say: t`Now suppose you learn $X=x$. In $Y$ the first part is fixed and the second is still a fresh normal.`,
          tex: t`Y\mid X=x\;\sim\;N(\rho x,\;1-\rho^2)`,
          ask: {
            prompt: t`What is the distribution of $Y$ given $X=x$?`,
            options: [
              { tex: t`N(\rho x,\;1-\rho^2)` },
              { tex: t`N(x,\;1-\rho^2)`, no: t`Only the share $\rho$ of $x$ is passed on to $Y$.` },
              { tex: t`N(\rho x,\;1)`, no: 'The news must reduce the doubt.' },
            ],
          },
        },
        {
          say: 'With general means and volatilities the best guess is a straight line.',
          tex: t`\E[Y\mid X]=\mu_Y+\rho\frac{\sigma_Y}{\sigma_X}(X-\mu_X)`,
        },
        {
          say: 'The joint density is edge times slice.',
          tex: t`f(x,y)=\frac{1}{2\pi\sqrt{1-\rho^2}}\exp\left(-\frac{x^2-2\rho xy+y^2}{2(1-\rho^2)}\right)`,
          why: t`$\varphi(x)$ times a normal density in $y$ with mean $\rho x$ and variance $1-\rho^2$. In the exponent, $x^2+\tfrac{(y-\rho x)^2}{1-\rho^2}=\tfrac{x^2-2\rho xy+y^2}{1-\rho^2}$.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Special to the normal',
      lines: [
        t`If $(X,Y)$ is bivariate normal and $\rho=0$, the density splits into a product, so $X$ and $Y$ are independent. This holds because they are jointly normal. Two variables that are each normal can be uncorrelated and still dependent.`,
      ],
    },
    { kind: 'widget', id: 'cloud' },
    {
      kind: 'example',
      title: 'Example: regression to the mean',
      ask: [
        t`A fund’s results in two years are bivariate normal with $\rho=0.3$. This year it is two standard deviations above average. What do you expect next year? What is the chance that it does better still?`,
      ],
      work: [
        t`Expect $0.3\times2=0.6$ standard deviations above. The spread around that is $\sqrt{1-0.09}=0.954$.`,
        t`$P(Y>2)=P\left(Z>\tfrac{2-0.6}{0.954}\right)=P(Z>1.47)=0.071$.`,
        'Nothing dragged the fund down. It was chosen for being extreme, and part of being extreme is luck, which does not repeat.',
      ],
    },
    {
      kind: 'example',
      title: 'Example: when both fall',
      ask: [
        t`Two shares have $\rho=0.5$. Each falls below its $-1.645\sigma$ level on $5\%$ of days. Share X is exactly at that level today. How likely is it that Y is below its own?`,
      ],
      work: [
        t`$Y\sim N(-0.8225,\,0.75)$: $P(Y<-1.645)=N\left(\tfrac{-1.645+0.8225}{0.866}\right)=N(-0.95)=0.171$. More than three times the usual $5\%$. In real crashes it is higher still, and topic 3.6 asks why.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$X,Y$ are standard bivariate normal with $\rho=0.6$. Find $P(Y>0\mid X=1)$.`],
      work: [t`$Y\sim N(0.6,0.64)$, so $P=N(\tfrac{0.6}{0.8})=N(0.75)=0.773$.`],
    },
    {
      ask: [t`Find $P(X>0,\,Y>0)$ for standard bivariate normal with correlation $\rho$.`],
      hint: t`Write $X=R\cos\theta$, and see when both are positive as an angle.`,
      work: [
        t`With independent $Z_1,Z_2$ the angle is even. $X>0$ is a half plane, and $Y>0$ is another, turned by the angle $\arcsin\rho$. They overlap in $\tfrac\pi2+\arcsin\rho$:`,
        { tex: t`P=\frac14+\frac{\arcsin\rho}{2\pi}` },
        t`For $\rho=0.5$ it is $\tfrac13$.`,
      ],
    },
    {
      ask: [
        t`Let $X\sim N(0,1)$ and $S=\pm1$ with equal chance, independent. Put $Y=SX$. Show that $Y$ is normal and uncorrelated with $X$, but not independent.`,
      ],
      work: [
        t`Flipping a symmetric variable changes nothing, so $Y\sim N(0,1)$. $\E[XY]=\E S\,\E X^2=0$. But $|Y|=|X|$. And $X+Y$ is zero half the time, so the pair is not bivariate normal.`,
      ],
    },
    {
      ask: [
        t`A signal has correlation $0.1$ with tomorrow’s return, $\sigma=1.5\%$. It reads $+2$ standard deviations. What are the forecast and the chance of a rise? (Both have mean zero.)`,
      ],
      work: [
        t`Forecast $0.1\times2\times1.5\%=0.3\%$. $P(\text{rise})=N\left(\tfrac{0.2}{\sqrt{0.99}}\right)=N(0.201)=0.58$.`,
      ],
    },
    {
      ask: [
        t`Two assets with $\rho=0.9$ and equal volatility. You are long one and short the other. What volatility is left, relative to one asset?`,
      ],
      work: [
        t`$\sqrt{2-2(0.9)}=0.447$. At $\rho=0.99$ it is $0.141$. Pair traders live on the difference between $0.9$ and $0.99$, and on its not changing.`,
      ],
    },
  ],
};

export const COVARIANCE: readonly Section[] = [covariance, bivariate];

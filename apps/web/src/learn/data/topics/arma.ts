/** 5.8 Forecasting models: AR, MA, ARMA, ARIMA, SARIMA and SARIMAX. */
import type { Section } from '../../course/types';

const t = String.raw;

const arma: Section = {
  id: 'arma',
  title: 'AR, MA and how to tell them apart',
  plain:
    'Some series remember their past values, others remember their past shocks, and some remember both. Two pictures, the autocorrelation and the partial autocorrelation, usually tell you which. All of it can be written with one small symbol for “yesterday”.',
  sources: [
    { id: 'ruppert', at: '12.6 to 12.8, 12.13' },
    { id: 'tsay', at: '2.4 to 2.6' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'AR, MA and ARMA',
      lines: [
        t`Let $B$ shift back one step: $BX_t=X_{t-1}$.`,
        { tex: t`\text{AR}(p):\ X_t=\phi_1X_{t-1}+\dots+\phi_pX_{t-p}+\varepsilon_t` },
        {
          tex: t`\text{MA}(q):\ X_t=\varepsilon_t+\theta_1\varepsilon_{t-1}+\dots+\theta_q\varepsilon_{t-q}`,
        },
        { tex: t`\text{ARMA}(p,q):\ \phi(B)X_t=\theta(B)\varepsilon_t` },
        t`with $\phi(B)=1-\phi_1B-\dots-\phi_pB^p$ and $\theta(B)=1+\theta_1B+\dots+\theta_qB^q$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'invert-ar',
      title: 'An AR is an endless MA',
      steps: [
        { say: 'Write the AR(1) with B.', tex: t`(1-\phi B)X_t=\varepsilon_t` },
        {
          say: t`Divide. For $|\phi|<1$ use the geometric series.`,
          tex: t`X_t=\frac1{1-\phi B}\,\varepsilon_t=\sum_{k\ge0}\phi^k\varepsilon_{t-k}`,
          ask: {
            prompt: t`What is $\tfrac1{1-\phi B}$?`,
            options: [
              { tex: t`1+\phi B+\phi^2B^2+\cdots` },
              { tex: t`1-\phi B+\phi^2B^2-\cdots`, no: t`That is $\tfrac1{1+\phi B}$.` },
              { tex: t`1+\phi B`, no: 'Multiply out: a term in B squared is left over.' },
            ],
          },
        },
        {
          say: t`In general the AR part can be divided out, and the series is stationary, if every root of $\phi(z)=0$ lies outside the unit circle.`,
          tex: t`\phi(z)=0\;\Rightarrow\;|z|>1`,
        },
        {
          say: t`In the same way an MA is an endless AR if the roots of $\theta(z)$ lie outside the circle. Then it is called invertible, and you can recover the shocks from the data.`,
          tex: t`\varepsilon_t=\sum_{k\ge0}(-\theta)^kX_{t-k}`,
        },
      ],
    },
    {
      kind: 'definition',
      term: 'Partial autocorrelation',
      lines: [
        t`The partial autocorrelation at lag $k$ is the last slope when you regress $X_t$ on $X_{t-1},\dots,X_{t-k}$. It asks what day $k$ adds once the days between are known.`,
      ],
    },
    {
      kind: 'table',
      head: ['Model', 'Autocorrelation', 'Partial autocorrelation'],
      rows: [
        ['AR(p)', 'fades away', 'stops after p'],
        ['MA(q)', 'stops after q', 'fades away'],
        ['ARMA(p, q)', 'fades away', 'fades away'],
        ['Random walk', 'stays near 1', '1 at lag one, then 0'],
      ],
    },
    { kind: 'widget', id: 'which-model' },
    {
      kind: 'example',
      title: 'Example: a cycle from two lags',
      ask: [
        t`$X_t=1.2X_{t-1}-0.8X_{t-2}+\varepsilon_t$. Is it stationary, and what does it look like?`,
      ],
      work: [
        t`Roots of $1-1.2z+0.8z^2$: $z=\tfrac{1.2\pm\sqrt{1.44-3.2}}{1.6}=0.75\pm0.83i$, with size $\sqrt{1/0.8}=1.118>1$. Stationary.`,
        t`Complex roots make waves: the angle is $\arctan\tfrac{0.829}{0.75}=47.9°$, so a cycle lasts about $\tfrac{360}{47.9}=7.5$ steps, and fades by $\sqrt{0.8}=0.89$ each step.`,
      ],
    },
    {
      kind: 'result',
      title: 'Box and Jenkins',
      lines: [
        '1. Plot. Take logs or differences until the series looks stationary. 2. Read p and q off the two pictures, or let AIC or BIC choose. 3. Fit by maximum likelihood. 4. Check that what is left is white noise, with Ljung–Box. If not, go back. 5. Forecast, and test on data that you kept aside.',
      ],
    },
  ],
  problems: [
    {
      ask: [t`Is $X_t=0.5X_{t-1}+0.5X_{t-2}+\varepsilon_t$ stationary?`],
      work: [
        t`$1-0.5z-0.5z^2=0$ at $z=1$. A unit root: no. Its changes follow $\Delta X_t=-0.5\Delta X_{t-1}+\varepsilon_t$, which is stationary.`,
      ],
    },
    {
      ask: [t`Autocorrelations: $-0.4$ at lag one, then nothing. Which model? Find $\theta$.`],
      work: [
        t`MA(1): $\tfrac\theta{1+\theta^2}=-0.4$, so $\theta=-0.5$ or $-2$. Take the invertible one, $-0.5$.`,
      ],
    },
    {
      ask: [t`Why can no MA(1) have $\rho_1=0.6$?`],
      work: [
        t`$\left|\tfrac\theta{1+\theta^2}\right|\le\tfrac12$, with equality at $\theta=\pm1$.`,
      ],
    },
    {
      ask: [t`Simplify $X_t=0.5X_{t-1}+\varepsilon_t-0.5\varepsilon_{t-1}$.`],
      work: [
        t`$(1-0.5B)X_t=(1-0.5B)\varepsilon_t$, so $X_t=\varepsilon_t$: white noise. If a fitted AR and MA part nearly cancel, use a smaller model.`,
      ],
    },
    {
      ask: [
        t`An AR(1) with $\phi=0.6$ is seen through noise: $Y_t=X_t+\eta_t$. Which model does $Y$ follow?`,
      ],
      work: [
        t`ARMA(1,1). $(1-0.6B)Y_t=\varepsilon_t+\eta_t-0.6\eta_{t-1}$, and the right side has memory of one step. That is a common reason why both parts appear.`,
      ],
    },
  ],
};

const forecasting: Section = {
  id: 'forecasting',
  title: 'Forecasts with ARIMA and its relatives',
  plain:
    'Add differences for wandering levels, a season for patterns that repeat, and outside information if you have it. The letters grow, but the idea does not change. The part people forget is how fast the error of a forecast grows.',
  sources: [
    { id: 'ruppert', at: '12.9, 12.12, 13.1, 13.3' },
    { id: 'tsay', at: '2.4.3, 2.8, 2.9' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'ARIMA, SARIMA, SARIMAX',
      lines: [
        t`ARIMA($p,d,q$): the $d$-th differences follow an ARMA($p,q$).`,
        { tex: t`\phi(B)(1-B)^dX_t=\theta(B)\varepsilon_t` },
        t`SARIMA adds the same three pieces at the season $s$, such as $s=12$ for months:`,
        { tex: t`\Phi(B^s)\phi(B)(1-B)^d(1-B^s)^DX_t=\Theta(B^s)\theta(B)\varepsilon_t` },
        t`SARIMAX adds explanations from outside: $X_t=\beta^\top z_t+$ a SARIMA error.`,
      ],
    },
    {
      kind: 'derive',
      id: 'forecast-error',
      title: 'How far ahead can you see?',
      steps: [
        {
          say: t`For an AR(1), put the model into itself $h$ times.`,
          tex: t`X_{t+h}=\phi^hX_t+\varepsilon_{t+h}+\phi\varepsilon_{t+h-1}+\dots+\phi^{h-1}\varepsilon_{t+1}`,
        },
        {
          say: 'The best forecast is the conditional mean. Future shocks have mean zero.',
          tex: t`\hat X_{t+h}=\phi^hX_t`,
          ask: {
            prompt: t`What is $\E[X_{t+h}\mid X_t]$?`,
            options: [
              { tex: t`\phi^hX_t` },
              { tex: t`h\phi X_t`, no: t`Each step multiplies by $\phi$.` },
              { tex: t`X_t`, no: t`Only for a random walk, $\phi=1$.` },
            ],
          },
        },
        {
          say: 'The miss is the sum of the future shocks, so its variance is',
          tex: t`\sigma^2(1+\phi^2+\dots+\phi^{2(h-1)})=\sigma^2\,\frac{1-\phi^{2h}}{1-\phi^2}`,
        },
        {
          say: t`For $|\phi|<1$ it levels off at the variance of the series: far ahead you know only the average. For $\phi=1$ it is $h\sigma^2$, without limit.`,
          tex: t`\text{band}:\ \hat X_{t+h}\pm1.96\sqrt{\text{variance}}`,
        },
      ],
    },
    { kind: 'widget', id: 'fan' },
    {
      kind: 'derive',
      id: 'ewma-arima',
      title: 'Exponential smoothing is ARIMA(0,1,1)',
      steps: [
        {
          say: t`Take the model $X_t=X_{t-1}+\varepsilon_t-\theta\varepsilon_{t-1}$. The forecast for tomorrow is`,
          tex: t`\hat X_{t+1}=X_t-\theta\varepsilon_t`,
        },
        {
          say: t`Today’s shock is what today’s forecast missed.`,
          tex: t`\varepsilon_t=X_t-\hat X_t`,
        },
        {
          say: 'Put it in.',
          tex: t`\hat X_{t+1}=(1-\theta)X_t+\theta\hat X_t`,
          ask: {
            prompt: t`Simplify $X_t-\theta(X_t-\hat X_t)$.`,
            options: [
              { tex: t`(1-\theta)X_t+\theta\hat X_t` },
              { tex: t`\theta X_t+(1-\theta)\hat X_t`, no: 'Collect the terms once more.' },
              { tex: t`X_t-\theta\hat X_t`, no: t`The bracket gives $+\theta\hat X_t$.` },
            ],
          },
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`So the smoothing rule used by planners and risk desks everywhere is the best forecast for one exact model: a wandering level seen through noise.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a seasonal series',
      ask: [
        t`Monthly electricity use grows and peaks every summer. Which model would you try first, and how would you forecast next June?`,
      ],
      work: [
        t`Logs, then $(1-B)(1-B^{12})$, then SARIMA$(0,1,1)(0,1,1)_{12}$, the “airline model” of Box and Jenkins. Two parameters are often enough. With the MA parts ignored, next June is last June plus the growth from May to May: $X_{t+1}\approx X_{t-11}+(X_t-X_{t-12})$.`,
        t`If you also have temperature forecasts, use them as $z_t$. That is SARIMAX. Note that you now need forecasts of $z$ too.`,
      ],
    },
    {
      kind: 'care',
      title: 'Will it make money?',
      lines: [
        t`On daily share returns, ARMA models explain well under $1\%$ of the variance, and the pattern often changes before you have paid your costs. They earn their keep on things that nobody can trade directly: volumes, spreads, volatility, demand for power, and cash flows. Always compare with two simple rivals: “same as today” and “same as last year”.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`An AR(1) with mean $10$, $\phi=0.8$ and $\sigma=1$ is at $15$ today. Forecast $1$ and $5$ steps ahead, with errors.`,
      ],
      work: [
        t`$10+0.8(5)=14\pm1$ and $10+0.328(5)=11.6$, error $\sqrt{\tfrac{1-0.8^{10}}{0.36}}=1.57$.`,
      ],
    },
    {
      ask: [t`What is ARIMA($0,1,0$), and what is its forecast?`],
      work: [
        t`A random walk. The forecast is today’s value for every horizon, with an error that grows like $\sqrt h$.`,
      ],
    },
    {
      ask: [t`Write out $(1-B)(1-B^4)X_t$.`],
      work: [
        t`$X_t-X_{t-1}-X_{t-4}+X_{t-5}$: the change of this quarter less the same change a year ago.`,
      ],
    },
    {
      ask: [
        t`Smoothing with $\theta=0.9$. The forecast was $100$ and the value came in at $110$. New forecast?`,
      ],
      work: [t`$0.1\times110+0.9\times100=101$.`],
    },
    {
      ask: [
        t`Your model’s error on the next day is $1.00$, and that of “same as today” is $1.02$, on $250$ test days. Impressed?`,
      ],
      work: [
        t`Two percent better. The error of such a comparison is several percent for $250$ days, so it could be luck. Test the daily differences of the squared misses, as with two strategies in topic 5.4.`,
      ],
    },
  ],
};

export const ARMA: readonly Section[] = [arma, forecasting];

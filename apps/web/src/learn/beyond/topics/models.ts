/** 13.1 Jumps, 13.2 stochastic volatility and 13.3 Fourier pricing. */
import type { Section } from '../../course/types';

const t = String.raw;

const jumps: Section = {
  id: 'jumps',
  title: 'The price can skip a few steps',
  plain:
    'Brownian motion has to pass every price on the way down. Real shares open 15% lower after bad news. Add jumps that arrive like phone calls, and you get fat tails, steep smiles for short options, and a risk that no hedge in shares can remove.',
  sources: [
    { id: 'merton-jumps' },
    { id: 'shreve-2', at: 'ch. 11' },
    { id: 'oosterlee', at: 'ch. 5' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Jump diffusion',
      lines: [
        t`Jumps arrive in a Poisson process $N$ with rate $\lambda$, topic 6.3. A jump multiplies the price by $1+J$, with mean $m=\E J$:`,
        { tex: t`\frac{dS}{S}=(r-\lambda m)\,dt+\sigma\,dW+J\,dN` },
      ],
    },
    {
      kind: 'derive',
      id: 'merton',
      title: 'A price from Black–Scholes prices',
      steps: [
        {
          say: t`Why $-\lambda m$ in the drift? In a small time $dt$ a jump comes with chance $\lambda\,dt$ and adds $m$ on average.`,
          tex: t`\tilde\E\Big[\frac{dS}S\Big]=(r-\lambda m)\,dt+\lambda m\,dt=r\,dt`,
          why: t`Under the fair odds the share must grow at $r$. If crashes come now and then, it must drift up faster in between. $\lambda m\,dt$ is called the compensator.`,
        },
        {
          say: t`Solve it. The logarithm collects a bell curve and all jumps.`,
          tex: t`\ln\frac{S_T}{S_0}=\big(r-\lambda m-\tfrac12\sigma^2\big)T+\sigma W_T+\sum_{i=1}^{N_T}Y_i`,
        },
        {
          say: t`Merton takes $Y=\ln(1+J)$ normal, with mean $\mu_J$ and deviation $\delta$. Suppose you know that $n$ jumps came. What is the law of the sum?`,
          tex: t`\text{normal, variance }\sigma_n^2T=\sigma^2T+n\delta^2`,
          ask: {
            prompt: t`And what is the option worth, given $n$?`,
            options: [
              { tex: t`\text{A Black–Scholes price with }\sigma_n` },
              {
                tex: t`\text{The usual price with }\sigma`,
                no: t`The $n$ jumps add variance $n\delta^2$.`,
              },
              {
                tex: t`\text{There is no formula}`,
                no: 'A sum of bells is a bell, so the usual formula applies.',
              },
            ],
          },
        },
        {
          say: t`Average over $n$, which is Poisson.`,
          tex: t`C=\sum_{n=0}^\infty e^{-\lambda T}\frac{(\lambda T)^n}{n!}\;C_{BS}(r_n,\sigma_n)`,
          why: t`$r_n$ contains the drift from the jumps: $r-\lambda m+\tfrac nT\ln(1+m)$, and the price is discounted with $r$ as usual. Merton wrote it with $\lambda'=\lambda(1+m)$, which hides the extra factor.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: one crash every two years',
      ask: [
        t`$\lambda=0.5$, mean jump $-15\%$, $\delta=10\%$, $\sigma=20\%$, $r=5\%$. What does the one-year call at $100$ cost? How volatile is the share in total?`,
      ],
      work: [
        t`The call costs $11.89$, against $10.45$ without jumps. The variance per year is $\sigma^2+\lambda(\mu_J^2+\delta^2)$ with $\mu_J=\ln0.85-0.005=-0.168$: $0.04+0.5(0.038)=0.059$, so $24.3\%$.`,
      ],
    },
    {
      kind: 'result',
      title: 'Jumps rule the short end',
      lines: [
        t`Diffusion moves like $\sqrt T$, but a jump has full size at once. Skewness and excess kurtosis of the log return are`,
        {
          tex: t`\frac{\lambda\,\E Y^3}{v^{3/2}}\cdot\frac1{\sqrt T},\qquad\frac{\lambda\,\E Y^4}{v^2}\cdot\frac1T`,
        },
        t`with $v$ the variance per year. They explode for short times, and fade for long ones. So does the smile.`,
      ],
    },
    { kind: 'widget', id: 'jumps' },
    {
      kind: 'example',
      title: 'Example: two smiles',
      ask: [t`The same market with rates at zero. Compare the smiles for one month and one year.`],
      work: [
        t`At strikes $80$, $90$, $100$, $110$: one month gives $37.9\%$, $27.7\%$, $22.1\%$, $21.0\%$. One year gives $24.8\%$, $24.1\%$, $23.6\%$, $23.1\%$. The crash is all that can take the share to $80$ in a month, so that put is nearly pure crash insurance.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, can you hedge a jump?',
      ask: [
        t`Your trader says: I just take the delta that fits the jump. If the share falls $15\%$, I am flat. What is wrong?`,
      ],
      work: [
        t`With shares alone you have one number to choose. If you choose it for the crash, you lose on every normal day, since that is not delta. And jumps come in many sizes, each needing its own number. The market is incomplete, topic 11.5. Other options in the book are the only real cure. Merton himself assumed that jumps are news about one firm, which a large portfolio spreads away. For an index that is not true.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Lévy process',
      lines: [
        t`Any process with independent steps whose law depends only on their length. Its logarithm of $\E e^{iuX_t}$ is always $t$ times`,
        {
          tex: t`iub-\tfrac12\sigma^2u^2+\int\big(e^{iux}-1-iux\mathbf 1_{|x|<1}\big)\,\nu(dx)`,
        },
        t`A line, a Brownian motion, and jumps: $\nu(dx)$ is how many jumps of size $x$ come per year. There may be infinitely many tiny ones. The variance gamma process is made only of jumps and has no Brownian part at all.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Jumps of $-10\%$ come $1.2$ times a year. Which drift has the share between jumps, with $r=6\%$?`,
      ],
      work: [t`$r-\lambda m=6\%+12\%=18\%$.`],
    },
    {
      ask: [
        t`A share has no Brownian part and one possible event: it drops to zero, at rate $\lambda$. Price the call.`,
      ],
      hint: t`Here $m=-1$.`,
      work: [
        t`Until then $S$ grows at $r+\lambda$. $C=e^{-(r+\lambda)T}\big(Se^{(r+\lambda)T}-K\big)^+$: the formula with $r+\lambda$ instead of $r$. The same holds with a Brownian part. Default risk acts like an interest rate.`,
      ],
    },
    {
      ask: [t`Find the skewness of the yearly log return in the first example.`],
      work: [
        t`$\E Y^3=\mu_J^3+3\mu_J\delta^2=-0.0097$. Times $\lambda$: $-0.0049$. Over $0.059^{1.5}=0.0143$: $-0.34$. For one month: $-0.34\sqrt{12}=-1.2$.`,
      ],
    },
    {
      ask: [t`Is $N_t-\lambda t$ a martingale? And $(N_t-\lambda t)^2$?`],
      work: [
        t`The first, yes: steps are independent with mean zero. The second grows on average by $\lambda$ per year. $(N_t-\lambda t)^2-\lambda t$ is a martingale.`,
      ],
    },
    {
      ask: [
        t`Tonight a court decides: the share goes from $100$ to $120$ or to $80$. Options expire tomorrow. What does the smile look like?`,
      ],
      work: [
        t`Each call between is worth $\tfrac12(120-K)$: a straight line in $K$. Butterflies between are worth nothing, and the implied volatility is highest in the middle. A frown.`,
      ],
    },
  ],
};

const heston: Section = {
  id: 'stochastic-volatility',
  title: 'Give volatility its own dice',
  plain:
    'Volatility moves, and it moves in its own way: it jumps up in fear and slowly calms down. Heston gave it a spring and its own source of noise, linked to the share. The model can still be solved, and that is why desks know it.',
  sources: [
    { id: 'oosterlee', at: 'ch. 8' },
    { id: 'hull', at: '27.2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Heston model',
      lines: [
        {
          tex: t`\begin{aligned}dS&=rS\,dt+\sqrt v\,S\,dW_1\\dv&=\kappa(\theta-v)\,dt+\xi\sqrt v\,dW_2\end{aligned}`,
        },
        t`with $dW_1dW_2=\rho\,dt$. The variance $v$ is pulled to $\theta$ with speed $\kappa$. $\xi$ is the volatility of volatility. $v$ is the CIR process of topic 8.5: it never goes below zero, and never touches it if $2\kappa\theta\ge\xi^2$.`,
      ],
    },
    {
      kind: 'result',
      title: 'What each number does to the smile',
      lines: [
        t`$\rho$ tilts it. If the share falls when volatility rises, $\rho<0$, low strikes become dear.`,
        t`$\xi$ bends it: both wings go up.`,
        t`$v_0$ sets the short end, $\theta$ the long end, and $\kappa$ says how fast one turns into the other.`,
      ],
    },
    { kind: 'widget', id: 'heston' },
    {
      kind: 'derive',
      id: 'equation',
      title: 'The equation, with one new worry',
      steps: [
        {
          say: t`You sold an option $V(S,v,t)$. There are two sources of noise, so shares are not enough. Add $\phi$ of a second option $U$.`,
          tex: t`\Pi=V-\Delta S-\phi\,U`,
        },
        {
          say: 'Kill both noises.',
          tex: t`\phi=\frac{V_v}{U_v},\qquad\Delta=V_S-\phi\,U_S`,
          ask: {
            prompt: 'Now the portfolio is safe, so it earns r. What do you learn from that?',
            options: [
              {
                tex: t`\text{One relation between the prices }V\text{ and }U`,
              },
              {
                tex: t`\text{The price }V`,
                no: t`$U$ is unknown too. You can only price one option relative to another.`,
              },
              {
                tex: t`\text{That the volatility is constant}`,
                no: 'Nothing forces that.',
              },
            ],
          },
        },
        {
          say: t`Sort the relation: everything with $V$ on one side, everything with $U$ on the other. Both sides must be the same function $\Lambda(S,v,t)$, whichever options you take.`,
          tex: t`\frac{\mathcal LV}{V_v}=\frac{\mathcal LU}{U_v}=\Lambda`,
          why: t`$\Lambda$ is the market price of volatility risk. Theory cannot give it. It must be read from traded options, as the market is incomplete with shares alone.`,
        },
        {
          say: t`With $\Lambda$ proportional to $v$ it only changes $\kappa$ and $\theta$. Use the changed ones from the start.`,
          tex: t`\begin{aligned}V_t&+\tfrac12vS^2V_{SS}+\rho\xi vS\,V_{Sv}+\tfrac12\xi^2vV_{vv}\\&+rSV_S+\kappa(\theta-v)V_v=rV\end{aligned}`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'riccati',
      title: 'Why it can be solved',
      steps: [
        {
          say: t`Look for $\phi(u)=\tilde\E\,e^{iu\ln S_T}$. It solves the same equation without discounting. All coefficients are straight lines in $v$, so guess an exponential of a line.`,
          tex: t`\phi=\exp\big(iu\ln S+A(\tau)+B(\tau)\,v\big)`,
        },
        {
          say: t`Put it in and collect the terms with $v$ and those without.`,
          tex: t`\begin{aligned}B'&=\tfrac12\xi^2B^2-(\kappa-i\rho\xi u)B-\tfrac12(u^2+iu)\\A'&=iur+\kappa\theta B\end{aligned}`,
          why: t`An ordinary equation with a square in it, called a Riccati equation. It has a closed solution in exponentials. Models where this trick works are called affine. You will meet it again with interest rates in topic 13.7.`,
        },
        {
          say: t`So we know $\phi$, though not the density. Topic 13.3 turns it into prices.`,
          tex: t`\phi(u)\;\longrightarrow\;C(K,T)\text{ for all }K`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: read the parameters',
      ask: [
        t`$v_0=\theta=0.04$, $\kappa=2$, $\xi=0.5$, $\rho=-0.7$. What does the market look like?`,
      ],
      work: [
        t`Volatility is $20\%$ now and in the long run. A shock to the variance is half gone after $\tfrac{\ln2}2=0.35$ years. $2\kappa\theta=0.16<\xi^2=0.25$, so the variance does touch zero at times. The three-month smile at $80$, $90$, $100$, $110$ is $26.3\%$, $22.7\%$, $18.9\%$, $15.6\%$: a strong skew.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a mean over the life',
      ask: [
        t`Same numbers, but the variance has jumped to $v_0=0.16$. Which strike has a one-year variance swap?`,
      ],
      work: [
        t`$\theta+(v_0-\theta)\tfrac{1-e^{-\kappa T}}{\kappa T}=0.04+0.12\cdot0.432=0.092$: $30.3\%$, although volatility is $40\%$ today. Note that $\xi$ and $\rho$ do not matter here.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, fitting five numbers',
      ask: [
        t`You fit Heston to today’s surface. $\kappa=9$ and $\xi=2.1$ come out. Yesterday it was $\kappa=1.5$ and $\xi=0.8$, with nearly the same prices. What do you do?`,
      ],
      work: [
        t`Fast pull with wild noise gives almost the same smile as slow pull with mild noise: what the prices pin down is roughly $\tfrac{\xi^2}\kappa$. So fix $\kappa$ at a sensible value, and fit the other four. Weigh each quote by one over its vega, so that you fit volatilities and not large prices. And check that short options fit. They usually do not, since Heston’s skew stays flat for $T\to0$. Jumps or roughness, topic 12.7, repair that.`,
      ],
    },
    {
      kind: 'care',
      title: 'Careful when you simulate it',
      lines: [
        t`With small time steps the computer’s $v$ can fall below zero, and $\sqrt v$ breaks. Setting it to zero there works but adds a bias. Better schemes draw $v$ from its exact law, topic 8.5.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`What is Heston for $\xi=0$ and $v_0=\theta$?`],
      work: [t`Black–Scholes with $\sigma=\sqrt\theta$. The variance never moves.`],
    },
    {
      ask: [
        t`Which sign of $\rho$ would you expect for a share, a currency pair, and gas in a cold country?`,
      ],
      work: [
        t`Share: negative. Currency: near zero, either side can fall. Gas: positive, since shortages send price and volatility up together.`,
      ],
    },
    {
      ask: [
        t`With $\rho=0$, given the path of $v$ the share is lognormal. Write the call price as a mean.`,
      ],
      work: [
        t`$C=\tilde\E\big[C_{BS}(\sqrt{\bar v})\big]$ with $\bar v=\tfrac1T\int_0^Tv\,dt$. At the money $C_{BS}$ is nearly straight in volatility, and at the wings it is bent upwards. So the wings gain: a symmetric smile.`,
      ],
    },
    {
      ask: [t`Find $\E v_T$ from the equation for $v$.`],
      work: [t`$m'=\kappa(\theta-m)$, so $m=\theta+(v_0-\theta)e^{-\kappa T}$.`],
    },
    {
      ask: [
        t`Your Heston delta is $0.55$, and the Black–Scholes delta at the same implied volatility is $0.60$. Why?`,
      ],
      work: [
        t`With $\rho<0$ a rise of the share comes with less volatility, which makes the call cheaper. Delta plus the expected move of $v$ given that of $S$ is smaller. It is the minimum-variance delta again, topic 12.3.`,
      ],
    },
  ],
};

const fourier: Section = {
  id: 'fourier-pricing',
  title: 'Price with waves',
  plain:
    'For many models nobody knows the density of the final price, but its Fourier transform has a short formula. That is enough. Write the density as a sum of cosines, price each cosine once and for all, and thirty terms give you more digits than any market can use.',
  sources: [
    { id: 'carr-madan', at: 'sections 3 to 4' },
    { id: 'oosterlee', at: '6.1 to 6.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Characteristic function',
      lines: [
        t`For $X=\ln\tfrac{S_T}{S_0}$ under the fair odds, $\phi(u)=\tilde\E\,e^{iuX}$, topic 3.5. It always exists and it determines the law. Three that you know:`,
        {
          tex: t`\begin{aligned}\text{Black–Scholes:}\;&\ln\phi=iu(r-\tfrac12\sigma^2)T-\tfrac12\sigma^2u^2T\\\text{Merton:}\;&\text{add }\lambda T\big(e^{iu\mu_J-\frac12\delta^2u^2}-1-ium\big)\\\text{Heston:}\;&\ln\phi=A+Bv_0\end{aligned}`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'cos',
      title: 'The COS method',
      steps: [
        {
          say: t`Cut the line to $[a,b]$, wide enough to hold nearly all the mass. Write the density as a sum of cosines, as a sound is a sum of tones.`,
          tex: t`f(x)=\sum_{n=0}^{\infty}{}^{'}F_n\cos(w_n(x-a)),\quad w_n=\frac{n\pi}{b-a}`,
          why: 'The dash means that the first term counts half.',
        },
        {
          say: t`The numbers $F_n$ are integrals of $f$ against a cosine. A cosine is the real part of a wave.`,
          tex: t`F_n=\frac2{b-a}\int_a^bf(x)\cos(w_n(x-a))\,dx`,
          ask: {
            prompt: t`So we never need $f$ itself. What gives $F_n$ at once?`,
            options: [
              { tex: t`\tfrac2{b-a}\operatorname{Re}\big[\phi(w_n)e^{-iw_na}\big]` },
              {
                tex: t`\tfrac2{b-a}\operatorname{Re}\,f(w_n)`,
                no: t`$f$ is just what we do not know.`,
              },
              {
                tex: t`\tfrac2{b-a}\,|\phi(w_n)|`,
                no: 'The size alone forgets where the wave starts.',
              },
            ],
          },
        },
        {
          say: t`Put the sum into the price. The payoff $g$ meets each cosine once.`,
          tex: t`V=e^{-rT}\sum_{n}{}^{'}\operatorname{Re}\big[\phi(w_n)e^{-iw_na}\big]\,G_n`,
        },
        {
          say: t`$G_n$ belongs to the contract, not to the model. For a put it has a closed form.`,
          tex: t`G_n=\frac2{b-a}\int_a^bg(x)\cos(w_n(x-a))\,dx`,
          why: t`For a put $g=(K-S_0e^x)^+$, and you integrate a cosine and $e^x$ times a cosine. Take puts and get calls by parity: $e^x$ grows on the right and would magnify errors there.`,
        },
      ],
    },
    { kind: 'widget', id: 'cosine' },
    {
      kind: 'table',
      head: ['Terms', '8', '16', '24', '32', 'exact'],
      rows: [['One-year call at 100', '11.299', '10.4675', '10.45070', '10.450584', '10.450584']],
    },
    {
      kind: 'text',
      lines: [
        t`Why so fast? A smooth density needs only low waves: for the bell curve $\phi$ falls like $e^{-\sigma^2u^2T/2}$. A Monte Carlo price with the same six digits would need about $10^{14}$ paths. Slow decay of $\phi$ means kinks in the density, as for very short options in the variance gamma model. Then you need more terms.`,
      ],
    },
    {
      kind: 'derive',
      id: 'carr-madan',
      title: 'The other classic: Carr and Madan',
      steps: [
        {
          say: t`Look at the call as a function of $k=\ln K$. It does not go to zero for $k\to-\infty$, so it has no transform. Damp it.`,
          tex: t`c(k)=e^{\alpha k}\,C(k),\qquad\alpha>0`,
        },
        {
          say: t`Now transform, and swap the two integrals.`,
          tex: t`\psi(v)=\frac{e^{-rT}\,\phi\big(v-(\alpha+1)i\big)}{\alpha^2+\alpha-v^2+i(2\alpha+1)v}`,
          why: t`$\psi(v)=e^{-rT}\int f(s)\int_{-\infty}^se^{(\alpha+iv)k}(e^s-e^k)\,dk\,ds$. The inner integral is elementary, and what is left is $\phi$ at a shifted point. Here $\phi$ belongs to $\ln S_T$.`,
        },
        {
          say: t`Go back.`,
          tex: t`C(k)=\frac{e^{-\alpha k}}\pi\int_0^\infty\operatorname{Re}\big[e^{-ivk}\psi(v)\big]dv`,
        },
        {
          say: t`On an even grid this sum has the shape of a fast Fourier transform.`,
          tex: t`N\text{ strikes in }N\log N\text{ steps}`,
          ask: {
            prompt:
              'For 4096 strikes, about how much work does that save against one strike after the other?',
            options: [
              { tex: t`\text{A factor of about }300` },
              { tex: t`\text{A factor of }2`, no: t`$\tfrac{N^2}{N\log_2N}=\tfrac{4096}{12}$.` },
              { tex: t`\text{None}`, no: t`$\tfrac{N^2}{N\log_2N}=\tfrac{4096}{12}$.` },
            ],
          },
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: the first term by hand',
      ask: [t`What does the COS sum give if you keep only $n=0$?`],
      work: [
        t`$\phi(0)=1$, so $\tfrac12G_0e^{-rT}=\tfrac{e^{-rT}}{b-a}\int g\,dx$: the mean payoff if $X$ were spread evenly over $[a,b]$. Each further wave bends this flat density towards the true one.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: one method, three models',
      ask: [
        t`Price the call with $S=K=100$, one year, $r=5\%$ in Black–Scholes ($\sigma=20\%$) and in Merton with the crashes of topic 13.1. What do you change in the code?`,
      ],
      work: [
        t`One line, the function $\phi$. The results are $10.4506$ and $11.8868$. The second agrees with Merton’s series in all digits. A good test for your own Heston code: $\kappa=1.5768$, $\theta=0.0398$, $\xi=0.5751$, $\rho=-0.5711$, $v_0=0.0175$, $r=0$, one year at the money must give $5.785$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a price that explodes',
      ask: [
        t`Your COS code works for one year. For a one-week option far out of the money it returns $-0.03$. Where do you look?`,
      ],
      work: [
        t`First at $[a,b]$. A common choice is $\pm10$ to $12$ standard deviations. Too narrow, and mass is lost. Too wide, and a fixed number of terms becomes too few. Then at the number of terms, since a week is a sharp density. A price of $-0.03$ on an option worth $0.001$ also shows that the absolute error matters: use parity so that you always compute the small side.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Check that $\phi(-i)=e^{rT}$ for Black–Scholes. What does it mean?`],
      work: [
        t`$\phi(-i)=\tilde\E e^X=\tfrac{\tilde\E S_T}{S_0}$. With $u=-i$: $(r-\tfrac12\sigma^2)T+\tfrac12\sigma^2T=rT$. It is the first test for any new $\phi$.`,
      ],
    },
    {
      ask: [t`How do you get mean and variance of $X$ from $\phi$?`],
      work: [
        t`$\ln\phi$ expands as $iu\,c_1-\tfrac12u^2c_2+\dots$, with mean $c_1$ and variance $c_2$. The interval $[a,b]$ is usually set as $c_1\pm L\sqrt{c_2+\sqrt{c_4}}$.`,
      ],
    },
    {
      ask: [t`In which way do the $G_n$ change if you price a digital put instead of a put?`],
      work: [
        t`$g=1$ below $x^*=\ln\tfrac K{S_0}$: $G_n=\tfrac2{b-a}\tfrac{\sin(w_n(x^*-a))}{w_n}$. The $\phi$ part stays.`,
      ],
    },
    {
      ask: [t`Why must $\alpha$ in Carr–Madan not be too large?`],
      work: [
        t`$\phi(-(\alpha+1)i)=\tilde\E\big[S_T^{\alpha+1}\big]$ must be finite. In models with fat tails high moments do not exist. $\alpha$ near $1$ is usual.`,
      ],
    },
    {
      ask: [t`Two independent parts, $X=Y+Z$. What is $\phi_X$? Use it to read Merton’s formula.`],
      work: [
        t`$\phi_Y\phi_Z$. Brownian part times jump part. The jump part is $\sum_n\text{Poisson}(n)\,\phi_J^n=e^{\lambda T(\phi_J-1)}$.`,
      ],
    },
  ],
};

export const JUMPS = [jumps];
export const STOCHASTIC = [heston];
export const FOURIER = [fourier];

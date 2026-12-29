/** 3.4 Random vectors: covariance matrices, what linear algebra says about risk, and correlated draws. */
import type { Section } from '../../course/types';

const t = String.raw;

const matrix: Section = {
  id: 'covariance-matrix',
  title: 'The covariance matrix',
  plain:
    'With many assets, put all the variances and covariances in one square table. The risk of any portfolio is then one short multiplication. The table cannot be just anything: it must never give a portfolio a negative risk.',
  sources: [
    { id: 'pishro-nik', at: '6.1.5' },
    { id: 'deep-learning', at: 'ch. 2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Random vector, mean and covariance matrix',
      lines: [
        t`Stack $n$ random variables in a column $\mathbf X$. Its mean $\boldsymbol\mu$ is the column of means, and its covariance matrix is`,
        {
          tex: t`\Sigma=\E\big[(\mathbf X-\boldsymbol\mu)(\mathbf X-\boldsymbol\mu)^\top\big],\qquad\Sigma_{ij}=\operatorname{Cov}(X_i,X_j)`,
        },
        t`The variances lie on the diagonal. $\Sigma$ is symmetric.`,
      ],
    },
    {
      kind: 'derive',
      id: 'portfolio-variance',
      title: 'Portfolio risk in one line',
      steps: [
        {
          say: t`A portfolio with weights $\mathbf w$ returns $\mathbf w^\top\mathbf X=\sum_iw_iX_i$. Its mean follows from linearity.`,
          tex: t`\E[\mathbf w^\top\mathbf X]=\mathbf w^\top\boldsymbol\mu`,
        },
        {
          say: 'Its variance is the mean of a square. Write one factor turned on its side.',
          tex: t`\operatorname{Var}=\E\big[\mathbf w^\top(\mathbf X-\boldsymbol\mu)(\mathbf X-\boldsymbol\mu)^\top\mathbf w\big]`,
        },
        {
          say: t`$\mathbf w$ is fixed, so it comes out on both sides.`,
          tex: t`\operatorname{Var}(\mathbf w^\top\mathbf X)=\mathbf w^\top\Sigma\,\mathbf w`,
          ask: {
            prompt: 'What is the variance of the portfolio?',
            options: [
              { tex: t`\mathbf w^\top\Sigma\,\mathbf w` },
              {
                tex: t`\Sigma\,\mathbf w`,
                no: t`That is a column. Entry $i$ is the covariance of asset $i$ with the portfolio, which is useful, but not the variance.`,
              },
              {
                tex: t`\mathbf w^\top\boldsymbol\sigma^2`,
                no: 'That counts the variances and forgets every covariance, and weights must be squared.',
              },
            ],
          },
        },
        {
          say: t`In the same way, for any matrix $A$:`,
          tex: t`\operatorname{Cov}(A\mathbf X)=A\,\Sigma\,A^\top`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: three assets by hand',
      ask: [
        t`Volatilities $10\%,20\%,30\%$ and correlations $\rho_{12}=0.5$, $\rho_{13}=0$, $\rho_{23}=0.2$. Weights $0.5,0.3,0.2$. Find the volatility.`,
      ],
      work: [
        t`In units of $10^{-4}$ the matrix is`,
        {
          tex: t`\Sigma=\begin{pmatrix}100&100&0\\100&400&120\\0&120&900\end{pmatrix},\quad\Sigma\mathbf w=\begin{pmatrix}80\\194\\216\end{pmatrix}`,
        },
        t`$\mathbf w^\top\Sigma\mathbf w=0.5(80)+0.3(194)+0.2(216)=141.4$, so $\sigma=11.9\%$.`,
        t`The parts $40$, $58.2$ and $43.2$ say where the risk comes from. Asset 2 holds $30\%$ of the money and $41\%$ of the risk.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Positive semidefinite',
      lines: [
        t`A symmetric matrix with $\mathbf w^\top\Sigma\mathbf w\ge0$ for every $\mathbf w$. Every covariance matrix has this property, since a variance is never negative. And every matrix with this property is the covariance matrix of something.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: an impossible table',
      ask: [
        t`A colleague sends correlations $\rho_{12}=0.9$, $\rho_{13}=0.9$, $\rho_{23}=0.1$. Is that possible?`,
      ],
      work: [
        t`Take $\mathbf w=(-1.3,1,1)$: $1.69+1+1+2(-1.17-1.17+0.1)=-0.79$. A negative variance, so no. If two things are both very like a third, they must be fairly like each other. Such tables turn up when each entry was measured on different days, or typed by hand for a stress test.`,
      ],
    },
    { kind: 'widget', id: 'possible' },
  ],
  problems: [
    {
      ask: [
        t`$\Sigma=\begin{pmatrix}4&1\\1&9\end{pmatrix}$. Find the variance of $X_1+X_2$, of $X_1-X_2$ and the correlation.`,
      ],
      work: [t`$4+9+2=15$, $4+9-2=11$, $\rho=\tfrac1{2\cdot3}=0.167$.`],
    },
    {
      ask: [
        t`For which $\rho$ is $\begin{pmatrix}1&\rho\\\rho&1\end{pmatrix}$ positive semidefinite?`,
      ],
      work: [
        t`$w_1^2+w_2^2+2\rho w_1w_2\ge0$ for all $\mathbf w$ exactly when $|\rho|\le1$. Its eigenvalues are $1\pm\rho$.`,
      ],
    },
    {
      ask: [
        t`Given $\rho_{12}=0.8$ and $\rho_{13}=0.6$, between which values must $\rho_{23}$ lie?`,
      ],
      hint: t`Write $X_2=0.8X_1+0.6\varepsilon$ and $X_3=0.6X_1+0.8\eta$.`,
      work: [
        t`$\rho_{23}=0.48+0.48\operatorname{Corr}(\varepsilon,\eta)$, so between $0$ and $0.96$.`,
      ],
    },
    {
      ask: [
        t`Show that the covariance of asset $i$ with the portfolio is entry $i$ of $\Sigma\mathbf w$, and that $\sum_iw_i(\Sigma\mathbf w)_i$ is the variance.`,
      ],
      work: [
        t`$\operatorname{Cov}(X_i,\sum_jw_jX_j)=\sum_j\Sigma_{ij}w_j$. The sum is $\mathbf w^\top\Sigma\mathbf w$ written out. This is how a risk report splits a total into pieces that add up.`,
      ],
    },
    {
      ask: [
        t`You follow $500$ shares and have $250$ days of returns. What must be wrong with the measured covariance matrix?`,
      ],
      work: [
        t`It is built from $250$ days, so its rank is at most $249$. There are portfolios of real shares whose measured risk is exactly zero. An optimiser will find them and put everything there. Topic 14.3 repairs this with factors.`,
      ],
    },
  ],
};

const bells: Section = {
  id: 'many-bells',
  title: 'Many bells, and how to draw them',
  plain:
    'Any set of jointly normal numbers can be made from independent ones by mixing them with the right matrix. Turn the picture the right way and the mixing disappears: every market is a few independent forces in disguise.',
  sources: [
    { id: 'pishro-nik', at: '6.1.5' },
    { id: 'hull', at: '21.6' },
    { id: 'ruppert', at: 'ch. 7' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Multivariate normal',
      lines: [
        t`$\mathbf X\sim N(\boldsymbol\mu,\Sigma)$ if every $\mathbf w^\top\mathbf X$ is normal. If $\Sigma$ can be inverted the density is`,
        {
          tex: t`f(\mathbf x)=\frac{1}{\sqrt{(2\pi)^n|\Sigma|}}\,e^{-\frac12(\mathbf x-\boldsymbol\mu)^\top\Sigma^{-1}(\mathbf x-\boldsymbol\mu)}`,
        },
        t`$A\mathbf X+\mathbf b$ is again normal, with mean $A\boldsymbol\mu+\mathbf b$ and covariance $A\Sigma A^\top$.`,
      ],
    },
    { kind: 'head', title: 'Correlated draws' },
    {
      kind: 'derive',
      id: 'cholesky',
      title: 'Cholesky for two and three assets',
      steps: [
        {
          say: t`Take $\mathbf Z$ with independent $N(0,1)$ entries, so its covariance matrix is $I$. Let $\mathbf X=L\mathbf Z$.`,
          tex: t`\operatorname{Cov}(\mathbf X)=L\,I\,L^\top=LL^\top`,
          ask: {
            prompt: t`Which $L$ do you need?`,
            options: [
              { tex: t`LL^\top=\Sigma` },
              { tex: t`L=\Sigma`, no: t`Then the covariance would be $\Sigma\Sigma^\top$.` },
              {
                tex: t`L=\Sigma^{-1}`,
                no: t`That goes the other way, from correlated to something else.`,
              },
            ],
          },
        },
        {
          say: t`Choose $L$ lower triangular and solve row by row. For two assets with unit variance:`,
          tex: t`L=\begin{pmatrix}1&0\\\rho&\sqrt{1-\rho^2}\end{pmatrix}`,
        },
        {
          say: t`The third row, for three assets. Match the covariances with the first two, then the variance.`,
          tex: t`l_{31}=\rho_{13},\quad l_{32}=\frac{\rho_{23}-\rho_{12}\rho_{13}}{\sqrt{1-\rho_{12}^2}},\quad l_{33}=\sqrt{1-l_{31}^2-l_{32}^2}`,
          why: t`$X_3=l_{31}Z_1+l_{32}Z_2+l_{33}Z_3$. Then $\E[X_1X_3]=l_{31}$ and $\E[X_2X_3]=\rho_{12}l_{31}+\sqrt{1-\rho_{12}^2}\,l_{32}$. If the last square root is of a negative number, the correlations were impossible.`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`This is how a risk system simulates a thousand assets: draw independent normals, multiply by $L$ once. The factoring takes about $\tfrac{n^3}3$ steps and has to be done only when $\Sigma$ changes.`,
      ],
    },
    { kind: 'head', title: 'Turn the axes' },
    {
      kind: 'result',
      title: 'Principal components',
      lines: [
        t`Every covariance matrix can be written $\Sigma=Q\Lambda Q^\top$, with orthogonal unit columns $\mathbf q_i$ in $Q$ and eigenvalues $\lambda_1\ge\lambda_2\ge\dots\ge0$ on the diagonal of $\Lambda$.`,
        t`The portfolios $\mathbf q_i^\top\mathbf X$ are uncorrelated and have variances $\lambda_i$. Together $\sum\lambda_i=\sum\sigma_i^2$. $\mathbf q_1$ is the unit vector with the largest variance of all.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: two shares, two forces',
      ask: [
        t`Two shares have variance $1$ and correlation $\rho>0$. Find the principal components.`,
      ],
      work: [
        t`$\begin{pmatrix}1&\rho\\\rho&1\end{pmatrix}\begin{pmatrix}1\\1\end{pmatrix}=(1+\rho)\begin{pmatrix}1\\1\end{pmatrix}$, and $\begin{pmatrix}1\\-1\end{pmatrix}$ has eigenvalue $1-\rho$.`,
        t`So the forces are “both together” with share $\tfrac{1+\rho}2$ of the variance, and “one against the other” with the rest. For $\rho=0.8$ the first explains $90\%$. In real share markets the first component is the market, and in bonds the first three are called level, slope and curvature.`,
      ],
    },
    { kind: 'widget', id: 'axes' },
    {
      kind: 'result',
      title: 'Conditioning in blocks',
      lines: [
        t`Split $\mathbf X$ in two parts. Given $\mathbf X_2=\mathbf x_2$, $\mathbf X_1$ is normal with`,
        {
          tex: t`\text{mean }\boldsymbol\mu_1+\Sigma_{12}\Sigma_{22}^{-1}(\mathbf x_2-\boldsymbol\mu_2)`,
        },
        { tex: t`\text{covariance }\Sigma_{11}-\Sigma_{12}\Sigma_{22}^{-1}\Sigma_{21}` },
        t`$\Sigma_{12}\Sigma_{22}^{-1}$ holds the regression coefficients of topic 5.5, and also the hedge ratios for several hedging instruments at once.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find the Cholesky factor of $\begin{pmatrix}4&2\\2&5\end{pmatrix}$.`],
      work: [t`$l_{11}=2$, $l_{21}=\tfrac22=1$, $l_{22}=\sqrt{5-1}=2$. Check: $1^2+2^2=5$.`],
    },
    {
      ask: [
        t`Your draws are $z_1=0.5$ and $z_2=-1$. Make two daily returns with volatilities $1\%$ and $2\%$ and $\rho=0.6$.`,
      ],
      work: [t`$x_1=0.5$, $x_2=0.6(0.5)+0.8(-1)=-0.5$. Returns $+0.5\%$ and $-1.0\%$.`],
    },
    {
      ask: [
        t`$n$ shares have unit variance and equal correlation $\rho$. What are the eigenvalues, and what share of the variance does the first component hold?`,
      ],
      work: [
        t`$1+(n-1)\rho$ once, for equal weights, and $1-\rho$ for the other $n-1$. The share is $\tfrac{1+(n-1)\rho}n$, near $\rho$ for large $n$. With $\rho=0.3$ and $n=50$: $31\%$.`,
      ],
    },
    {
      ask: [
        t`Show that $\mathbf q_i^\top\mathbf X$ and $\mathbf q_j^\top\mathbf X$ are uncorrelated for $i\ne j$.`,
      ],
      work: [
        t`$\operatorname{Cov}=\mathbf q_i^\top\Sigma\mathbf q_j=\lambda_j\mathbf q_i^\top\mathbf q_j=0$.`,
      ],
    },
    {
      ask: [
        t`Is the vector $(X,X)$ with $X\sim N(0,1)$ multivariate normal? Does it have a density?`,
      ],
      work: [
        t`Yes: every $aX+bX$ is normal. $\Sigma=\begin{pmatrix}1&1\\1&1\end{pmatrix}$ has determinant $0$, so there is no density in the plane. All the chance lies on a line. A portfolio exists with zero risk, long one and short the other.`,
      ],
    },
  ],
};

export const VECTORS: readonly Section[] = [matrix, bells];

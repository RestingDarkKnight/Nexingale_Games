/** 16.1 Price and value, 16.2 Are markets efficient? */
import type { Section } from '../../course/types';

const t = String.raw;

const value: Section = {
  id: 'value',
  title: 'What a thing costs, and what it is worth',
  plain:
    'In 1776 Adam Smith walked through a pin factory and asked why ten men there made more pins than ten men at home. From there he came to trade, from trade to money, and from money to the question of this part: why does a thing cost what it costs? His answer has two prices in it. One is what you pay today. The other is where today’s price keeps being pulled.',
  sources: [{ id: 'smith', at: 'Book I, ch. 1 to 3 and 7' }],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Smith’s ten men split the work: one draws the wire, one cuts it, one makes the point. Together they made $48{,}000$ pins a day, so $4{,}800$ each. A man alone, he wrote, would hardly make twenty. But who needs $4{,}800$ pins? Splitting work only makes sense if you can swap what you make. So the market comes first, and its size limits how finely work can be split.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: even the better one should trade',
      ask: [
        t`In a day Asha makes $8$ pots or $4$ shirts. Bilal makes $3$ pots or $3$ shirts. Asha is better at both. Should they trade, and at what price?`,
      ],
      work: [
        t`Count in pots. A shirt costs Asha $2$ pots of lost work, and Bilal only $1$. So at any price between $1$ and $2$ pots a shirt, she gains by buying and he gains by selling.`,
        t`If each splits the day in half they make $5.5$ pots and $3.5$ shirts. If Bilal sews all day and Asha sews for an eighth of hers, they make $7$ pots and the same $3.5$ shirts. That is $1.5$ pots from nothing but trade. The idea in this form is David Ricardo’s, from 1817.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Natural price and market price',
      lines: [
        t`The natural price just pays the usual wages, rent and profit of everyone needed to bring the thing to market. The market price is what it sells for today. That depends on how much is there, against how much is wanted by people ready to pay the natural price.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`If the market price is higher, makers earn more than usual. Others see it and join in, more arrives, and the price falls. If it is lower, some give up. Smith called the natural price the centre to which prices are always drawn. Let us see if they arrive.`,
      ],
    },
    {
      kind: 'derive',
      id: 'settle',
      title: 'Does the price reach its centre?',
      steps: [
        {
          say: t`Buyers pay less when more is on offer: with quantity $q$ the price is $p=a-bq$. The natural price is $n$. After a good year farmers plant more, by $k$ for each rupee of extra profit.`,
          tex: t`q_{t+1}=q_t+k\,(p_t-n)`,
        },
        {
          say: t`What is next year’s price?`,
          tex: t`p_{t+1}=a-bq_{t+1}=p_t-bk\,(p_t-n)`,
          ask: {
            prompt: 'Put the new quantity into the price.',
            options: [
              { tex: t`p_t-bk(p_t-n)` },
              { tex: t`p_t+bk(p_t-n)`, no: 'More on offer makes the price fall.' },
              { tex: t`n`, no: 'Only if bk happens to be 1.' },
            ],
          },
        },
        {
          say: t`Take $n$ from both sides. The gap is multiplied by the same number every year.`,
          tex: t`p_{t+1}-n=(1-bk)\,(p_t-n)`,
          why: t`So everything hangs on $bk$: how strongly makers react, times how strongly the price reacts to them. For $bk<1$ the gap shrinks quietly. Between $1$ and $2$ it changes sign each year and still shrinks. Above $2$ it grows.`,
        },
      ],
    },
    { kind: 'widget', id: 'settle' },
    {
      kind: 'example',
      title: 'Example: the onion year',
      ask: [
        t`Onions cost ₹20 a kg too much this year. Farmers react with a season’s delay, and $bk=1.5$. What follows?`,
      ],
      work: [
        t`The gap is multiplied by $-0.5$ each season: $20,\,-10,\,5,\,-2.5$. A dear year, a cheap one, a dear one. No bad weather is needed. The delay does it. If everyone reacts to today’s price at once, the correction is too big. We will meet this shape again: many traders with one signal.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`And the natural price of a share? Nobody can make more Tata Steel shares because the price is high. But there is something behind the paper: what the owners will be paid.`,
      ],
    },
    {
      kind: 'derive',
      id: 'share',
      title: 'What is a share worth?',
      steps: [
        {
          say: t`The share pays $d$ next year, and the payment then grows by $g$ a year. You want a return of $r$. So a payment $k$ years away is worth less by $(1+r)^k$.`,
          tex: t`V=\frac{d}{1+r}+\frac{d(1+g)}{(1+r)^2}+\frac{d(1+g)^2}{(1+r)^3}+\dots`,
        },
        {
          say: t`Each term is the last one times the same factor. Sum it.`,
          tex: t`V=\frac{d}{1+r}\cdot\frac1{1-\frac{1+g}{1+r}}=\frac d{r-g}`,
          ask: {
            prompt: 'First term over one less the factor. What comes out?',
            options: [
              { tex: t`\tfrac d{r-g}` },
              { tex: t`\tfrac d{r}`, no: 'That is for payments that never grow.' },
              { tex: t`\tfrac d{r+g}`, no: 'Growth should make it dearer.' },
            ],
          },
          why: t`It needs $g<r$. Otherwise the sum has no end, and that only tells you that nothing grows faster than the economy for ever.`,
        },
      ],
    },
    { kind: 'widget', id: 'share' },
    {
      kind: 'example',
      title: 'Example: on the desk, how sure is a value?',
      ask: [
        t`A share will pay ₹10. You want $12\%$. Growth is $7\%$, give or take one point. What is it worth, and how much of that lies more than ten years away?`,
      ],
      work: [
        t`$\tfrac{10}{0.05}$, so ₹200. With growth of $6\%$ it is ₹167, with $8\%$ it is ₹250. One point, which nobody can measure, moves the value by a fifth.`,
        t`The first ten years are worth the share $1-\left(\tfrac{1.07}{1.12}\right)^{10}=37\%$ of the total. So $63\%$ of what you pay is for years after the tenth. For a bond the end is written on the paper. For a share the centre of Smith’s pull is a guess, and the pull is weak.`,
      ],
    },
    {
      kind: 'care',
      title: 'Value is not a fact that you can look up',
      lines: [
        t`Two careful people can say ₹167 and ₹250 for the same share, and both be sensible. So “it is below its value” is a statement about your assumptions. Say them aloud. Then turn the formula around: which growth does today’s price assume? Judging that number is easier than producing your own.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$bk=0.8$ and the price is ₹50 too low. After how many years is the gap below ₹1?`],
      work: [
        t`The gap is multiplied by $0.2$: $50, 10, 2, 0.4$. So after three years. Here the reaction is close to perfect, since $bk=1$ would close the gap in one.`,
      ],
    },
    {
      ask: [t`A share costs ₹400, will pay ₹8, and you want $11\%$. Which growth is in the price?`],
      work: [
        t`$r-g=\tfrac{8}{400}=2\%$, so $g=9\%$ a year, for ever. Ask yourself if that can be.`,
      ],
    },
    {
      ask: [
        t`Water is needed and nearly free. A diamond is not needed and dear. Smith saw this riddle. How does it dissolve?`,
      ],
      work: [
        t`A price is set by the next unit, not by all units together. There is so much water that one more litre is worth little to you. Take most of it away and the price of a litre passes that of any stone. Later economists called this value at the margin.`,
      ],
    },
    {
      ask: [
        t`Asha now makes $8$ pots or $8$ shirts, Bilal $3$ pots or $3$ shirts. Is there a price at which both gain?`,
      ],
      work: [
        t`No. A shirt costs each of them one pot. Trade does not come from one being better, but from their costs being different.`,
      ],
    },
    {
      ask: [
        t`The return people want falls from $12\%$ to $11\%$, with $d$ = ₹10 and $g=7\%$. What happens to the price? Did the company change?`,
      ],
      work: [
        t`From ₹200 to ₹250, up a quarter, though nothing at the company changed. Prices also move when the mood about risk or interest rates moves.`,
      ],
    },
  ],
};

const efficient: Section = {
  id: 'efficient',
  title: 'If it were easy, it would be gone',
  plain:
    'Two economists see a ₹500 note on the pavement. “Leave it,” says one, “if it were real, someone would have taken it.” That is the whole idea of an efficient market, and also its whole trouble. Someone has to bend down. This topic asks what a tiny pattern is worth, how long you need to be sure of it, and whether prices can be impossible to beat and still be wrong.',
  sources: [
    { id: 'power-laws', at: 'ch. 1.3' },
    { id: 'aldridge', at: 'ch. 7' },
    { id: 'trades-quotes', at: 'ch. 2.3 and 20' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Efficient, in three strengths',
      lines: [
        t`A market is efficient for some information if nobody can earn more than a fair pay for risk by using it. The weak form speaks of past prices. The semi-strong form speaks of everything public. The strong form speaks of everything, secrets included.`,
        t`Fair prices then have no known drift beyond the pay for risk. They are close to a martingale, as in topic 6.5.`,
      ],
    },
    {
      kind: 'derive',
      id: 'tiny',
      title: 'What is a tiny pattern worth?',
      steps: [
        {
          say: t`Say tomorrow’s return leans a little on today’s: $r'=\phi r+\text{noise}$, both with standard deviation $\sigma$. Hold a position equal to today’s return. What is the mean gain?`,
          tex: t`\E[r\,r']=\phi\,\E[r^2]=\phi\sigma^2`,
          ask: {
            prompt: 'The noise is independent of r. What is left?',
            options: [
              { tex: t`\phi\sigma^2` },
              { tex: t`0`, no: 'That is so only without the pattern.' },
              { tex: t`\phi^2\sigma^2`, no: 'Only one factor of the lean appears.' },
            ],
          },
        },
        {
          say: t`The daily gain $r\,r'$ is noisy. For a small lean its standard deviation is about that of a product of two independent returns.`,
          tex: t`\operatorname{sd}(r\,r')\approx\sigma\cdot\sigma=\sigma^2`,
        },
        {
          say: t`Mean over deviation, and then a year of $252$ days.`,
          tex: t`\text{Sharpe}\approx\phi\sqrt{252}\approx16\,\phi`,
          why: t`A correlation of $0.05$, which no eye can see in a chart, gives a yearly Sharpe ratio of $0.8$. That is better than the stock market itself. So if markets are even roughly efficient, correlations must be tiny. And they are.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: then the bill comes',
      ask: [
        t`Daily volatility is $1\%$ and $\phi=0.05$. You simply hold the sign of yesterday’s return. What do you earn, and which cost kills it?`,
      ],
      work: [
        t`The mean gain is $\phi\sigma\sqrt{2/\pi}$, which is $4.0$ basis points a day. But the sign changes on $48\%$ of days, and each change trades two units. At $2$ basis points per unit you pay $1.9$ and keep $2.1$. At $4.1$ you keep nothing.`,
        t`So a pattern may be real, known to all, and still stay. It is only not worth the trip.`,
      ],
    },
    { kind: 'widget', id: 'pattern' },
    {
      kind: 'result',
      title: 'How long until you are sure?',
      lines: [
        t`From $n$ days, a correlation is measured with an error of about $1/\sqrt n$. To see $\phi$ at two standard errors you need`,
        { tex: t`n\approx\Big(\frac2\phi\Big)^2\text{ days}` },
        t`For $\phi=0.05$ that is $1600$ days, over six years. For $0.02$ it is $10{,}000$ days, or forty years. Patterns that die within ten years can be alive and never proven.`,
      ],
    },
    {
      kind: 'table',
      head: ['Evidence', 'It speaks for', 'It speaks against'],
      rows: [
        ['Daily returns are nearly uncorrelated', 'Yes, weak form', ''],
        ['Most paid fund managers lose to the index after fees', 'Yes', ''],
        ['Prices jump on news in seconds, then stand', 'Yes', ''],
        ['Trends over months, in many markets, for long times', '', 'Yes'],
        ['Large moves on days without any news', '', 'Yes, prices move by themselves'],
        ['Prices swing far more than dividends', '', 'Yes, Shiller’s puzzle'],
      ],
    },
    {
      kind: 'example',
      title: 'Example: who pays for the bending down?',
      ask: [
        t`A good study of a company costs ₹5 lakh. A fund can put ₹10 crore into the share. How wrong must the price be to make the study worth it? What follows?`,
      ],
      work: [
        t`$5$ lakh out of $1000$ lakh is $0.5\%$. Smaller mistakes are left alone. If the price were always perfect, nobody would pay for studies, and then nobody would make it perfect. Sanford Grossman and Joseph Stiglitz showed this in 1980. So a market can only be nearly efficient. The remaining error is the wage of those who correct it.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Now the deeper question. Impossible to beat does not mean right. Fischer Black, of the formula, guessed in 1986 that a price is usually within a factor of two of its value: more than half, less than double. How can such a big error stay? Because traders look at each other.`,
      ],
    },
    {
      kind: 'derive',
      id: 'bubble',
      title: 'When the crowd reads the crowd',
      steps: [
        {
          say: t`Let $m$ be the mispricing, price less value. Alone, each trader corrects part of the own mistake, so that a share $\rho<1$ is left the next day.`,
          tex: t`m_{t+1}=\rho\,m_t+\text{noise}`,
        },
        {
          say: t`But they also think that the price may know something, and lean towards it with weight $\gamma$. For very large gaps they stop believing it, which the last term says.`,
          tex: t`m_{t+1}=(\rho+\gamma)\,m_t-c\,m_t^3+\text{noise}`,
        },
        {
          say: t`Without noise, where does it come to rest?`,
          tex: t`m=0\quad\text{or}\quad m=\pm\sqrt{\frac{\rho+\gamma-1}{c}}`,
          ask: {
            prompt: 'Set the next value equal to this one, and divide by m.',
            options: [
              { tex: t`m^2=\tfrac{\rho+\gamma-1}{c}` },
              { tex: t`m^2=\tfrac{\rho+\gamma}{c}`, no: 'Do not forget the m on the left.' },
              { tex: t`m=0\text{ only}`, no: 'That is so while the sum is below 1.' },
            ],
          },
          why: t`While $\rho+\gamma<1$ the price finds its way home, slower the more people copy. Above $1$ the middle is like a pencil on its tip. The price settles too high or too low, for a long time, and everyone sees everyone else agree. This is a model from Bouchaud and co-authors.`,
        },
      ],
    },
    { kind: 'widget', id: 'bubble' },
    {
      kind: 'care',
      title: 'Two ways to fool yourself',
      lines: [
        t`Saying “efficient” to everything is lazy: a test of it always also tests your idea of a fair pay for risk, so it can never be proven. Saying “I can beat it” is worse. India’s regulator SEBI looked at individual traders in futures and options over the three years to March 2024: about nine in ten lost money. Start from the belief that the price is right, and ask for strong evidence before you leave it.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A back-test of a daily pattern gives a yearly Sharpe ratio of $3$ before costs. Which correlation does it claim?`,
      ],
      work: [
        t`$\tfrac3{16}\approx0.19$. For daily returns of a big share that is enormous. Look for a mistake first.`,
      ],
    },
    {
      ask: [
        t`Compare the variance of two-day returns with twice that of one-day returns. What is the ratio for a correlation $\phi$ of neighbours?`,
      ],
      work: [
        t`$\tfrac{2\sigma^2+2\phi\sigma^2}{2\sigma^2}=1+\phi$. This is the variance ratio test. Above $1$ means trends, below $1$ means that moves turn back.`,
      ],
    },
    {
      ask: [
        t`In the bubble model $\rho=0.9$, $\gamma=0.06$, no cubic term. How long is the half-life of an error, with copying and without?`,
      ],
      work: [
        t`$\tfrac{\ln2}{-\ln0.96}=17$ days against $\tfrac{\ln 2}{-\ln0.9}=6.6$. Copying a little makes errors live more than twice as long, before any bubble.`,
      ],
    },
    {
      ask: [
        t`A company reports record profit and the share falls $4\%$. Is that a sign against efficiency?`,
      ],
      work: [
        t`No. The price held an expectation. If the market had hoped for more, a record is bad news. Only the surprise should move the price.`,
      ],
    },
    {
      ask: [
        t`You test $200$ patterns that are all worthless, at the usual $5\%$ level. How many look real? What do you do?`,
      ],
      work: [
        t`About $10$. Ask for far more than two standard errors, keep years aside that you never touch, and demand a reason why someone would lose this money to you. See topic 5.4.`,
      ],
    },
  ],
};

export const VALUE = [value];
export const EFFICIENT = [efficient];

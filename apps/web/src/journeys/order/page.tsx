/** /journeys/order-life */
import { JourneyFrame } from '../journey-frame';
import type { SceneLoader } from '../scroll-story';
import { OrderDesk } from './desk';
import { ORDER_REST, type OrderParams } from './space';
import { ORDER_CHECKS, ORDER_STAGES } from './stages';
import { ORDER_WORKINGS } from './working';

const load: SceneLoader<OrderParams> = async () => {
  const { OrderScene } = await import('./scene');
  return (canvas, palette) => new OrderScene(canvas, palette);
};

export function OrderJourneyPage() {
  return (
    <JourneyFrame
      id="order-life"
      name="Life of an order"
      title={
        <>
          Life of <span className="text-accent">an order</span>
        </>
      }
      lead="You tap Buy. Eleven stages later the shares are yours. Follow one order through the wire, the queue and the bill, then trade against the queue yourself."
      stages={ORDER_STAGES}
      rest={ORDER_REST}
      load={load}
      desk={{
        title: 'Work the order',
        lead: 'Ten small orders. Each time, read the two queues and decide: pay now, or wait your turn.',
        body: <OrderDesk />,
      }}
      workings={ORDER_WORKINGS}
      checks={ORDER_CHECKS}
      next={[
        {
          to: '/prep/research/cont-de-larrard',
          label: 'Which way will the book tick?',
          kind: 'Paper',
        },
        { to: '/prep/research/gould-lob', label: 'How limit order books behave', kind: 'Paper' },
        { to: '/play/make_me_a_market', label: 'Make Me a Market', kind: 'Game' },
      ]}
      note="Every number is computed on this page. The order book, travel times and daily volume are made up. The queue rates are the ones Cont, Stoikov and Talreja estimated for one Tokyo share. Tax and fee rates are for NSE delivery purchases as of December 2026, without brokerage. Not trading advice."
    />
  );
}

import { BalloonScreen } from '@/components/balloon/balloon-screen';
import { goBack } from '@/lib/navigation';

export default function Balloon() {
  return <BalloonScreen onBack={goBack} />;
}

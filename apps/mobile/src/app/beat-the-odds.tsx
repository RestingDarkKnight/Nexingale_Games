import { OddsScreen } from '@/components/odds/odds-screen';
import { goBack } from '@/lib/navigation';

export default function BeatTheOdds() {
  return <OddsScreen onBack={goBack} />;
}

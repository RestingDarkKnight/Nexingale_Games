import { ProbabilityScreen } from '@/components/probability/probability-screen';
import { goBack } from '@/lib/navigation';

export default function Probability() {
  return <ProbabilityScreen onBack={goBack} />;
}

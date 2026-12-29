import { MentalMathScreen } from '@/components/mental-math/mental-math-screen';
import { goBack } from '@/lib/navigation';

export default function MentalMath() {
  return <MentalMathScreen onBack={goBack} />;
}

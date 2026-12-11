import { FermiScreen } from '@/components/fermi/fermi-screen';
import { goBack } from '@/lib/navigation';

export default function Fermi() {
  return <FermiScreen onBack={goBack} />;
}

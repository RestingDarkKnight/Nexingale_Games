import { router } from 'expo-router';

import { ProbabilityScreen } from '@/components/probability/probability-screen';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function Probability() {
  return <ProbabilityScreen onBack={goBack} />;
}

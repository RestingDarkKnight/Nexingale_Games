import { router } from 'expo-router';

import { EtfScreen } from '@/components/etf/etf-screen';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function Etf() {
  return <EtfScreen onBack={goBack} />;
}

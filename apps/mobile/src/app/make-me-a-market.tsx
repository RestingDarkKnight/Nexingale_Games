import { router } from 'expo-router';

import { MarketScreen } from '@/components/make-me-a-market/market-screen';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function MakeMeAMarket() {
  return <MarketScreen onBack={goBack} />;
}

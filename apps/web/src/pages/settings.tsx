/** Settings: the look (theme and finish) and the platform tour. Moved here from Me (11 Dec 2026). */
import { Compass } from 'lucide-react';

import { ThemePicker } from '@/components/shell/theme-picker';
import { openTour } from '@/components/shell/tour';
import { Button } from '@/components/ui/button';
import { TOUR_TEXT } from '@/content/tour';

export function SettingsPage() {
  return (
    <div className="pt-10">
      <h1 className="display text-4xl">Settings</h1>
      <ThemePicker />
      <Button variant="ghost" size="sm" className="mt-6" onClick={openTour}>
        <Compass className="h-4 w-4" /> {TOUR_TEXT.replay}
      </Button>
    </div>
  );
}

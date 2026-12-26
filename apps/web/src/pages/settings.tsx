/** Settings: the platform tour. Arcade is the only look, so there is nothing to pick. */
import { Compass } from 'lucide-react';

import { openTour } from '@/components/shell/tour';
import { Button } from '@/components/ui/button';
import { TOUR_TEXT } from '@/content/tour';

export function SettingsPage() {
  return (
    <div className="pt-10">
      <h1 className="display text-4xl">Settings</h1>
      <Button variant="ghost" size="sm" className="mt-6" onClick={openTour}>
        <Compass className="h-4 w-4" /> {TOUR_TEXT.replay}
      </Button>
    </div>
  );
}

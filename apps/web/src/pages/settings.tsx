/** Settings: light or dark, and the platform tour. */
import { Compass } from 'lucide-react';

import { openTour } from '@/components/shell/tour';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { TOUR_TEXT } from '@/content/tour';
import { setMode, useMode } from '@/lib/mode';

const MODES = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
] as const;

export function SettingsPage() {
  const mode = useMode();
  return (
    <div className="pt-10">
      <h1 className="display text-4xl">Settings</h1>
      <div className="mt-8">
        <Segmented label="Light or dark" options={MODES} value={mode} onChange={setMode} />
      </div>
      <Button variant="ghost" size="sm" className="mt-6" onClick={openTour}>
        <Compass className="h-4 w-4" /> {TOUR_TEXT.replay}
      </Button>
    </div>
  );
}

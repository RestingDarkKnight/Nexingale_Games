/** What this device has earned so far, and the next one to go for. */
import { Award } from 'lucide-react';

import { Eyebrow, Panel } from '@/components/ui/panel';
import { useDesk } from '@/desk/store';
import { achievements } from '@/lib/achievements';
import { useProgress } from '@/lib/progress';

export function AchievementsCard({ now, className }: { now: Date; className?: string }) {
  const { progress } = useProgress();
  const { desk } = useDesk();
  const all = achievements(progress, desk, now);
  const earned = all.filter((a) => a.earned);
  const next = all.find((a) => !a.earned);
  return (
    <Panel aria-label="Achievements" className={className}>
      <div className="flex items-baseline justify-between">
        <Eyebrow>Achievements</Eyebrow>
        <span className="num text-xs text-muted">
          {earned.length}/{all.length}
        </span>
      </div>
      <ul className="mt-3 space-y-2">
        {earned
          .slice(-3)
          .reverse()
          .map((a) => (
            <li key={a.id} className="flex items-center gap-3 text-sm">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-accent/10 text-accent">
                <Award className="h-3.5 w-3.5" aria-hidden />
              </span>
              <span className="font-medium">{a.name}</span>
            </li>
          ))}
        {next && (
          <li className="flex items-center gap-3 text-sm text-muted">
            <span className="grid h-7 w-7 place-items-center rounded-full border border-dashed border-line-strong">
              <Award className="h-3.5 w-3.5" aria-hidden />
            </span>
            <span>
              <span className="block text-fg/80">{next.name}</span>
              <span className="block text-xs">{next.text}</span>
            </span>
          </li>
        )}
      </ul>
    </Panel>
  );
}

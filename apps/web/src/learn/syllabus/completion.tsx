/** How much of the syllabus is built: one bar, split into its parts. */
import { LIVE_COUNT, PARTS, TOPICS, topicsOf } from './topics';

export function Completion() {
  const pc = Math.round((LIVE_COUNT / TOPICS.length) * 100);
  return (
    <div>
      <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="display text-2xl sm:text-3xl">
          {LIVE_COUNT} of {TOPICS.length} topics live
        </span>
        <span className="num text-sm text-muted">{pc}%</span>
      </p>
      <div
        role="progressbar"
        aria-label="Syllabus built so far"
        aria-valuemin={0}
        aria-valuemax={TOPICS.length}
        aria-valuenow={LIVE_COUNT}
        aria-valuetext={`${LIVE_COUNT} of ${TOPICS.length} topics live`}
        className="mt-4 flex h-3 gap-[3px]"
      >
        {PARTS.map((p) => {
          const all = topicsOf(p);
          const live = all.filter((t) => t.to).length;
          return (
            <span
              key={p.id}
              title={`${p.name}: ${live} of ${all.length}`}
              style={{ flexGrow: all.length }}
              className="block h-full basis-0 overflow-hidden rounded-[3px] bg-well"
            >
              <span
                className="block h-full bg-accent"
                style={{ width: `${(live / all.length) * 100}%` }}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
}

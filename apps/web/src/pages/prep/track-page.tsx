/** /prep/tracks/:role: one role track, its modules and the player's own progress. */
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { PrepArt } from '@/components/art/game-art';
import { useDesk } from '@/desk/store';
import { useProgress } from '@/lib/progress';
import { ROLE_TRACKS, itemView, moduleProgress, roleTrack, trackProgress } from '@/lib/role-tracks';
import { cn } from '@/lib/utils';

import { Bar } from './prep-home';

export function BackToPrep({ to = '/prep', label = 'Prep' }: { to?: string; label?: string }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
    >
      <ArrowLeft className="h-4 w-4" /> {label}
    </Link>
  );
}

export function RoleTrackPage() {
  const { role } = useParams();
  const t = roleTrack(role);
  const { progress } = useProgress();
  const { desk } = useDesk();
  if (!t)
    return (
      <div className="pt-10">
        <BackToPrep />
        <p className="pt-10 text-center text-muted">That track is not here.</p>
      </div>
    );
  const pr = trackProgress(t, progress, desk);
  const others = ROLE_TRACKS.filter((x) => x.id !== t.id);
  return (
    <div className="pt-6 sm:pt-10">
      <BackToPrep />
      <section
        aria-label="About this track"
        data-slot="card"
        className="mt-4 grid overflow-hidden rounded-2xl border border-line bg-card md:grid-cols-[minmax(0,1.2fr)_1fr]"
      >
        <div className="p-6 sm:p-8">
          <p className="num text-xs text-accent">Role track</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">{t.name}</h1>
          <p className="mt-3 text-[15px] text-muted">{t.blurb}</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Skills">
            {t.skills.map((s) => (
              <li key={s} className="rounded-full border border-line px-2.5 py-1 text-xs">
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-6 max-w-sm">
            <p className="num mb-1.5 flex justify-between text-xs text-muted">
              <span>Progress</span>
              <span>
                {pr.done}/{pr.total}
              </span>
            </p>
            <Bar done={pr.done} total={pr.total} />
          </div>
        </div>
        <PrepArt id={t.id} label={`${t.name} illustration`} className="hidden md:block" />
      </section>

      <ol className="mt-8 space-y-4">
        {t.modules.map((m, i) => {
          const mp = moduleProgress(m, progress, desk);
          const complete = mp.done === mp.total;
          return (
            <li key={m.title}>
              <section
                aria-label={m.title}
                data-slot="card"
                className="rounded-2xl border border-line bg-card p-5"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      'num grid h-8 w-8 shrink-0 place-items-center rounded-full border text-sm',
                      complete ? 'border-bid bg-bid text-on-accent' : 'border-line-strong',
                    )}
                  >
                    {complete ? <Check className="h-4 w-4" aria-label="Done" /> : i + 1}
                  </span>
                  <h2 className="display text-xl">{m.title}</h2>
                  <span className="num ml-auto text-xs text-muted">
                    {mp.done}/{mp.total}
                  </span>
                </div>
                <ul className="mt-4 divide-y divide-line border-t border-line">
                  {m.items.map((it) => {
                    const v = itemView(it, progress, desk);
                    return (
                      <li key={`${v.kind}-${v.to}`}>
                        <Link
                          to={v.to}
                          className="group flex items-center gap-3 py-3 text-sm hover:text-accent"
                        >
                          <span className="num w-20 shrink-0 text-[11px] text-muted uppercase">
                            {v.kind}
                          </span>
                          <span className="flex-1 font-medium">{v.label}</span>
                          <span className="num text-xs text-muted">
                            {v.total > 1 ? `${v.done}/${v.total}` : v.done ? 'Done' : ''}
                          </span>
                          <ArrowRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </li>
          );
        })}
      </ol>

      <section aria-label="Other tracks" className="mt-10 flex flex-wrap gap-3">
        {others.map((o) => (
          <Link
            key={o.id}
            to={`/prep/tracks/${o.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm hover:border-line-strong"
          >
            {o.name} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ))}
      </section>
    </div>
  );
}

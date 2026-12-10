import { ArrowRight, GraduationCap } from 'lucide-react';
import { Link } from 'react-router';

import { gameById, type GameInfo } from '@/lib/games';

/** After a Play round: "try the trader version", the Prep game that teaches the same idea. */
export function TraderVersion({ game }: { game: GameInfo }) {
  const tv = game.traderVersion;
  if (!tv) return null;
  const target = gameById(tv.id);
  const playable = target?.playable ?? false;
  const body = (
    <>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-info/30 bg-info/10 text-info">
        <GraduationCap className="h-4.5 w-4.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted">Try the trader version</span>
        <span className="block font-medium">
          {tv.name}
          {playable ? '' : ' · coming soon'}
        </span>
      </span>
      {playable && <ArrowRight className="h-4 w-4 text-muted" />}
    </>
  );
  const cls =
    'flex items-center gap-3 rounded-2xl border border-line bg-panel p-3 text-left transition-colors';
  return playable ? (
    <Link to={tv.path ?? `/play/${tv.id}`} className={`${cls} hover:bg-white/5`}>
      {body}
    </Link>
  ) : (
    <div className={`${cls} opacity-70`}>{body}</div>
  );
}

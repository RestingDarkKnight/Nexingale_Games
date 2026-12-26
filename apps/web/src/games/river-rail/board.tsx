import { useState } from 'react';

import { Board3D } from './board-3d';
import { BoardMap, type BoardMapProps } from './board-map';

const KEY = 'ta.riverrail.flat';
const canDraw3D = () => typeof WebGL2RenderingContext !== 'undefined';
const likesFlat = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

/** The 3D board, or the flat map where 3D is unavailable or not wanted. */
export function Board(props: BoardMapProps) {
  const [works, setWorks] = useState(canDraw3D);
  const [flat, setFlat] = useState(likesFlat);
  const choose = (next: boolean) => {
    setFlat(next);
    try {
      localStorage.setItem(KEY, next ? '1' : '0');
    } catch {
      // Private browsing: the choice lasts until the page closes.
    }
  };
  if (works && !flat)
    return (
      <Board3D
        {...props}
        onFlat={() => {
          choose(true);
        }}
        onFail={() => {
          setWorks(false);
        }}
      />
    );
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <BoardMap {...props} />
      {works && (
        <button
          type="button"
          className="absolute right-1 bottom-1 rounded-lg border border-line-strong bg-ink px-2.5 py-1.5 text-xs font-medium"
          onClick={() => {
            choose(false);
          }}
        >
          3D map
        </button>
      )}
    </div>
  );
}

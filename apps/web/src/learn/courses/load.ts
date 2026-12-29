/** Loads the syllabus parts that a course draws on, each in its own download. */
import { useEffect, useState } from 'react';

import type { Widgets } from '../course/section-page';
import { placed, type Course, type Placed } from '../course/types';
import { lessonsOf, type CatalogueCourse, type Lesson } from './catalogue';
import { finish, loadFinished } from './finish';
import type { Finish } from './finished/types';

const COURSES = import.meta.glob<Record<string, unknown>>('../*/course.ts');
const WIDGETS = import.meta.glob<{ WIDGETS: Widgets }>('../*/widgets.tsx');

const isCourse = (v: unknown): v is Course => typeof v === 'object' && v !== null && 'parts' in v;

export interface LoadedLesson extends Lesson {
  readonly course: Course;
  readonly placed: Placed;
  /** Summary and check questions, once the course is finished. */
  readonly extra?: Finish | undefined;
}

export const slugOf = (l: Lesson) => l.ref.slice(l.ref.indexOf('/') + 1);
const partOf = (l: Lesson) => l.ref.slice(0, l.ref.indexOf('/'));

async function loadPart(part: string): Promise<Course> {
  const mod = await COURSES[`../${part}/course.ts`]?.();
  const course = Object.values(mod ?? {}).find(isCourse);
  if (!course) throw new Error(`No course in ${part}`);
  return course;
}

/** Every lesson of a course with its text, by slug. Undefined until it has arrived. */
export function useLessons(c: CatalogueCourse): ReadonlyMap<string, LoadedLesson> | undefined {
  const [state, setState] = useState<{ id: string; map: ReadonlyMap<string, LoadedLesson> }>();
  useEffect(() => {
    let live = true;
    const parts = [...new Set(lessonsOf(c).map(partOf))];
    void Promise.all([loadFinished(c.id), ...parts.map(loadPart)] as const).then(
      ([finished, ...loaded]) => {
        const map = new Map<string, LoadedLesson>();
        for (const l of lessonsOf(c)) {
          const course = loaded[parts.indexOf(partOf(l))];
          const at = course && placed(course).find((p) => p.section.id === slugOf(l));
          if (!course || !at) continue;
          const extra = finished[l.ref];
          map.set(slugOf(l), {
            ...l,
            course,
            placed: { ...at, section: finish(at.section, extra) },
            extra,
          });
        }
        if (live) setState({ id: c.id, map });
      },
    );
    return () => {
      live = false;
    };
  }, [c]);
  return state?.id === c.id ? state.map : undefined;
}

export function useWidgets(l: Lesson): Widgets | undefined {
  const part = partOf(l);
  const [state, setState] = useState<{ part: string; widgets: Widgets }>();
  useEffect(() => {
    let live = true;
    void WIDGETS[`../${part}/widgets.tsx`]?.().then((m) => {
      if (live) setState({ part, widgets: m.WIDGETS });
    });
    return () => {
      live = false;
    };
  }, [part]);
  return state?.part === part ? state.widgets : undefined;
}

import { useMemo } from 'react';
import { getRegistry } from '../registry';
import {
  useDoc,
  useLessonId,
  useMode,
  useSelectedId,
} from '../playground/store';
import { lessonById } from './lessons';
import { pickRoles } from './roles';

/** The active lesson with each step's done flag, or null when no lesson runs. */
export const useLessonProgress = () => {
  const id = useLessonId();
  const doc = useDoc();
  const selectedId = useSelectedId();
  const mode = useMode();
  return useMemo(() => {
    const lesson = id ? lessonById(id) : undefined;
    if (!lesson) return null;
    const view = { doc, selectedId, mode };
    const steps = lesson
      .steps(pickRoles(getRegistry().items))
      .map((step) => ({ ...step, complete: step.done(view) }));
    return { lesson, steps, doneCount: steps.filter((s) => s.complete).length };
  }, [id, doc, selectedId, mode]);
};

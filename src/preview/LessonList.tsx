import { getRegistry } from '../registry';
import { LESSONS } from '../guide/lessons';
import { missingReason, pickRoles } from '../guide/roles';
import { startLesson } from '../guide/startLesson';
import { ListGroup, ListRow } from '../ui';

/** Try-it lessons; a lesson whose components the app lacks is listed but disabled. */
export const LessonList = ({ onStarted }: { onStarted: () => void }) => {
  const roles = pickRoles(getRegistry().items);
  return (
    <ListGroup header="Lessons">
      {LESSONS.map((lesson) => {
        const reason = missingReason(roles, lesson.needs);
        return (
          <ListRow
            key={lesson.id}
            title={lesson.title}
            subtitle={reason ?? lesson.summary}
            chevron={!reason}
            onPress={reason ? undefined : () => startLesson(lesson, onStarted)}
          />
        );
      })}
    </ListGroup>
  );
};

import { Alert } from 'react-native';
import { getRegistry } from '../registry';
import { playground } from '../playground/store';
import type { Lesson } from './lessons';
import { pickRoles } from './roles';

const hasNodes = () =>
  playground.getSnapshot().doc.screens.some((s) => s.root.length > 0);

/** Replaces the canvas with the lesson's starter, asking first if that would discard work. */
export const startLesson = (lesson: Lesson, onStarted: () => void) => {
  const begin = () => {
    playground.load(lesson.start(pickRoles(getRegistry().items)), lesson.id);
    onStarted();
  };
  if (!hasNodes()) return begin();
  Alert.alert(
    'Replace the playground?',
    'Starting a lesson clears every screen and all state.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Start lesson', style: 'destructive', onPress: begin },
    ]
  );
};

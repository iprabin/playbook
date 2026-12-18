import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { playground } from '../playground/store';
import { Button, IconButton, Text, radius, useColors } from '../ui';
import { useLessonProgress } from './useLessonProgress';

/** Step checklist pinned under the Playground toolbar while a lesson runs. */
export const LessonBanner = () => {
  const progress = useLessonProgress();
  const [open, setOpen] = useState(true);
  const colors = useColors();
  if (!progress) return null;
  const { lesson, steps, doneCount } = progress;
  const finished = doneCount === steps.length;
  const current = steps.find((s) => !s.complete);
  return (
    <View
      style={[styles.card, { backgroundColor: colors.secondaryBackground }]}
    >
      <View style={styles.header}>
        <Text variant="headline" style={styles.title} numberOfLines={1}>
          {lesson.title}
        </Text>
        <Text variant="footnote" color="secondaryLabel">
          {finished ? 'Done' : `Step ${doneCount + 1} of ${steps.length}`}
        </Text>
        <IconButton
          icon={open ? 'chevron-up' : 'chevron-down'}
          label={open ? 'Collapse lesson' : 'Expand lesson'}
          onPress={() => setOpen(!open)}
          size={16}
        />
        <IconButton
          icon="close"
          label="End lesson"
          onPress={playground.endLesson}
          size={16}
        />
      </View>
      {open ? (
        <View style={styles.body}>
          {steps.map((step) => (
            <Text
              key={step.title}
              variant="subhead"
              color={step.complete ? 'success' : 'label'}
            >
              {`${step.complete ? '✓' : '○'} ${step.title}`}
            </Text>
          ))}
          {current ? (
            <Text variant="footnote" color="secondaryLabel">
              {current.hint}
            </Text>
          ) : (
            <Button small title="Done" onPress={playground.endLesson} />
          )}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 12,
    marginBottom: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
    gap: 4,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { flex: 1 },
  body: { gap: 4, alignItems: 'flex-start' },
});

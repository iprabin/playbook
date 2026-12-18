import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GuideReference } from './GuideReference';
import { LessonList } from './LessonList';

/** Guided lessons that load a starter into the Playground, plus static reference. */
export const Guide = ({ onStartLesson }: { onStartLesson: () => void }) => {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 24 },
      ]}
    >
      <LessonList onStarted={onStartLesson} />
      <GuideReference />
    </ScrollView>
  );
};

const styles = StyleSheet.create({ content: { padding: 16, gap: 28 } });

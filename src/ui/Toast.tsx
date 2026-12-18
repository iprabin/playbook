import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { Glass } from './Glass';
import { Text } from './Text';
import { radius } from './tokens';

type ToastProps = {
  message: string;
  onDismiss: () => void;
  duration?: number;
};

/** Floating capsule message that fades in from the top and dismisses itself. */
export const Toast = ({ message, onDismiss, duration = 2000 }: ToastProps) => {
  useEffect(() => {
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [onDismiss, duration]);
  return (
    <Animated.View
      accessible
      accessibilityRole="alert"
      entering={FadeInUp}
      exiting={FadeOutUp}
      style={styles.wrap}
    >
      <Glass cornerRadius={radius.pill} floating style={styles.toast}>
        <Text variant="subhead" numberOfLines={2}>
          {message}
        </Text>
      </Glass>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center', maxWidth: '90%' },
  toast: { paddingHorizontal: 16, paddingVertical: 10 },
});

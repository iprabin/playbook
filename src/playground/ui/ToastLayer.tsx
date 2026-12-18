import { memo, useCallback } from 'react';
import { StyleSheet, View as RNView } from 'react-native';
import { Toast } from '../../ui';
import { playground, useToasts } from '../store';

const ToastItem = memo(function ToastItemView({
  id,
  message,
}: {
  id: string;
  message: string;
}) {
  const dismiss = useCallback(() => playground.dismissToast(id), [id]);
  return <Toast message={message} onDismiss={dismiss} />;
});

/** Shows the store's toasts at the top of the screen, under the toolbar, clear of sheets. */
export const ToastLayer = () => {
  const toasts = useToasts();
  return (
    <RNView pointerEvents="none" style={styles.layer}>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} id={toast.id} message={toast.message} />
      ))}
    </RNView>
  );
};

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, right: 0, top: 72, gap: 8 },
});

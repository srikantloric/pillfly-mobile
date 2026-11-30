import React, { useCallback, useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Dialog } from './Dialog';
import {
  closeDialog,
  hideToast,
  useFeedbackStore,
  type DialogAction,
  type QueuedDialog,
  type ShownToast,
} from './feedback.store';
import { Toast } from './Toast';

/** Clears the tab bar and the floating cart bar. */
const TOAST_BOTTOM_OFFSET = 84;
const TOAST_MS = 3000;
const TOAST_WITH_ACTION_MS = 5000;

function DialogLayer() {
  const current = useFeedbackStore(state => state.dialogs[0]);
  // Keep the last dialog on screen while the modal fades out.
  const shown = useRef<QueuedDialog | undefined>(current);
  if (current) {
    shown.current = current;
  }
  const dialog = shown.current;

  const onAction = useCallback(
    (action: DialogAction) => {
      if (!current) {
        return;
      }
      closeDialog(current.id);
      action.onPress?.();
    },
    [current],
  );

  const onDismiss = useCallback(() => {
    if (!current) {
      return;
    }
    closeDialog(current.id);
    current.actions?.find(action => action.style === 'cancel')?.onPress?.();
  }, [current]);

  if (!dialog) {
    return null;
  }

  return (
    <Dialog
      {...dialog}
      visible={current != null}
      onAction={onAction}
      onDismiss={onDismiss}
    />
  );
}

function ToastLayer() {
  const insets = useSafeAreaInsets();
  const current = useFeedbackStore(state => state.toast);
  const shown = useRef<ShownToast | null>(current);
  const progress = useRef(new Animated.Value(0)).current;
  const [, forceRender] = React.useReducer((count: number) => count + 1, 0);

  if (current) {
    shown.current = current;
  }

  useEffect(() => {
    if (!current) {
      Animated.timing(progress, {
        toValue: 0,
        duration: 160,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && !useFeedbackStore.getState().toast) {
          shown.current = null;
          forceRender();
        }
      });
      return undefined;
    }

    AccessibilityInfo.announceForAccessibility(current.message);
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(
      () => hideToast(current.id),
      current.durationMs ?? (current.action ? TOAST_WITH_ACTION_MS : TOAST_MS),
    );
    return () => clearTimeout(timer);
  }, [current, progress]);

  const toast = shown.current;
  if (!toast) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[styles.toastLayer, { bottom: insets.bottom + TOAST_BOTTOM_OFFSET }]}
    >
      <Animated.View
        pointerEvents={current ? 'auto' : 'none'}
        style={{
          opacity: progress,
          transform: [
            { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
          ],
        }}
      >
        <Toast
          {...toast}
          onPressAction={() => {
            hideToast(toast.id);
            toast.action?.onPress();
          }}
        />
      </Animated.View>
    </View>
  );
}

/**
 * Draws dialogs and toasts requested through `showDialog`, `confirmDialog` and `toast`.
 * Mount once, inside SafeAreaProvider, after the navigator.
 */
export function FeedbackHost() {
  return (
    <>
      <ToastLayer />
      <DialogLayer />
    </>
  );
}

const styles = StyleSheet.create({
  toastLayer: {
    position: 'absolute',
    left: 30,
    right: 30,
  },
});

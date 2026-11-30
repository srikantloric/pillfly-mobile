import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { CircleAlert, CircleCheck, Info, type LucideIcon } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { colors, palette } from '@/theme';

import type { ToastOptions, ToastTone } from './feedback.store';

const TONES: Record<ToastTone, { Icon: LucideIcon; color: string }> = {
  success: { Icon: CircleCheck, color: colors.accent },
  // Design value: a lighter red that reads on the dark toast (no token for it).
  error: { Icon: CircleAlert, color: '#FF8A8A' },
  info: { Icon: Info, color: palette.brand.tealLight },
};

export type ToastProps = ToastOptions & {
  onPressAction?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Penpot "Toast / Success" and "Toast / Error": a dark rounded bar with an icon, the
 * message and an optional UNDO / RETRY action. Usually shown through `toast.success()` /
 * `toast.error()`; this is the bar itself.
 */
export function Toast({ message, tone = 'success', action, onPressAction, style }: ToastProps) {
  const { Icon, color } = TONES[tone];

  return (
    <View style={[styles.toast, style]} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Icon size={20} color={color} strokeWidth={2.2} absoluteStrokeWidth />
      <Text style={styles.message} numberOfLines={2}>
        {message}
      </Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={onPressAction}
          hitSlop={10}
          className="active:opacity-60"
        >
          <Text style={styles.action}>{action.label.toUpperCase()}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// Design: 330 × 52, radius 16, 16 padding; icon 20, message 10 after it.
const styles = StyleSheet.create({
  toast: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: colors.textPrimary,
    // Design value for the floating toast.
    boxShadow: '0px 8px 24px 0px rgba(11, 36, 66, 0.2)',
  },
  message: {
    flex: 1,
    color: colors.textInverse,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  action: {
    marginLeft: 6,
    color: palette.brand.tealLight,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '800',
  },
});

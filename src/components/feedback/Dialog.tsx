import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import {
  CircleAlert,
  CircleHelp,
  Info,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

import {
  orderDialogActions,
  type DialogAction,
  type DialogOptions,
  type DialogTone,
} from './feedback.store';

const TONES: Record<DialogTone, { tint: string; ink: string; Icon: LucideIcon }> = {
  primary: { tint: colors.primaryTint, ink: colors.primary, Icon: CircleHelp },
  danger: { tint: colors.dangerTint, ink: colors.danger, Icon: TriangleAlert },
  info: { tint: colors.accentTint, ink: colors.textSuccess, Icon: Info },
  error: { tint: colors.dangerTint, ink: colors.danger, Icon: CircleAlert },
};

const MAX_WIDTH = 320;

export type DialogProps = DialogOptions & {
  visible: boolean;
  /** Called with the pressed action; the caller closes the dialog and runs `action.onPress`. */
  onAction: (action: DialogAction) => void;
  /** Back button or a tap outside, when `dismissable`. */
  onDismiss: () => void;
};

/**
 * Penpot "Dialog / Confirm", "Confirm · Destructive", "Info" and "Error": a centred card
 * over the navy scrim with a tinted icon, title, message and up to two side-by-side
 * buttons (more stack). Usually shown through `showDialog()`; render it directly when a
 * screen wants to control it.
 */
export function Dialog({
  visible,
  title,
  message,
  tone = 'info',
  icon,
  actions,
  dismissable = true,
  onAction,
  onDismiss,
}: DialogProps) {
  const { width } = useWindowDimensions();
  const scale = useRef(new Animated.Value(0.94)).current;
  const { tint, ink, Icon: ToneIcon } = TONES[tone];
  const Icon = icon ?? ToneIcon;
  const ordered = orderDialogActions(actions);
  const stacked = ordered.length > 2;

  useEffect(() => {
    if (visible) {
      scale.setValue(0.94);
      Animated.timing(scale, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [scale, visible, title]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {
        if (dismissable) {
          onDismiss();
        }
      }}
    >
      <View style={styles.backdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          disabled={!dismissable}
          style={styles.scrim}
          onPress={onDismiss}
        />
        <Animated.View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={[
            styles.card,
            { width: Math.min(MAX_WIDTH, width - 40), transform: [{ scale }] },
          ]}
        >
          <View style={[styles.icon, { backgroundColor: tint }]}>
            <Icon size={26} color={ink} strokeWidth={2.2} absoluteStrokeWidth />
          </View>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}

          <View style={[styles.actions, stacked && styles.actionsStacked]}>
            {ordered.map(action => {
              const variant = action.style ?? 'default';
              return (
                <Pressable
                  key={action.label}
                  accessibilityRole="button"
                  onPress={() => onAction(action)}
                  className="active:opacity-80"
                  style={[
                    styles.button,
                    !stacked && styles.buttonInRow,
                    variant === 'cancel'
                      ? styles.buttonOutline
                      : variant === 'destructive'
                        ? styles.buttonDanger
                        : styles.buttonPrimary,
                  ]}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      variant === 'cancel' && styles.buttonTextOutline,
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.85}
                  >
                    {action.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

// Design (card 320 × 270): icon circle 56 at 24, title 16 under it, message 8 under
// that, 48-tall buttons 30 below with 12 between; radius 24.
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.scrim,
  },
  card: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 24,
    backgroundColor: colors.surface,
    // Design value; deeper than the shadow tokens so the card lifts off the scrim.
    boxShadow: '0px 16px 40px 0px rgba(11, 36, 66, 0.18)',
  },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 16,
    textAlign: 'center',
    color: colors.textPrimary,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  message: {
    marginTop: 8,
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
  },
  actions: {
    alignSelf: 'stretch',
    marginTop: 30,
    flexDirection: 'row',
    gap: 12,
  },
  actionsStacked: {
    flexDirection: 'column',
  },
  button: {
    height: 48,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonInRow: {
    flex: 1,
  },
  buttonOutline: {
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  buttonDanger: {
    backgroundColor: colors.danger,
  },
  buttonText: {
    color: colors.textInverse,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '700',
  },
  buttonTextOutline: {
    color: colors.textPrimary,
  },
});

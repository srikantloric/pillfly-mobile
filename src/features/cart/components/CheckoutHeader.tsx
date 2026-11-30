import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowLeft, Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HEADER_HIT_SLOP } from '@/components/header/appHeader.constants';
import { useStatusBarStyle } from '@/components/header/useStatusBarStyle';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

const STEPS = ['Cart', 'Review', 'Payment'] as const;
type Step = (typeof STEPS)[number];

type Props = {
  /** The step the customer is on; earlier steps show a tick. */
  current: Step;
  onPressBack: () => void;
};

function StepDot({ state }: { state: 'done' | 'current' | 'next' }) {
  if (state === 'done') {
    return (
      <View style={[styles.dot, styles.dotDone]}>
        <Check size={12} color={colors.textInverse} strokeWidth={3} absoluteStrokeWidth />
      </View>
    );
  }
  return (
    <View style={[styles.dot, state === 'current' ? styles.dotCurrent : styles.dotNext]}>
      {state === 'current' ? <View style={styles.dotCenter} /> : null}
    </View>
  );
}

/** Penpot "08 – Checkout" header: back, title, and Cart → Review → Payment progress. */
export function CheckoutHeader({ current, onPressBack }: Props) {
  const insets = useSafeAreaInsets();
  useStatusBarStyle('dark-content');
  const currentIndex = STEPS.indexOf(current);

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={HEADER_HIT_SLOP}
          onPress={onPressBack}
          className="active:opacity-60"
          style={styles.back}
        >
          <ArrowLeft size={22} color={colors.icon} strokeWidth={2.2} absoluteStrokeWidth />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          Checkout
        </Text>
      </View>

      <View
        accessible
        accessibilityLabel={`Step ${currentIndex + 1} of ${STEPS.length}: ${current}`}
      >
        <View style={styles.track}>
          {STEPS.map((step, index) => (
            <React.Fragment key={step}>
              {index > 0 ? (
                <View
                  style={[styles.line, index <= currentIndex && styles.lineDone]}
                />
              ) : null}
              <StepDot
                state={
                  index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'next'
                }
              />
            </React.Fragment>
          ))}
        </View>
        <View style={styles.labels}>
          {STEPS.map((step, index) => (
            <Text
              key={step}
              style={[styles.label, index > currentIndex && styles.labelNext]}
              numberOfLines={1}
            >
              {step}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

// Design: back box at y 14 under the status bar; dots 22 at y 71, centred under 80-wide
// labels whose edges sit 20 from the screen sides; 2-wide lines leave 1 to each dot.
const styles = StyleSheet.create({
  header: {
    paddingBottom: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  topRow: {
    height: 40,
    marginTop: 14,
    paddingLeft: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  back: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginLeft: 6,
    color: colors.textPrimary,
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  track: {
    marginTop: 17,
    paddingHorizontal: 49,
    flexDirection: 'row',
    alignItems: 'center',
  },
  line: {
    flex: 1,
    height: 2,
    marginHorizontal: 1,
    borderRadius: 1,
    backgroundColor: colors.borderStrong,
  },
  lineDone: {
    backgroundColor: colors.primary,
  },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: {
    backgroundColor: colors.primary,
  },
  dotCurrent: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  dotNext: {
    borderWidth: 2,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  dotCenter: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  labels: {
    marginTop: 1,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    width: 80,
    textAlign: 'center',
    color: colors.primary,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
  },
  labelNext: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
});

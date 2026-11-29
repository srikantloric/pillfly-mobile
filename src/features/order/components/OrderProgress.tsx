import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Check } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import {
  buildOrderTimeline,
  type OrderTimelineStep,
} from '../utils/orderDisplay';

const TRACK = '#CFDBE6';
const BLUE = '#215597';
const TEAL = '#56B0A2';
const DOT_ROW = 18;

function StepDot({ step }: { step: OrderTimelineStep }) {
  if (step.state === 'completed') {
    return (
      <View style={styles.done}>
        <Check size={10} color="#FFFFFF" strokeWidth={3.4} />
      </View>
    );
  }
  if (step.state === 'current') {
    return <View style={styles.current} />;
  }
  return <View style={styles.pending} />;
}

/**
 * Penpot active-order tracker: Paid → Confirmed → Processing → Shipped → Delivered,
 * a gradient line up to the current step, ticks behind it and grey dots ahead.
 */
export function OrderProgress({ status }: { status: string }) {
  const [width, setWidth] = useState(0);
  const timeline = buildOrderTimeline(status);
  if (timeline.kind !== 'lifecycle') {
    return null;
  }

  const { steps } = timeline;
  const column = width / steps.length;
  const lineWidth = Math.max(0, width - column);
  const currentIndex = Math.max(
    0,
    steps.findIndex(step => step.state === 'current'),
  );
  const progressWidth =
    steps.length > 1 ? (lineWidth * currentIndex) / (steps.length - 1) : 0;

  return (
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 ? (
        <View style={[styles.line, { left: column / 2, width: lineWidth }]}>
          <LinearGradient
            colors={[BLUE, TEAL]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={[styles.progress, { width: progressWidth }]}
          />
        </View>
      ) : null}
      <View
        style={styles.steps}
        accessible
        accessibilityLabel={`Order status: ${steps[currentIndex]?.label ?? ''}`}
      >
        {steps.map(step => (
          <View key={step.status} style={styles.step}>
            <View style={styles.dotRow}>
              <StepDot step={step} />
            </View>
            <Text
              style={[
                styles.label,
                step.state === 'current' && styles.labelCurrent,
                step.state === 'pending' && styles.labelPending,
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {step.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// Design: dots on a 3 pt line, 16 done / 18 current / 12 ahead; labels 6 below.
const styles = StyleSheet.create({
  line: {
    position: 'absolute',
    top: DOT_ROW / 2 - 1.5,
    height: 3,
    borderRadius: 2,
    backgroundColor: TRACK,
    overflow: 'hidden',
  },
  progress: {
    height: 3,
    borderRadius: 2,
  },
  steps: {
    flexDirection: 'row',
  },
  step: {
    flex: 1,
    alignItems: 'center',
  },
  dotRow: {
    height: DOT_ROW,
    alignItems: 'center',
    justifyContent: 'center',
  },
  done: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BLUE,
  },
  current: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 4,
    borderColor: TEAL,
    backgroundColor: '#FFFFFF',
  },
  pending: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: TRACK,
  },
  // Stretched to the column (a hair wider) so long names shrink to fit with large
  // system text instead of being clipped or running into the next one.
  label: {
    marginTop: 6,
    marginHorizontal: -2,
    alignSelf: 'stretch',
    textAlign: 'center',
    color: '#6E7F8D',
    fontSize: 10.5,
    lineHeight: 13,
    fontWeight: '600',
  },
  labelCurrent: {
    color: BLUE,
    fontWeight: '800',
  },
  labelPending: {
    color: '#A3B1BC',
  },
});

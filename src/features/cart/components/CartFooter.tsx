import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

import { formatCartTotal } from '../utils/cartPricing';

type Props = {
  totalAmount: number;
  primaryLabel: string;
  primaryDisabled?: boolean;
  onPressViewBill: () => void;
  onPressPrimary: () => void;
};

/** Penpot "Checkout Footer" bottom row: total with "View bill", and the navy CTA. */
export function CartFooter({
  totalAmount,
  primaryLabel,
  primaryDisabled = false,
  onPressViewBill,
  onPressPrimary,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
      <View style={styles.totals}>
        <Text style={styles.total}>{formatCartTotal(totalAmount)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View bill"
          onPress={onPressViewBill}
          hitSlop={8}
          className="active:opacity-60"
        >
          <Text style={styles.viewBill}>View bill</Text>
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={primaryLabel}
        accessibilityState={{ disabled: primaryDisabled }}
        disabled={primaryDisabled}
        onPress={onPressPrimary}
        className={primaryDisabled ? undefined : 'active:opacity-90'}
        style={[styles.cta, primaryDisabled && styles.ctaDisabled]}
      >
        <Text style={styles.ctaText} numberOfLines={1}>
          {primaryLabel}
        </Text>
        <ArrowRight size={18} color={colors.textInverse} strokeWidth={2.4} absoluteStrokeWidth />
      </Pressable>
    </View>
  );
}

// Design: total 20/800 with "View bill" under it; CTA 196 × 52, radius 16.
const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingTop: 10,
    paddingHorizontal: 20,
    backgroundColor: colors.surface,
  },
  totals: {
    flexShrink: 1,
  },
  total: {
    color: colors.textPrimary,
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '800',
  },
  viewBill: {
    marginTop: 4,
    color: colors.primary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  cta: {
    minWidth: 196,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: colors.primary,
  },
  ctaDisabled: {
    opacity: 0.6,
  },
  ctaText: {
    flexShrink: 1,
    color: colors.textInverse,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '700',
  },
});

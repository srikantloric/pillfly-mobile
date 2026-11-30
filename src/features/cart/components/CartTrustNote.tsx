import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Lock, ShieldCheck } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

type Props = {
  /** `checkout` is the smaller lock line under the bill on 08 – Checkout. */
  kind?: 'cart' | 'checkout';
};

/** Penpot "Trust Row" under the bill on the cart and checkout. */
export function CartTrustNote({ kind = 'cart' }: Props) {
  const checkout = kind === 'checkout';

  return (
    <View style={styles.row}>
      {checkout ? (
        <Lock size={14} color={colors.accent} strokeWidth={2.2} absoluteStrokeWidth />
      ) : (
        <ShieldCheck size={15} color={colors.accent} strokeWidth={2.2} absoluteStrokeWidth />
      )}
      <Text style={[styles.text, checkout && styles.small]}>
        {checkout
          ? 'Payments secured by Razorpay · 100% genuine medicines'
          : '100% genuine medicines · Secure payments'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  text: {
    flexShrink: 1,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '600',
  },
  small: {
    fontSize: 11,
    lineHeight: 14,
  },
});

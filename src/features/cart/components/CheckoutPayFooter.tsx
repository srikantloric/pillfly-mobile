import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Lock } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

import { formatRupees } from '../utils/cartPricing';

type Props = {
  total: number | undefined;
  /** "You save ₹60" under the total; hidden at 0. */
  savings: number;
  /** Replaces "Pay ₹206 securely" while the order is being created or paid. */
  busyLabel?: string;
  disabled: boolean;
  onPay: () => void;
};

/** Penpot "Pay Footer": total with savings, and the navy "Pay ₹206 securely" button. */
export function CheckoutPayFooter({ total, savings, busyLabel, disabled, onPay }: Props) {
  const insets = useSafeAreaInsets();
  const label = busyLabel ?? (total != null ? `Pay ${formatRupees(total)} securely` : 'Pay securely');

  return (
    <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
      <View style={styles.totals}>
        <Text style={styles.total}>{total != null ? formatRupees(total) : ''}</Text>
        {savings > 0 ? (
          <Text style={styles.saved}>You save {formatRupees(savings)}</Text>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled, busy: busyLabel != null }}
        disabled={disabled}
        onPress={onPay}
        className={disabled ? undefined : 'active:opacity-90'}
        style={[styles.button, disabled && styles.buttonDisabled]}
      >
        {busyLabel ? (
          <ActivityIndicator size="small" color={colors.textInverse} />
        ) : (
          <Lock size={16} color={colors.textInverse} strokeWidth={2.4} absoluteStrokeWidth />
        )}
        <Text style={styles.buttonText} numberOfLines={1}>
          {label}
        </Text>
      </Pressable>
    </View>
  );
}

// Design: 16 above the total; button 206 × 52, radius 16, 14 from the top border.
const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingTop: 14,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
  saved: {
    marginTop: 4,
    color: colors.textSuccess,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
  },
  button: {
    minWidth: 206,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: colors.primary,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    flexShrink: 1,
    color: colors.textInverse,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '700',
  },
});

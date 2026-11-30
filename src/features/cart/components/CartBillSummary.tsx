import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BadgeCheck } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

import type { CartBill } from '../types/cart.types';
import { formatRupees } from '../utils/cartPricing';

type Props = {
  bill: CartBill;
  /** First row's label; checkout uses "Item total" when showing the server's subtotal. */
  itemTotalLabel?: string;
};

function BillRow({
  label,
  amount,
  discount = false,
}: {
  label: string;
  amount: number;
  discount?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowAmount, discount && styles.discount]}>
        {discount ? `−${formatRupees(amount)}` : formatRupees(amount)}
      </Text>
    </View>
  );
}

/**
 * Penpot "Bill summary": MRP total, product discount, "To pay" and a green savings band.
 * The design's coupon and delivery-fee rows are left out until the app has those.
 */
export function CartBillSummary({ bill, itemTotalLabel = 'Item total (MRP)' }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.body}>
        <Text style={styles.title} accessibilityRole="header">
          Bill summary
        </Text>

        <View style={styles.rows}>
          <BillRow label={itemTotalLabel} amount={bill.mrpTotal} />
          {bill.discountTotal > 0 ? (
            <BillRow label="Product discount" amount={bill.discountTotal} discount />
          ) : null}
        </View>

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>To pay</Text>
          <Text style={styles.total}>{formatRupees(bill.amountToPay)}</Text>
        </View>
      </View>

      {bill.savingsTotal > 0 ? (
        <View style={styles.savings}>
          <BadgeCheck size={18} color={colors.textSuccess} strokeWidth={2.2} absoluteStrokeWidth />
          <Text style={styles.savingsText}>
            You're saving {formatRupees(bill.savingsTotal)} on this order
          </Text>
        </View>
      ) : null}
    </View>
  );
}

// Design: title at 16; rows from 52, 30 apart; rule 18 under the last row; savings band
// 46 tall.
const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  body: {
    paddingTop: 15,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
  },
  rows: {
    marginTop: 18,
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowLabel: {
    flexShrink: 1,
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '500',
  },
  rowAmount: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  discount: {
    color: colors.textSuccess,
  },
  divider: {
    marginTop: 18,
    height: 1,
    backgroundColor: colors.divider,
  },
  totalRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
  },
  total: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
  },
  savings: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.accentTint,
  },
  savingsText: {
    flexShrink: 1,
    color: colors.textSuccess,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
});

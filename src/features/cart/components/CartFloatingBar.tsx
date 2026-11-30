import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProductImageWithPlaceholder } from '@/components/ui';
import { Text } from '@/components/ui/Text';
import { colors, palette, shadows } from '@/theme';

import { useCartSummary } from '../hooks/useCartSummary';
import { formatRupees } from '../utils/cartPricing';

/** Bar height plus the gap kept above the safe area; lists pad by this much. */
export const CART_FLOATING_BAR_SPACE = 60 + 12 + 16;

type Props = {
  onPress: () => void;
};

/**
 * Penpot "View Cart Bar" (09 – Category Products): a navy card floating over the list
 * with the first item's photo, "2 items · ₹60", savings, and "View cart". Hidden while
 * the cart is empty.
 */
export function CartFloatingBar({ onPress }: Props) {
  const insets = useSafeAreaInsets();
  const { resolvedLines, bill } = useCartSummary();

  if (!bill || resolvedLines.length === 0) {
    return null;
  }

  const units = resolvedLines.reduce((sum, line) => sum + line.quantity, 0);
  const summary = `${units} item${units === 1 ? '' : 's'} · ${formatRupees(bill.amountToPay)}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${summary}. View cart`}
      onPress={onPress}
      className="active:opacity-95"
      style={[styles.bar, { bottom: insets.bottom + 12 }]}
    >
      <View style={styles.thumb}>
        <View style={styles.thumbImage}>
          <ProductImageWithPlaceholder uri={resolvedLines[0].imageUrl} className="h-full w-full" />
        </View>
      </View>
      <View style={styles.copy}>
        <Text style={styles.summary} numberOfLines={1}>
          {summary}
        </Text>
        {bill.savingsTotal > 0 ? (
          <Text style={styles.saved} numberOfLines={1}>
            You save {formatRupees(bill.savingsTotal)}
          </Text>
        ) : null}
      </View>
      <Text style={styles.view}>View cart</Text>
      <ChevronRight size={16} color={colors.textInverse} strokeWidth={2.6} absoluteStrokeWidth />
    </Pressable>
  );
}

// Design: 350 × 60, 20 from the sides, radius 20; photo tile 40 with a 32 image.
const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 20,
    right: 20,
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: 14,
    borderRadius: 20,
    backgroundColor: colors.primary,
    boxShadow: shadows.raised,
  },
  thumb: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  thumbImage: {
    width: 32,
    height: 32,
  },
  copy: {
    flex: 1,
    marginLeft: 10,
    marginRight: 8,
  },
  summary: {
    color: colors.textInverse,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
  },
  saved: {
    marginTop: 3,
    color: palette.brand.tealLight,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
  },
  view: {
    marginRight: 2,
    color: colors.textInverse,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: '700',
  },
});

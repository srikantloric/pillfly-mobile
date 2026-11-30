import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Trash2 } from 'lucide-react-native';

import { ProductImageWithPlaceholder } from '@/components/ui';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

import type { ResolvedCartLine } from '../types/cart.types';
import { discountPercentOff, formatRupees } from '../utils/cartPricing';
import { QuantityStepper } from './QuantityStepper';

type Props = {
  line: ResolvedCartLine;
  /** Thin rule under the row, between items. */
  showDivider?: boolean;
  onRemove: (line: ResolvedCartLine) => void;
  onChangeQuantity: (line: ResolvedCartLine, quantity: number) => void;
};

/** Penpot "Item · …" in 07 – Cart: photo, name, pack, price with MRP and % off, stepper. */
export const CartItemRow = memo(function CartItemRow({
  line,
  showDivider = false,
  onRemove,
  onChangeQuantity,
}: Props) {
  const percentOff = discountPercentOff(line.mrp, line.salePrice);

  return (
    <View style={styles.row}>
      <View style={styles.thumb}>
        <View style={styles.thumbImage}>
          <ProductImageWithPlaceholder uri={line.imageUrl} className="h-full w-full" />
        </View>
      </View>

      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={2}>
          {line.title}
        </Text>
        {line.subtitle ? (
          <Text style={styles.pack} numberOfLines={1}>
            {line.subtitle}
          </Text>
        ) : null}

        <View style={styles.bottom}>
          <View style={styles.prices}>
            <Text style={styles.price}>{formatRupees(line.salePrice)}</Text>
            {percentOff > 0 ? (
              <>
                <Text style={styles.mrp}>{formatRupees(line.mrp)}</Text>
                <Text style={styles.off}>{percentOff}% off</Text>
              </>
            ) : null}
          </View>
          <QuantityStepper
            quantity={line.quantity}
            title={line.title}
            onChange={next => onChangeQuantity(line, next)}
            onRemove={() => onRemove(line)}
          />
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove ${line.title} from cart`}
        onPress={() => onRemove(line)}
        hitSlop={8}
        className="active:opacity-50"
        style={styles.remove}
      >
        <Trash2 size={17} color={colors.iconMuted} strokeWidth={2} absoluteStrokeWidth />
      </Pressable>

      {showDivider ? <View style={styles.divider} /> : null}
    </View>
  );
});

CartItemRow.displayName = 'CartItemRow';

// Design (row 350 × 108): photo 64 at (16, 18) with a 52 image; text from x 92, name
// 196 wide; stepper 34 tall ending 8 above the row's bottom; bin 28 at (308, 12).
const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingTop: 16,
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  thumb: {
    width: 64,
    height: 64,
    marginTop: 2,
    marginRight: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbImage: {
    width: 52,
    height: 52,
  },
  details: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    marginRight: 46,
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
  },
  pack: {
    marginTop: 3,
    marginRight: 46,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
  },
  bottom: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  prices: {
    flexShrink: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: 6,
  },
  price: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
  },
  mrp: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
    textDecorationLine: 'line-through',
  },
  off: {
    color: colors.textSuccess,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
  },
  remove: {
    position: 'absolute',
    top: 12,
    right: 14,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 0,
    height: 1,
    backgroundColor: colors.divider,
  },
});

import React, { memo } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';

import { ProductImageWithPlaceholder } from '@/components/ui';
import { Text } from '@/components/ui/Text';
import { MAX_CART_QUANTITY } from '@/features/cart/components/QuantityStepper';
import { useCartStore } from '@/features/cart/store/cart.store';
import { discountPercentOff, formatRupees } from '@/features/cart/utils/cartPricing';
import type { Product } from '@/features/product/types/product';
import { formatPackLabel } from '@/features/product/utils/packLabel';
import {
  getListingVariantId,
  getProductImageUrl,
  getProductPricing,
  isMedicineProduct,
  isProductInStock,
} from '@/features/product/utils/productDisplay';
import { colors } from '@/theme';

const TITLE_LINE_HEIGHT = 17;

type Props = {
  product: Product;
  width: number;
  onPress?: () => void;
};

/**
 * Penpot "Product · …" card from 09 – Category Products: photo with a "% OFF" badge,
 * name, pack, price with MRP, and ADD, which turns into a navy − / + stepper.
 */
export const StoreProductCard = memo(function StoreProductCard({
  product,
  width,
  onPress,
}: Props) {
  const pricing = getProductPricing(product);
  const variantId = getListingVariantId(product);
  const inStock = isProductInStock(product);
  const isRx = isMedicineProduct(product) && product.isPrescriptionRequired;
  const percentOff = pricing ? discountPercentOff(pricing.mrp, pricing.salePrice) : 0;
  const pack = formatPackLabel(product, variantId);
  const quantity = useCartStore(
    state =>
      state.items.find(
        item => item.productId === product.id && item.variantId === variantId,
      )?.quantity ?? 0,
  );
  // Two lines tall at the phone's text size, so prices line up across a row.
  const { fontScale } = useWindowDimensions();
  const titleHeight = Math.ceil(TITLE_LINE_HEIGHT * 2 * fontScale);

  const add = () => useCartStore.getState().addItem(product.id, variantId);
  const setQuantity = (next: number) =>
    useCartStore.getState().setQuantity(product.id, next, variantId);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={product.title}
      onPress={onPress}
      className="active:opacity-95"
      style={[styles.card, { width }]}
    >
      <View style={styles.imageArea}>
        <View style={styles.image}>
          <ProductImageWithPlaceholder uri={getProductImageUrl(product)} className="h-full w-full" />
        </View>
        {percentOff > 0 ? (
          <View style={styles.discount}>
            <Text style={styles.discountText}>{percentOff}% OFF</Text>
          </View>
        ) : null}
        {isRx ? (
          <View style={styles.rx}>
            <Text style={styles.rxText}>Rx</Text>
          </View>
        ) : null}
      </View>

      <Text style={[styles.title, { height: titleHeight }]} numberOfLines={2}>
        {product.title}
      </Text>
      <Text style={styles.pack} numberOfLines={1}>
        {pack ?? ' '}
      </Text>

      <View style={styles.prices}>
        {pricing ? <Text style={styles.price}>{formatRupees(pricing.salePrice)}</Text> : null}
        {pricing && percentOff > 0 ? (
          <Text style={styles.mrp}>{formatRupees(pricing.mrp)}</Text>
        ) : null}
      </View>

      {!inStock || !pricing ? (
        <View style={[styles.button, styles.unavailable]}>
          <Text style={styles.unavailableText}>OUT OF STOCK</Text>
        </View>
      ) : quantity > 0 ? (
        <View style={[styles.button, styles.stepper]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              quantity <= 1
                ? `Remove ${product.title} from cart`
                : `One less ${product.title}, ${quantity} in cart`
            }
            onPress={() => setQuantity(quantity - 1)}
            hitSlop={{ top: 6, bottom: 6, left: 6 }}
            className="active:opacity-60"
            style={styles.stepperButton}
          >
            <Minus size={14} color={colors.textInverse} strokeWidth={2.6} absoluteStrokeWidth />
          </Pressable>
          <Text style={styles.stepperCount}>{quantity}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`One more ${product.title}, ${quantity} in cart`}
            accessibilityState={{ disabled: quantity >= MAX_CART_QUANTITY }}
            disabled={quantity >= MAX_CART_QUANTITY}
            onPress={() => setQuantity(quantity + 1)}
            hitSlop={{ top: 6, bottom: 6, right: 6 }}
            className="active:opacity-60"
            style={[
              styles.stepperButton,
              quantity >= MAX_CART_QUANTITY && styles.stepperDisabled,
            ]}
          >
            <Plus size={14} color={colors.textInverse} strokeWidth={2.6} absoluteStrokeWidth />
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add ${product.title} to cart`}
          onPress={add}
          className="active:opacity-70"
          style={[styles.button, styles.add]}
        >
          <Plus size={14} color={colors.primary} strokeWidth={2.6} absoluteStrokeWidth />
          <Text style={styles.addText}>ADD</Text>
        </Pressable>
      )}
    </Pressable>
  );
});

StoreProductCard.displayName = 'StoreProductCard';

// Design (card 165 wide): image area 120 tall with a 96 photo; badge 12 in from the
// corner; name 10 under the photo; pack, price and a 34-tall button below.
const styles = StyleSheet.create({
  card: {
    padding: 6,
    paddingBottom: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  imageArea: {
    height: 120,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  image: {
    width: 96,
    height: 96,
  },
  discount: {
    position: 'absolute',
    top: 6,
    left: 6,
    height: 20,
    paddingHorizontal: 8,
    borderRadius: 10,
    justifyContent: 'center',
    backgroundColor: colors.textSuccess,
  },
  discountText: {
    color: colors.textInverse,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  rx: {
    position: 'absolute',
    top: 6,
    right: 6,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  rxText: {
    color: colors.textSecondary,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '800',
  },
  title: {
    marginTop: 10,
    marginHorizontal: 6,
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: TITLE_LINE_HEIGHT,
    fontWeight: '700',
  },
  pack: {
    marginTop: 6,
    marginHorizontal: 6,
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
  },
  prices: {
    marginTop: 8,
    marginHorizontal: 6,
    minHeight: 22,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  price: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
  },
  mrp: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
    textDecorationLine: 'line-through',
  },
  button: {
    height: 34,
    marginTop: 10,
    marginHorizontal: 6,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  add: {
    gap: 6,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  addText: {
    color: colors.primary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  stepper: {
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
  },
  stepperButton: {
    width: 40,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperDisabled: {
    opacity: 0.4,
  },
  stepperCount: {
    color: colors.textInverse,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
  },
  unavailable: {
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.backgroundSubtle,
  },
  unavailableText: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});

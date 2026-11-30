import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { Plus } from 'lucide-react-native';

import { ProductImageWithPlaceholder } from '@/components/ui';
import { Text } from '@/components/ui/Text';
import { useCartStore } from '@/features/cart/store/cart.store';
import type { Product } from '@/features/product/types/product';
import { formatPackLabel } from '@/features/product/utils/packLabel';
import {
  formatInr,
  getProductImageUrl,
  getProductPricing,
  isHealthcareProduct,
  isProductInStock,
} from '@/features/product/utils/productDisplay';
import { colors, palette } from '@/theme';

import type { OrderAgainProduct } from '../hooks/useOrderAgain';

/**
 * Card sizes from Penpot "Pillfly V1.0": `regular` is "Order again" on 06 – Search,
 * `compact` is "Buy again" on 07 – Cart · Empty.
 */
const SIZES = {
  regular: {
    width: 156,
    imageHeight: 96,
    imageSize: 80,
    smallText: 11.5,
    footerGap: 8,
    addSize: 34,
    bottomPadding: 12,
  },
  compact: {
    width: 150,
    imageHeight: 84,
    imageSize: 70,
    smallText: 11,
    footerGap: 6,
    addSize: 32,
    bottomPadding: 10,
  },
} as const;

export type OrderAgainCardSize = keyof typeof SIZES;

const TITLE_LINE_HEIGHT = 17;

function variantPricing(product: Product, variantId: string) {
  if (isHealthcareProduct(product)) {
    const variant = product.variants.find(item => item.id === variantId);
    if (variant) {
      return {
        mrp: variant.mrp,
        salePrice: variant.sellingPrice ?? variant.mrp,
      };
    }
  }
  return getProductPricing(product);
}

function variantImage(product: Product, variantId: string): string | undefined {
  if (isHealthcareProduct(product)) {
    return (
      product.variants.find(item => item.id === variantId)?.images[0]?.url ??
      getProductImageUrl(product)
    );
  }
  return getProductImageUrl(product);
}

function wholeRupees(amount: number): string {
  return formatInr(amount).replace(/\.00$/, '');
}

/** A product the customer bought before: photo, name, pack, price with MRP, and "+". */
function OrderAgainCard({
  product,
  variantId,
  size,
  onOpen,
}: OrderAgainProduct & { size: OrderAgainCardSize; onOpen: () => void }) {
  const s = SIZES[size];
  const quantity = useCartStore(
    state =>
      state.items.find(
        item => item.productId === product.id && item.variantId === variantId,
      )?.quantity ?? 0,
  );
  const pricing = variantPricing(product, variantId);
  const inStock = isProductInStock(product);
  const pack = inStock ? formatPackLabel(product, variantId) : 'Out of stock';
  // Two lines tall at the phone's text size, so pack lines line up across cards.
  const { fontScale } = useWindowDimensions();
  const titleHeight = Math.ceil(TITLE_LINE_HEIGHT * 2 * fontScale);
  const showMrp = pricing != null && pricing.mrp > pricing.salePrice;
  const smallText = { fontSize: s.smallText, lineHeight: 14 };

  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={product.title}
      className="active:opacity-90"
      style={[styles.card, { width: s.width, paddingBottom: s.bottomPadding }]}
    >
      <View style={[styles.imageArea, { height: s.imageHeight }]}>
        <View style={{ width: s.imageSize, height: s.imageSize }}>
          <ProductImageWithPlaceholder
            uri={variantImage(product, variantId)}
            className="h-full w-full"
          />
        </View>
      </View>
      <Text style={[styles.title, { height: titleHeight }]} numberOfLines={2}>
        {product.title}
      </Text>
      <Text
        style={[styles.pack, smallText, !inStock && styles.outOfStock]}
        numberOfLines={1}
      >
        {pack ?? ''}
      </Text>
      <View style={[styles.footer, { marginTop: s.footerGap }]}>
        <View style={styles.prices}>
          {pricing ? (
            <Text style={styles.price}>{wholeRupees(pricing.salePrice)}</Text>
          ) : null}
          {showMrp ? (
            <Text style={[styles.mrp, smallText]}>{wholeRupees(pricing.mrp)}</Text>
          ) : null}
        </View>
        <Pressable
          onPress={() => useCartStore.getState().addItem(product.id, variantId)}
          disabled={!inStock}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={
            quantity > 0
              ? `Add another ${product.title}, ${quantity} in cart`
              : `Add ${product.title} to cart`
          }
          className={inStock ? 'active:opacity-80' : undefined}
          style={[
            styles.add,
            { width: s.addSize, height: s.addSize },
            !inStock && styles.addDisabled,
          ]}
        >
          {quantity > 0 ? (
            <Text style={styles.addCount}>{quantity}</Text>
          ) : (
            <Plus size={16} color={colors.textInverse} strokeWidth={2.6} />
          )}
        </Pressable>
      </View>
    </Pressable>
  );
}

/**
 * Sideways row of products from past orders ("Order again" on Search, "Buy again" on the
 * empty cart). Bleeds to the screen edge across a 20-wide page gutter.
 */
export function OrderAgainRow({
  items,
  size = 'regular',
  onOpen,
}: {
  items: OrderAgainProduct[];
  size?: OrderAgainCardSize;
  onOpen: (product: Product) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      contentContainerStyle={styles.row}
    >
      {items.map(({ product, variantId }) => (
        <OrderAgainCard
          key={`${product.id}:${variantId}`}
          product={product}
          variantId={variantId}
          size={size}
          onOpen={() => onOpen(product)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroller: {
    marginHorizontal: -20,
  },
  row: {
    gap: 12,
    paddingHorizontal: 20,
  },
  card: {
    padding: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  imageArea: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.backgroundSubtle,
  },
  title: {
    marginTop: 8,
    marginHorizontal: 6,
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: TITLE_LINE_HEIGHT,
    fontWeight: '700',
  },
  pack: {
    marginTop: 2,
    marginHorizontal: 6,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  outOfStock: {
    color: colors.danger,
    fontWeight: '600',
  },
  footer: {
    marginHorizontal: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  prices: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  price: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
  },
  mrp: {
    color: colors.textMuted,
    fontWeight: '500',
    textDecorationLine: 'line-through',
  },
  add: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  addDisabled: {
    backgroundColor: palette.neutral[300],
  },
  addCount: {
    color: colors.textInverse,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: '800',
  },
});

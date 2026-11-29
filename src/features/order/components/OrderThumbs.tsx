import React from 'react';
import { StyleSheet, View } from 'react-native';

import { ProductImageWithPlaceholder } from '@/components/ui';
import { Text } from '@/components/ui/Text';
import { productService } from '@/features/product/services/product.service';
import {
  getProductImageUrl,
  isHealthcareProduct,
} from '@/features/product/utils/productDisplay';

import type { OrderItem } from '../types/order.types';

/** Product photo for an order line, once the catalog has loaded that product. */
export function orderItemImage(item: OrderItem): string | undefined {
  const product = productService.getProductById(item.productId);
  if (!product) {
    return undefined;
  }
  if (isHealthcareProduct(product)) {
    return (
      product.variants.find(variant => variant.id === item.variantId)?.images[0]
        ?.url ?? getProductImageUrl(product)
    );
  }
  return getProductImageUrl(product);
}

const THUMB_INSET = 5;
// Each stacked thumbnail starts this far right of the previous one (design: 36 → 62).
const STACK_OFFSET = 26;
const MAX_STACKED = 3;
const RING = 2;

/** White rounded square with the product photo (Penpot "Thumb · …"). */
export function OrderThumb({ item, size }: { item: OrderItem; size: number }) {
  const imageSize = size - THUMB_INSET * 2;
  return (
    <View style={[styles.thumb, { width: size, height: size }]}>
      <View style={{ width: imageSize, height: imageSize }}>
        <ProductImageWithPlaceholder
          uri={orderItemImage(item)}
          className="h-full w-full"
        />
      </View>
    </View>
  );
}

/** Overlapping thumbnails for the active card, with "+N" when there are more items. */
export function OrderThumbStack({
  items,
  size = 40,
}: {
  items: OrderItem[];
  size?: number;
}) {
  const shown = items.slice(0, MAX_STACKED);
  const extra = items.length - shown.length;
  // Later thumbnails get a white ring outside their edge, so pull them back by it too.
  const overlap = {
    marginLeft: STACK_OFFSET - size - RING,
    marginVertical: -RING,
  };

  return (
    <View style={[styles.stack, { height: size }]}>
      {shown.map((item, index) => (
        <View
          key={`${item.productId}:${item.variantId}`}
          style={index > 0 ? [styles.ring, overlap] : undefined}
        >
          <OrderThumb item={item} size={size} />
        </View>
      ))}
      {extra > 0 ? (
        <View style={[styles.ring, overlap]}>
          <View style={[styles.more, { width: size, height: size }]}>
            <Text style={styles.moreText}>+{extra}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6EDF1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  stack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // White ring where a thumbnail overlaps the one before it.
  ring: {
    borderRadius: 12 + RING,
    borderWidth: RING,
    borderColor: '#FFFFFF',
  },
  more: {
    borderRadius: 12,
    backgroundColor: '#D6E2EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: {
    color: '#215597',
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '800',
  },
});

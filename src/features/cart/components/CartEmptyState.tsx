import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Search, Upload } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';
import { OrderAgainRow } from '@/features/order/components/OrderAgainRow';
import { useOrderAgain } from '@/features/order/hooks/useOrderAgain';
import type { Product } from '@/features/product/types/product';
import { colors } from '@/theme';

const EMPTY_BAG = require('@/assets/brand/cart/empty-cart-bag.webp');

type Props = {
  onSearch: () => void;
  onUploadPrescription: () => void;
  onOpenProduct: (product: Product) => void;
  onViewAllOrders: () => void;
};

/**
 * Penpot "07 – Cart · Empty": winged bag, two ways to start, and "Buy again" with products
 * from past orders (hidden when signed out or nothing was ordered).
 */
export function CartEmptyState({
  onSearch,
  onUploadPrescription,
  onOpenProduct,
  onViewAllOrders,
}: Props) {
  const insets = useSafeAreaInsets();
  const buyAgain = useOrderAgain();

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.art}>
        <View style={styles.halo} />
        <Image
          source={EMPTY_BAG}
          style={styles.bag}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
      </View>

      <Text style={styles.title} accessibilityRole="header">
        Your cart is empty
      </Text>
      <Text style={styles.sub}>
        Add medicines and health essentials, or upload a prescription and we'll do the rest.
      </Text>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={onSearch}
          className="active:opacity-90"
          style={[styles.button, styles.primary]}
        >
          <Search size={18} color={colors.textInverse} strokeWidth={2.2} absoluteStrokeWidth />
          <Text style={[styles.buttonText, styles.primaryText]}>Search medicines</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onUploadPrescription}
          className="active:opacity-80"
          style={[styles.button, styles.outline]}
        >
          <Upload size={18} color={colors.primary} strokeWidth={2.2} absoluteStrokeWidth />
          <Text style={[styles.buttonText, styles.outlineText]}>Upload prescription</Text>
        </Pressable>
      </View>

      {buyAgain.length > 0 ? (
        <>
          <View style={styles.band} />
          <View style={styles.buyAgain}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                Buy again
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="View all orders"
                onPress={onViewAllOrders}
                hitSlop={10}
                className="active:opacity-60"
              >
                <Text style={styles.sectionLink}>View all</Text>
              </Pressable>
            </View>
            <OrderAgainRow items={buyAgain} size="compact" onOpen={onOpenProduct} />
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

// Design (390 wide, under the 108 header): bag 270 at y 20 over a 230 mint halo at y 42;
// title 12 below the art; buttons 300 × 52, 32 under the text, 12 apart; an 8-tall band
// 28 below; "Buy again" 18 under the band with cards 16 below.
const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  art: {
    height: 270,
    marginTop: 20,
    alignItems: 'center',
  },
  halo: {
    position: 'absolute',
    top: 22,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: colors.accentTint,
  },
  bag: {
    width: 270,
    height: 270,
  },
  title: {
    marginTop: 12,
    paddingHorizontal: 24,
    textAlign: 'center',
    color: colors.textPrimary,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sub: {
    marginTop: 9,
    marginHorizontal: 45,
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
  },
  actions: {
    marginTop: 32,
    marginHorizontal: 45,
    gap: 12,
  },
  button: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  outline: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  buttonText: {
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '700',
  },
  primaryText: {
    color: colors.textInverse,
  },
  outlineText: {
    color: colors.primary,
  },
  band: {
    marginTop: 28,
    height: 8,
    backgroundColor: colors.background,
  },
  buyAgain: {
    paddingTop: 18,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  sectionLink: {
    color: colors.primary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
});

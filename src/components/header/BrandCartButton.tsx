import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ShoppingCart } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import { HEADER_HIT_SLOP } from './appHeader.constants';
import { formatCartBadgeCount } from './header.utils';

export const BRAND_CART_SIZE = 44;

const BADGE_COLORS = ['#215597', '#56B0A2'];

type Props = {
  count: number;
  onPress: () => void;
};

/**
 * White round cart button with a blue-to-teal count badge, for brand-gradient headers
 * (Home, Account, Categories).
 */
export function BrandCartButton({ count, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={count > 0 ? `Cart, ${count} items` : 'Cart'}
      hitSlop={HEADER_HIT_SLOP}
      onPress={onPress}
      className="active:opacity-80"
      style={styles.hitArea}
    >
      <View style={styles.cart}>
        <ShoppingCart
          size={24}
          color="#10263B"
          strokeWidth={1.8}
          absoluteStrokeWidth
        />
      </View>
      {count > 0 ? (
        <LinearGradient
          colors={BADGE_COLORS}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={styles.badge}
        >
          <Text style={styles.badgeText}>{formatCartBadgeCount(count)}</Text>
        </LinearGradient>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hitArea: {
    width: BRAND_CART_SIZE,
    height: BRAND_CART_SIZE,
  },
  cart: {
    width: BRAND_CART_SIZE,
    height: BRAND_CART_SIZE,
    borderRadius: BRAND_CART_SIZE / 2,
    borderWidth: 1,
    borderColor: '#DDE8EA',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 3,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '700',
  },
});

import React, { useCallback, useMemo } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Camera, ChevronDown, Navigation, Search, ShoppingCart, Zap } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { isCustomerAddress, type AddressLabel } from '@/features/address/types/address.types';
import { useCartStore } from '@/features/cart';
import { HOME_DELIVERY_ETA, HOME_HEADER_COLORS } from '@/features/home/brand/homeBrand';
import { navigateToSharedRoute } from '@/navigation/navigateShared';

import { HEADER_HIT_SLOP, HOME_HEADER_SCROLL } from '@/components/header/appHeader.constants';
import type { HomeHeaderProps } from '@/components/header/appHeader.types';
import { formatCartBadgeCount } from '@/components/header/header.utils';
import { useStatusBarStyle } from '@/components/header/useStatusBarStyle';

// Penpot "01 – Home · Universal (Brand)": top row 16 + 44, search row 16 + 54 + 16.
const TOP_ROW_HEIGHT = 60;
const SEARCH_ROW_HEIGHT = 86;
const CART_SIZE = 44;
const CART_REVEAL_GAP = 12;
// Room around the revealed cart so its clip box doesn't cut off the badge,
// which sits 2px outside the cart's top-right corner.
const BADGE_BLEED = 4;

/** Header height below the status bar while expanded. */
export const HOME_HEADER_EXPANDED_HEIGHT = TOP_ROW_HEIGHT + SEARCH_ROW_HEIGHT;

/**
 * Where the page content starts below the status bar: 2 under the search field
 * (board y 176), tucked 14 into the bottom padding of the expanded header.
 */
export const HOME_CONTENT_TOP = HOME_HEADER_EXPANDED_HEIGHT - 14;

const ADDRESS_LABEL_TEXT: Record<AddressLabel, string> = {
  HOME: 'Home',
  WORK: 'Work',
  OTHER: 'Other',
};

function formatDeliveryAddress(address: unknown): string {
  if (!isCustomerAddress(address)) {
    return 'Select location';
  }

  const line =
    address.addressLine1.trim() ||
    [address.city, address.postalCode]
      .map((part) => part.trim())
      .filter(Boolean)
      .join(', ');
  const label = ADDRESS_LABEL_TEXT[address.label];

  return line ? `${label} · ${line}` : label;
}

/**
 * Home header. Floats over the page (the brand backdrop scrolls
 * underneath): transparent at rest, brand gradient once scrolled.
 */
export function HomeHeader({
  scrollY,
  insets,
  navigation,
  cartBadgeCount = 0,
  onPressLocation,
  onPressCamera,
}: HomeHeaderProps) {
  const colors = HOME_HEADER_COLORS;
  const deliveryAddress = useCartStore((state) => state.deliveryAddress);
  const addressText = useMemo(() => formatDeliveryAddress(deliveryAddress), [deliveryAddress]);

  const go = useCallback(
    (route: 'Search' | 'Cart') => {
      navigateToSharedRoute(navigation, route);
    },
    [navigation],
  );

  // Background is the dark brand gradient both at rest and scrolled.
  useStatusBarStyle('light-content');

  const backgroundOpacity = scrollY.interpolate({
    inputRange: [HOME_HEADER_SCROLL.collapseStart, HOME_HEADER_SCROLL.collapseEnd],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const topRowOpacity = scrollY.interpolate({
    inputRange: [0, 44],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const topRowHeight = scrollY.interpolate({
    inputRange: [0, 52],
    outputRange: [TOP_ROW_HEIGHT, 0],
    extrapolate: 'clamp',
  });
  const cartRevealOpacity = scrollY.interpolate({
    inputRange: [24, 64],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const cartRevealWidth = scrollY.interpolate({
    inputRange: [24, 64],
    outputRange: [0, CART_SIZE + BADGE_BLEED],
    extrapolate: 'clamp',
  });
  const cartRevealGap = scrollY.interpolate({
    inputRange: [24, 64],
    outputRange: [0, CART_REVEAL_GAP],
    extrapolate: 'clamp',
  });

  return (
    <View pointerEvents="box-none" style={[styles.container, { paddingTop: insets.top }]}>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { opacity: backgroundOpacity }]}
      >
        <LinearGradient
          colors={[...colors.solidGradient]}
          locations={[...colors.solidGradientLocations]}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View
        style={[styles.clip, { opacity: topRowOpacity, maxHeight: topRowHeight }]}
      >
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delivering to ${addressText}. Change delivery address`}
            onPress={onPressLocation}
            disabled={!onPressLocation}
            className="active:opacity-80"
            style={styles.location}
          >
            <View style={styles.deliveringRow}>
              <Navigation
                size={14}
                color={colors.text}
                fill={colors.text}
                strokeWidth={1.8}
                absoluteStrokeWidth
              />
              <Text style={[styles.deliveringText, { color: colors.textMuted }]}>
                Delivering to
              </Text>
            </View>
            <View style={styles.addressRow}>
              <Text style={[styles.addressText, { color: colors.text }]} numberOfLines={1}>
                {addressText}
              </Text>
              <ChevronDown size={18} color={colors.text} strokeWidth={1.8} absoluteStrokeWidth />
            </View>
          </Pressable>

          <View
            accessible
            accessibilityLabel={`Delivery in ${HOME_DELIVERY_ETA}`}
            style={[styles.etaChip, { backgroundColor: colors.chipBackground }]}
          >
            <Zap
              size={13}
              color={colors.text}
              fill={colors.text}
              strokeWidth={1.8}
              absoluteStrokeWidth
            />
            <Text style={[styles.etaText, { color: colors.text }]}>{HOME_DELIVERY_ETA}</Text>
          </View>

          <CartButton colors={colors} count={cartBadgeCount} onPress={() => go('Cart')} />
        </View>
      </Animated.View>

      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchField,
            {
              backgroundColor: colors.searchBackground,
              borderColor: colors.searchBorder,
              boxShadow: colors.searchShadow,
            },
          ]}
        >
          <Pressable
            accessibilityRole="search"
            accessibilityLabel="Search for medicines"
            onPress={() => go('Search')}
            className="active:opacity-80"
            style={styles.searchPressable}
          >
            <Search size={24} color={colors.searchIcon} strokeWidth={1.8} absoluteStrokeWidth />
            <Text
              style={[styles.searchPlaceholder, { color: colors.searchPlaceholder }]}
              numberOfLines={1}
            >
              Search for medicines
            </Text>
          </Pressable>
          <View style={[styles.searchDivider, { backgroundColor: colors.searchDivider }]} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Take a photo of your prescription"
            hitSlop={HEADER_HIT_SLOP}
            onPress={onPressCamera}
            disabled={!onPressCamera}
            className="active:opacity-80"
            style={styles.cameraButton}
          >
            <Camera size={24} color={colors.searchIcon} strokeWidth={1.8} absoluteStrokeWidth />
          </Pressable>
        </View>

        <Animated.View
          style={[
            styles.cartReveal,
            { opacity: cartRevealOpacity, width: cartRevealWidth, marginLeft: cartRevealGap },
          ]}
        >
          <CartButton colors={colors} count={cartBadgeCount} onPress={() => go('Cart')} />
        </Animated.View>
      </View>
    </View>
  );
}

function CartButton({
  colors,
  count,
  onPress,
}: {
  colors: typeof HOME_HEADER_COLORS;
  count: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={count > 0 ? `Cart, ${count} items` : 'Cart'}
      hitSlop={HEADER_HIT_SLOP}
      onPress={onPress}
      className="active:opacity-80"
      style={styles.cartHitArea}
    >
      <View
        style={[
          styles.cart,
          { backgroundColor: colors.cartBackground, borderColor: colors.cartBorder },
        ]}
      >
        <ShoppingCart size={24} color={colors.cartIcon} strokeWidth={1.8} absoluteStrokeWidth />
      </View>
      {count > 0 ? (
        <LinearGradient
          colors={[...colors.badgeColors]}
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
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  clip: {
    overflow: 'hidden',
  },
  cartReveal: {
    overflow: 'hidden',
    // Clip box reaches BADGE_BLEED past the cart's top and right; the negative
    // margins keep the cart itself exactly where it was.
    paddingTop: BADGE_BLEED,
    paddingRight: BADGE_BLEED,
    marginTop: -BADGE_BLEED,
    marginRight: -BADGE_BLEED,
  },
  topRow: {
    height: TOP_ROW_HEIGHT,
    paddingTop: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    // Explicit grow/shrink/basis: lets a long address shrink (and truncate)
    // instead of pushing the delivery chip and cart off-screen.
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    marginRight: 8,
    justifyContent: 'center',
  },
  deliveringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  deliveringText: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
  },
  addressRow: {
    marginTop: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  addressText: {
    flexShrink: 1,
    minWidth: 0,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '700',
  },
  etaChip: {
    height: 25,
    paddingLeft: 8,
    paddingRight: 10,
    marginRight: 8,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  etaText: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
  },
  cartHitArea: {
    width: CART_SIZE,
    height: CART_SIZE,
  },
  cart: {
    width: CART_SIZE,
    height: CART_SIZE,
    borderRadius: CART_SIZE / 2,
    borderWidth: 1,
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
  searchRow: {
    height: SEARCH_ROW_HEIGHT,
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchField: {
    flex: 1,
    height: 54,
    borderRadius: 18,
    borderWidth: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    // Camera icon sits 16 from the field's right edge.
    paddingRight: 16,
  },
  searchPressable: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 15,
    lineHeight: 18,
  },
  searchDivider: {
    width: 1,
    height: 22,
    marginHorizontal: 12,
  },
  cameraButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

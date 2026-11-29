import React, { type ReactNode } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';

import { BRAND_CART_SIZE, BrandCartButton } from './BrandCartButton';

/** Brand gradient, bottom-left to top-right; shared with the status bar strip. */
export const BRAND_HEADER_GRADIENT = {
  colors: ['#215597', '#2F6B99', '#458F9E', '#56B0A2'],
  locations: [0, 0.4, 0.72, 1],
  start: { x: 0, y: 1 },
  end: { x: 1, y: 0 },
};
const WATERMARK = require('@/assets/brand/pillfly-logo-blue.png');
const DESIGN_WIDTH = 390;
const DESIGN_STATUS_BAR = 44;

type Props = {
  title: string;
  cartCount: number;
  onPressCart: () => void;
  /** Shows a frosted search button before the cart when set. */
  onPressSearch?: () => void;
  /** Shown under the title row, inside the gradient (profile row, search field). */
  children?: ReactNode;
  onLayout?: (event: LayoutChangeEvent) => void;
};

/**
 * Brand-gradient page header from the Penpot "03 – Account" / "04 – Categories" boards:
 * white title, frosted search and white cart buttons, and the screen's own content
 * below, on a gradient with a faint logo watermark and rounded bottom corners.
 * It scrolls with the page; pair it with `useBrandHeaderScroll` for the status bar.
 */
export function BrandHeader({
  title,
  cartCount,
  onPressCart,
  onPressSearch,
  children,
  onLayout,
}: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scale = width / DESIGN_WIDTH;
  // Lines the watermark up below the status bar on any device, as on Home.
  const shift = insets.top - DESIGN_STATUS_BAR * scale;

  return (
    <View
      style={[styles.header, { paddingTop: insets.top + 16 }]}
      onLayout={onLayout}
    >
      <LinearGradient
        colors={BRAND_HEADER_GRADIENT.colors}
        locations={BRAND_HEADER_GRADIENT.locations}
        start={BRAND_HEADER_GRADIENT.start}
        end={BRAND_HEADER_GRADIENT.end}
        style={StyleSheet.absoluteFill}
      />
      <Image
        source={WATERMARK}
        resizeMode="contain"
        accessible={false}
        style={[
          styles.watermark,
          {
            left: 226 * scale,
            top: -34 * scale + shift,
            width: 196 * scale,
            height: 220 * scale,
          },
        ]}
      />

      <View style={styles.row}>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.actions}>
          {onPressSearch ? (
            <Pressable
              onPress={onPressSearch}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Search"
              className="active:opacity-70"
              style={styles.search}
            >
              <Search size={20} color="#FFFFFF" strokeWidth={2.2} />
            </Pressable>
          ) : null}
          <BrandCartButton count={cartCount} onPress={onPressCart} />
        </View>
      </View>

      {children}
    </View>
  );
}

// Design: buttons 44 at y 60 (status bar 44), search at x 270, cart at x 326; rounded
// 24 at the bottom.
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  watermark: {
    position: 'absolute',
    opacity: 0.14,
  },
  row: {
    height: BRAND_CART_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flexShrink: 1,
    marginRight: 12,
    color: '#FFFFFF',
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  search: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

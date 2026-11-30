import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowLeft, Heart, Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HEADER_HIT_SLOP } from '@/components/header/appHeader.constants';
import { useStatusBarStyle } from '@/components/header/useStatusBarStyle';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

/** Wishlist isn't built yet, so the heart from the design stays hidden. */
const SHOW_CART_SAVE_FOR_LATER = false;

type Props = {
  /** "3 items · 4 units" under the title; leave out for the empty cart. */
  subtitle?: string;
  onPressBack: () => void;
  onPressSearch: () => void;
  onPressSaveForLater?: () => void;
};

/** Penpot "07 – Cart" header: back, "My Cart" with a count line, search (and heart). */
export function CartHeader({
  subtitle,
  onPressBack,
  onPressSearch,
  onPressSaveForLater,
}: Props) {
  const insets = useSafeAreaInsets();
  useStatusBarStyle('dark-content');

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={HEADER_HIT_SLOP}
        onPress={onPressBack}
        className="active:opacity-60"
        style={styles.back}
      >
        <ArrowLeft size={22} color={colors.icon} strokeWidth={2.2} absoluteStrokeWidth />
      </Pressable>

      <View style={styles.titles}>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
          My Cart
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Search"
        hitSlop={HEADER_HIT_SLOP}
        onPress={onPressSearch}
        className="active:opacity-60"
        style={styles.action}
      >
        <Search size={22} color={colors.icon} strokeWidth={2.1} absoluteStrokeWidth />
      </Pressable>
      {SHOW_CART_SAVE_FOR_LATER ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Saved for later"
          hitSlop={HEADER_HIT_SLOP}
          onPress={onPressSaveForLater}
          className="active:opacity-60"
          style={styles.action}
        >
          <Heart size={22} color={colors.icon} strokeWidth={2.1} absoluteStrokeWidth />
        </Pressable>
      ) : null}
    </View>
  );
}

// Design: 64 tall under the status bar; back box 40 at x 10, titles at x 56, 22 icons
// 22 apart ending 22 from the right edge.
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
    paddingRight: 11,
    paddingBottom: 0,
    minHeight: 64,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  back: {
    width: 40,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: {
    flex: 1,
    marginLeft: 6,
    marginRight: 8,
    justifyContent: 'center',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 2,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
  },
  action: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

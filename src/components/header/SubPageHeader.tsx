import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowLeft, Search, ShoppingCart } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

import { HEADER_HIT_SLOP } from './appHeader.constants';
import { formatCartBadgeCount } from './header.utils';
import { useStatusBarStyle } from './useStatusBarStyle';

type Props = {
  title: string;
  /** Count line under the title ("3 items · 4 units", "24 products"). */
  subtitle?: string;
  onPressBack: () => void;
  /** Icons on the right, e.g. `HeaderIconButton`s. */
  actions?: ReactNode;
};

/**
 * White page header from the Penpot cart and listing boards: back, a 20/800 title with an
 * optional count line, and icons on the right.
 */
export function SubPageHeader({ title, subtitle, onPressBack, actions }: Props) {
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
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {actions}
    </View>
  );
}

/** A 44 × 44 tap target around a 22 header icon. */
export function HeaderIconButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={HEADER_HIT_SLOP}
      onPress={onPress}
      className="active:opacity-60"
      style={styles.action}
    >
      {children}
    </Pressable>
  );
}

export function HeaderSearchButton({ onPress }: { onPress: () => void }) {
  return (
    <HeaderIconButton label="Search" onPress={onPress}>
      <Search size={22} color={colors.icon} strokeWidth={2.1} absoluteStrokeWidth />
    </HeaderIconButton>
  );
}

/** Cart icon with the teal count badge from "09 – Category Products". */
export function HeaderCartButton({ count, onPress }: { count: number; onPress: () => void }) {
  return (
    <HeaderIconButton
      label={count > 0 ? `Cart, ${count} in cart` : 'Cart'}
      onPress={onPress}
    >
      <ShoppingCart size={22} color={colors.icon} strokeWidth={2.1} absoluteStrokeWidth />
      {count > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText} numberOfLines={1}>
            {formatCartBadgeCount(count)}
          </Text>
        </View>
      ) : null}
    </HeaderIconButton>
  );
}

// Design: 64 tall under the status bar; back box 40 at x 10, titles at x 56, 22 icons
// 22 apart ending 22 from the right edge.
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingLeft: 10,
    paddingRight: 11,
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
  // Design: 17 round, 2 white ring, top-right of the cart icon.
  badge: {
    position: 'absolute',
    top: 4,
    left: 24,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 3,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  badgeText: {
    color: colors.textInverse,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '800',
  },
});

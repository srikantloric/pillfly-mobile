import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MapPin, ShoppingBag, Users, type LucideIcon } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import { ACCOUNT_COLORS } from '../account.theme';

export type AccountShortcut = {
  key: string;
  label: string;
  subtitle: string;
  Icon: LucideIcon;
  iconColor: string;
  background: string;
  /** Teal count dot in the top-right corner; hidden when 0 or missing. */
  count?: number;
  onPress: () => void;
};

export const ACCOUNT_SHORTCUT_STYLE = {
  orders: { Icon: ShoppingBag, iconColor: ACCOUNT_COLORS.brandBlue, background: ACCOUNT_COLORS.tileOrders },
  patients: { Icon: Users, iconColor: ACCOUNT_COLORS.green, background: ACCOUNT_COLORS.tilePatients },
  addresses: { Icon: MapPin, iconColor: ACCOUNT_COLORS.linkBlue, background: ACCOUNT_COLORS.tileAddresses },
} as const;

/** Penpot "Tile · My Orders / Patients / Addresses": three soft-coloured shortcuts. */
export function AccountShortcutTiles({ items }: { items: AccountShortcut[] }) {
  return (
    <View style={styles.row}>
      {items.map(({ key, label, subtitle, Icon, iconColor, background, count, onPress }) => (
        <Pressable
          key={key}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${subtitle}`}
          className="active:opacity-75"
          style={[styles.tile, { backgroundColor: background }]}
        >
          <Icon size={26} color={iconColor} strokeWidth={2} />
          {count ? (
            <View style={styles.dot}>
              <Text style={styles.dotText}>{count > 9 ? '9+' : count}</Text>
            </View>
          ) : null}
          {/* Tiles are narrow: with large system text, shrink a little rather than cut off. */}
          <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
            {label}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
            {subtitle}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

// Design (tile 108 × 104, 13 apart): icon at 16,16; dot at 76,16; label at y 56; sub at y 77.
const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 13,
  },
  tile: {
    flex: 1,
    minHeight: 104,
    paddingTop: 16,
    paddingLeft: 16,
    paddingRight: 8,
    paddingBottom: 14,
    borderRadius: 18,
  },
  dot: {
    position: 'absolute',
    top: 16,
    right: 14,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ACCOUNT_COLORS.brandTeal,
  },
  dotText: {
    color: ACCOUNT_COLORS.white,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '800',
  },
  label: {
    marginTop: 14,
    color: ACCOUNT_COLORS.ink,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 4,
    color: ACCOUNT_COLORS.muted,
    fontSize: 11.5,
    lineHeight: 14,
    fontWeight: '500',
  },
});

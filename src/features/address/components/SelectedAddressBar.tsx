import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MapPin } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

import type { CustomerAddress } from '../types/address.types';
import { addressLabelText, addressSummaryLine } from '../utils/addressSelection';

type Props = {
  address: CustomerAddress;
  onPressChange: () => void;
};

/** Penpot "07 – Cart" footer address row: pin, "Deliver to Home", the address, Change. */
export function SelectedAddressBar({ address, onPressChange }: Props) {
  const line = [addressSummaryLine(address), address.postalCode]
    .filter(Boolean)
    .join(' ');

  return (
    <View style={styles.bar}>
      <View style={styles.icon}>
        <MapPin size={17} color={colors.primary} strokeWidth={2.2} absoluteStrokeWidth />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title} numberOfLines={1}>
          Deliver to {addressLabelText(address.label)}
        </Text>
        <Text style={styles.address} numberOfLines={1}>
          {line}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Change delivery address"
        onPress={onPressChange}
        hitSlop={10}
        className="active:opacity-60"
      >
        <Text style={styles.change}>Change</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    backgroundColor: colors.surface,
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryTint,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    marginLeft: 10,
    marginRight: 12,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '800',
  },
  address: {
    marginTop: 4,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
  },
  change: {
    color: colors.primary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
});

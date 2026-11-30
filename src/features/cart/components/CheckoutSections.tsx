import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MapPin, Zap } from 'lucide-react-native';

import { ProductImageWithPlaceholder } from '@/components/ui';
import { Text } from '@/components/ui/Text';
import type { CustomerAddress } from '@/features/address/types/address.types';
import {
  addressLabelText,
  addressSummaryLine,
} from '@/features/address/utils/addressSelection';
import { HOME_DELIVERY_ETA } from '@/features/home/brand/homeBrand';
import { colors } from '@/theme';

import type { ResolvedCartLine } from '../types/cart.types';
import { formatRupees } from '../utils/cartPricing';

/** "Delivery", "Items (3)" … with an optional link on the right. */
export function CheckoutSectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {action && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          hitSlop={10}
          className="active:opacity-60"
        >
          <Text style={styles.sectionLink}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * Penpot "Delivery Card": the chosen address and the express ETA. Without an address it
 * asks for one instead.
 */
export function DeliveryAddressCard({ address }: { address: CustomerAddress | null }) {
  const line = address
    ? [addressSummaryLine(address), address.postalCode].filter(Boolean).join(' ')
    : 'Choose where we should deliver before you pay.';

  return (
    <View style={styles.card}>
      <View style={styles.addressRow}>
        <View style={styles.addressIcon}>
          <MapPin size={20} color={colors.primary} strokeWidth={2} absoluteStrokeWidth />
        </View>
        <View style={styles.addressCopy}>
          <Text style={styles.addressLabel} numberOfLines={1}>
            {address ? addressLabelText(address.label) : 'Add a delivery address'}
          </Text>
          <Text style={styles.addressLine} numberOfLines={2}>
            {line}
          </Text>
        </View>
      </View>
      {address ? (
        <>
          <View style={styles.cardDivider} />
          <View style={styles.eta}>
            <Zap size={15} color={colors.accent} strokeWidth={2.4} absoluteStrokeWidth />
            <Text style={styles.etaText} numberOfLines={1}>
              Arrives today in {HOME_DELIVERY_ETA}
              <Text style={styles.etaMuted}> · Express delivery</Text>
            </Text>
          </View>
        </>
      ) : null}
    </View>
  );
}

/** Penpot "Items Card": photo, name, "Qty 2 · Strip of 15", and the line total. */
export function CheckoutItemsCard({ lines }: { lines: ResolvedCartLine[] }) {
  return (
    <View style={styles.card}>
      {lines.map((line, index) => (
        <View key={`${line.productId}:${line.variantId ?? ''}`} style={styles.item}>
          <View style={styles.thumb}>
            <View style={styles.thumbImage}>
              <ProductImageWithPlaceholder uri={line.imageUrl} className="h-full w-full" />
            </View>
          </View>
          <View style={styles.itemCopy}>
            <Text style={styles.itemTitle} numberOfLines={1}>
              {line.title}
            </Text>
            <Text style={styles.itemMeta} numberOfLines={1}>
              {[`Qty ${line.quantity}`, line.subtitle].filter(Boolean).join(' · ')}
            </Text>
          </View>
          <Text style={styles.itemPrice}>{formatRupees(line.lineTotal)}</Text>
          {index < lines.length - 1 ? <View style={styles.itemDivider} /> : null}
        </View>
      ))}
    </View>
  );
}

// Design "08 – Checkout": section title 15/800 with the card 12 below; cards inset 14.
const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  sectionLink: {
    color: colors.primary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  addressRow: {
    flexDirection: 'row',
    padding: 13,
    paddingRight: 21,
  },
  addressIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryTint,
  },
  addressCopy: {
    flex: 1,
    marginLeft: 12,
  },
  addressLabel: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
  },
  addressLine: {
    marginTop: 4,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
  },
  cardDivider: {
    height: 1,
    marginHorizontal: 13,
    backgroundColor: colors.divider,
  },
  eta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 10,
    paddingBottom: 12,
    paddingHorizontal: 13,
  },
  etaText: {
    flexShrink: 1,
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  etaMuted: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  item: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 13,
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbImage: {
    width: 36,
    height: 36,
  },
  itemCopy: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  itemTitle: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  itemMeta: {
    marginTop: 5,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
  },
  itemPrice: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: '800',
  },
  itemDivider: {
    position: 'absolute',
    left: 69,
    right: 13,
    bottom: 0,
    height: 1,
    backgroundColor: colors.divider,
  },
});

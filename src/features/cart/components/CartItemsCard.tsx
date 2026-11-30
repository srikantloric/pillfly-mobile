import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Plus } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

import type { ResolvedCartLine } from '../types/cart.types';
import { CartItemRow } from './CartItemRow';

type Props = {
  lines: ResolvedCartLine[];
  onAddMore: () => void;
  onRemove: (line: ResolvedCartLine) => void;
  onChangeQuantity: (line: ResolvedCartLine, quantity: number) => void;
};

/** Penpot "Items" card: "Items (3)" with "+ Add more", then one row per product. */
export function CartItemsCard({ lines, onAddMore, onRemove, onChangeQuantity }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Items ({lines.length})
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add more items"
          onPress={onAddMore}
          hitSlop={10}
          className="active:opacity-60"
          style={styles.addMore}
        >
          <Plus size={14} color={colors.primary} strokeWidth={2.6} absoluteStrokeWidth />
          <Text style={styles.addMoreText}>Add more</Text>
        </Pressable>
      </View>

      {lines.map((line, index) => (
        <CartItemRow
          key={`${line.productId}:${line.variantId ?? ''}`}
          line={line}
          showDivider={index < lines.length - 1}
          onRemove={onRemove}
          onChangeQuantity={onChangeQuantity}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  header: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
  },
  addMore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addMoreText: {
    color: colors.primary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
});

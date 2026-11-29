import React from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Text } from '@/components/ui/Text';

import {
  ORDER_FILTERS,
  orderFilterLabel,
  type OrderFilter,
} from '../utils/orderList';

type Props = {
  value: OrderFilter;
  onChange: (filter: OrderFilter) => void;
  activeCount: number;
};

/** Penpot "Filter Chips" on the gradient header: white when selected, frosted otherwise. */
export function OrderFilterChips({ value, onChange, activeCount }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      contentContainerStyle={styles.row}
      accessibilityRole="tablist"
    >
      {ORDER_FILTERS.map(filter => {
        const selected = filter.key === value;
        return (
          <Pressable
            key={filter.key}
            onPress={() => onChange(filter.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            className="active:opacity-80"
            style={[
              styles.chip,
              selected ? styles.chipSelected : styles.chipIdle,
            ]}
          >
            <Text
              style={[
                styles.label,
                selected ? styles.labelSelected : styles.labelIdle,
              ]}
            >
              {orderFilterLabel(filter, activeCount)}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// Design: chips 36 tall, 16 padding, 8 apart, scrolling off the right edge.
const styles = StyleSheet.create({
  // Bleeds to the screen edges so the chips scroll under the header's side padding.
  scroller: {
    marginHorizontal: -20,
  },
  row: {
    gap: 8,
    paddingHorizontal: 20,
  },
  chip: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 18,
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: '#FFFFFF',
  },
  chipIdle: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  label: {
    fontSize: 13,
    lineHeight: 16,
  },
  labelSelected: {
    color: '#215597',
    fontWeight: '700',
  },
  labelIdle: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

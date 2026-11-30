import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

/** Most of one item a customer can add from the cart. */
export const MAX_CART_QUANTITY = 10;

type Props = {
  quantity: number;
  /** Product name, for screen readers. */
  title: string;
  onChange: (next: number) => void;
  /** "−" at 1 takes the item out of the cart. */
  onRemove: () => void;
  max?: number;
};

/** Penpot "Qty Stepper": a navy outlined pill with − count +. */
export function QuantityStepper({
  quantity,
  title,
  onChange,
  onRemove,
  max = MAX_CART_QUANTITY,
}: Props) {
  const atMax = quantity >= max;
  const removes = quantity <= 1;

  return (
    <View style={styles.stepper}>
      <Pressable
        onPress={() => (removes ? onRemove() : onChange(quantity - 1))}
        hitSlop={{ top: 6, bottom: 6, left: 6 }}
        accessibilityRole="button"
        accessibilityLabel={
          removes ? `Remove ${title} from cart` : `One less ${title}, ${quantity} in cart`
        }
        className="active:opacity-50"
        style={styles.button}
      >
        <Minus size={14} color={colors.primary} strokeWidth={2.6} absoluteStrokeWidth />
      </Pressable>
      <Text style={styles.count}>{quantity}</Text>
      <Pressable
        onPress={() => onChange(quantity + 1)}
        disabled={atMax}
        hitSlop={{ top: 6, bottom: 6, right: 6 }}
        accessibilityRole="button"
        accessibilityLabel={`One more ${title}, ${quantity} in cart`}
        accessibilityState={{ disabled: atMax }}
        className={atMax ? undefined : 'active:opacity-50'}
        style={[styles.button, atMax && styles.disabled]}
      >
        <Plus size={14} color={colors.primary} strokeWidth={2.6} absoluteStrokeWidth />
      </Pressable>
    </View>
  );
}

// Design: 92 × 34, 1.5 navy border; icons 12 in from each end, count 28 wide.
const styles = StyleSheet.create({
  stepper: {
    width: 92,
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  button: {
    width: 30.5,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.35,
  },
  count: {
    width: 28,
    textAlign: 'center',
    color: colors.primary,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
  },
});

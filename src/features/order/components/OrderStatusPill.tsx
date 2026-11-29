import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  CircleCheck,
  CircleX,
  Clock,
  CreditCard,
  Package,
  Truck,
  Undo2,
  type LucideIcon,
} from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import type { OrderStatus } from '../types/order.types';
import { formatOrderStatusLabel } from '../utils/orderDisplay';

type Tone = {
  Icon: LucideIcon;
  color: string;
  background: string;
  label?: string;
};

const BLUE: Omit<Tone, 'Icon'> = { color: '#215597', background: '#EAF0F8' };
const REFUND: Omit<Tone, 'Icon'> = { color: '#2F6B99', background: '#E7EEF5' };

const TONES: Record<OrderStatus, Tone> = {
  PAYMENT_PENDING: {
    Icon: Clock,
    color: '#A15C00',
    background: '#FFF3E0',
    label: 'Payment pending',
  },
  PAYMENT_PROCESSING: {
    Icon: Clock,
    color: '#A15C00',
    background: '#FFF3E0',
    label: 'Payment processing',
  },
  PAID: { Icon: CreditCard, ...BLUE },
  CONFIRMED: { Icon: CircleCheck, ...BLUE },
  PROCESSING: { Icon: Package, ...BLUE },
  SHIPPED: { Icon: Truck, ...BLUE },
  DELIVERED: { Icon: CircleCheck, color: '#1F7F6E', background: '#E4F4F0' },
  CANCELLED: { Icon: CircleX, color: '#D64545', background: '#FDECEC' },
  REFUND_PENDING: { Icon: Undo2, ...REFUND, label: 'Refund pending' },
  REFUNDED: { Icon: Undo2, ...REFUND },
};

/** Penpot "Status · …": coloured pill with an icon and the order status. */
export function OrderStatusPill({ status }: { status: OrderStatus }) {
  const { Icon, color, background, label } = TONES[status] ?? {
    Icon: Package,
    ...BLUE,
  };

  return (
    <View style={[styles.pill, { backgroundColor: background }]}>
      <Icon size={13} color={color} strokeWidth={2.4} />
      <Text style={[styles.label, { color }]} numberOfLines={1}>
        {label ?? formatOrderStatusLabel(status)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingLeft: 8,
    paddingRight: 10,
    borderRadius: 12,
  },
  label: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
  },
});

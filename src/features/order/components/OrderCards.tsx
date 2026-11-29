import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  ArrowRight,
  ChevronRight,
  RotateCw,
  Wallet,
} from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import type { CustomerOrder } from '../types/order.types';
import { canReorderOrder, formatOrderDate } from '../utils/orderDisplay';
import {
  activeOrderHeadline,
  activeOrderMeta,
  formatOrderTotal,
  formatShortOrderId,
  orderTitle,
  pastOrderMeta,
  refundNote,
} from '../utils/orderList';
import { OrderProgress } from './OrderProgress';
import { OrderStatusPill } from './OrderStatusPill';
import { OrderThumb, OrderThumbStack } from './OrderThumbs';

const INK = '#10263B';
const MUTED = '#6E7F8D';
const BLUE = '#215597';

/** Penpot "Order · Active": light blue card with the tracker and "Track order". */
export function ActiveOrderCard({
  order,
  onOpen,
}: {
  order: CustomerOrder;
  onOpen: () => void;
}) {
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityHint="Opens the order details"
      className="active:opacity-90"
      style={styles.activeCard}
    >
      <View style={styles.topRow}>
        <OrderStatusPill status={order.status} />
        <Text style={styles.topMeta}>{formatShortOrderId(order.id)}</Text>
      </View>
      <Text style={styles.headline} numberOfLines={1}>
        {activeOrderHeadline(order.status)}
      </Text>
      <Text style={styles.activeMeta} numberOfLines={1}>
        {activeOrderMeta(order)}
      </Text>

      <View style={styles.progress}>
        <OrderProgress status={order.status} />
      </View>

      <View style={[styles.divider, styles.activeDivider]} />
      <View style={styles.activeFooter}>
        <OrderThumbStack items={order.items} />
        <Pressable
          onPress={onOpen}
          accessibilityRole="button"
          accessibilityLabel="Track order"
          className="active:opacity-80"
          style={styles.track}
        >
          <Text style={styles.trackText}>Track order</Text>
          <ArrowRight size={14} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>
      </View>
    </Pressable>
  );
}

type PastProps = {
  order: CustomerOrder;
  onOpen: () => void;
  onReorder: () => void;
  reorderDisabled: boolean;
  reordering: boolean;
};

/** Penpot "Order · Cancelled / Refunded / Delivered": white card with Details and Reorder. */
export function PastOrderCard({
  order,
  onOpen,
  onReorder,
  reorderDisabled,
  reordering,
}: PastProps) {
  const note = refundNote(order);
  const first = order.items[0];

  return (
    <View style={styles.pastCard}>
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityHint="Opens the order details"
        className="active:opacity-80"
      >
        <View style={styles.topRow}>
          <OrderStatusPill status={order.status} />
          <Text style={styles.topMeta}>{formatOrderDate(order.createdAt)}</Text>
        </View>

        <View style={styles.itemRow}>
          {first ? <OrderThumb item={first} size={52} /> : null}
          <View style={styles.itemText}>
            <Text style={styles.itemTitle} numberOfLines={2}>
              {orderTitle(order)}
            </Text>
            <Text style={styles.itemMeta} numberOfLines={1}>
              {pastOrderMeta(order)}
            </Text>
          </View>
          <Text style={styles.total}>{formatOrderTotal(order)}</Text>
        </View>

        {note ? (
          <View style={styles.note}>
            <Wallet size={14} color="#2F6B99" strokeWidth={2.2} />
            <Text style={styles.noteText} numberOfLines={2}>
              {note}
            </Text>
          </View>
        ) : null}
      </Pressable>

      <View style={[styles.divider, styles.pastDivider]} />
      <View style={styles.pastFooter}>
        <Text style={styles.orderId} numberOfLines={1}>
          {formatShortOrderId(order.id)}
        </Text>
        <Pressable
          onPress={onOpen}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Order details"
          className="active:opacity-60"
          style={styles.details}
        >
          <Text style={styles.detailsText}>Details</Text>
          <ChevronRight size={14} color={MUTED} strokeWidth={2.4} />
        </Pressable>
        {canReorderOrder(order.status) ? (
          <Pressable
            onPress={onReorder}
            disabled={reorderDisabled}
            accessibilityRole="button"
            accessibilityLabel={`Reorder ${orderTitle(order)}`}
            accessibilityState={{ disabled: reorderDisabled, busy: reordering }}
            className={reorderDisabled ? undefined : 'active:opacity-75'}
            style={[
              styles.reorder,
              reorderDisabled && !reordering && styles.reorderDisabled,
            ]}
          >
            <RotateCw size={14} color={BLUE} strokeWidth={2.4} />
            <Text style={styles.reorderText}>
              {reordering ? 'Checking…' : 'Reorder'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// Design (card 350 wide, 16 padding): pill row, then headline 12 below (active) or the
// item row 14 below (past); footer under a rule.
const styles = StyleSheet.create({
  activeCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#EAF0F8',
  },
  pastCard: {
    padding: 16,
    paddingBottom: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6EDF1',
    backgroundColor: '#FFFFFF',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  topMeta: {
    flexShrink: 1,
    color: MUTED,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '600',
    textAlign: 'right',
  },
  headline: {
    marginTop: 12,
    color: INK,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  activeMeta: {
    marginTop: 4,
    color: MUTED,
    fontSize: 12.5,
    lineHeight: 15,
    fontWeight: '500',
  },
  progress: {
    marginTop: 16,
  },
  divider: {
    height: 1,
  },
  activeDivider: {
    marginTop: 11,
    backgroundColor: '#D6E2EC',
  },
  activeFooter: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  track: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: BLUE,
  },
  trackText: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  itemRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  itemText: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
    paddingTop: 4,
  },
  itemTitle: {
    color: INK,
    fontSize: 14.5,
    lineHeight: 18,
    fontWeight: '700',
  },
  itemMeta: {
    marginTop: 6,
    color: MUTED,
    fontSize: 12.5,
    lineHeight: 15,
    fontWeight: '500',
  },
  total: {
    paddingTop: 4,
    color: INK,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
  },
  note: {
    alignSelf: 'flex-start',
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#EEF3F8',
  },
  noteText: {
    flexShrink: 1,
    color: '#2F6B99',
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '600',
  },
  pastDivider: {
    marginTop: 14,
    backgroundColor: '#EEF2F5',
  },
  pastFooter: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderId: {
    flex: 1,
    color: MUTED,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '600',
  },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginRight: 12,
  },
  detailsText: {
    color: MUTED,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  reorder: {
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 17,
    backgroundColor: '#EAF0F8',
  },
  reorderDisabled: {
    opacity: 0.5,
  },
  reorderText: {
    color: BLUE,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
});

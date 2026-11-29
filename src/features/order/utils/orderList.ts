import type { CustomerOrder, OrderStatus } from '../types/order.types';
import { formatOrderDate } from './orderDisplay';

/**
 * My Orders list helpers, for Penpot "05 – My Orders": the filter chips, which orders
 * count as active, and the copy on each card.
 */

export type OrderFilter =
  | 'all'
  | 'active'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export const ORDER_FILTERS: readonly { key: OrderFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'refunded', label: 'Refunded' },
];

/** Paid and on its way: shown in the highlighted "Active order" card with a tracker. */
const ACTIVE_STATUSES: ReadonlySet<OrderStatus> = new Set([
  'PAID',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
]);

export function isActiveOrder(order: CustomerOrder): boolean {
  return ACTIVE_STATUSES.has(order.status);
}

export function matchesOrderFilter(
  order: CustomerOrder,
  filter: OrderFilter,
): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'active':
      return isActiveOrder(order);
    case 'delivered':
      return order.status === 'DELIVERED';
    case 'cancelled':
      return order.status === 'CANCELLED';
    case 'refunded':
      return order.status === 'REFUND_PENDING' || order.status === 'REFUNDED';
  }
}

export function countActiveOrders(orders: readonly CustomerOrder[]): number {
  return orders.filter(isActiveOrder).length;
}

/** "Active · 2" when there are active orders, else the plain label. */
export function orderFilterLabel(
  filter: { key: OrderFilter; label: string },
  activeCount: number,
): string {
  return filter.key === 'active' && activeCount > 0
    ? `${filter.label} · ${activeCount}`
    : filter.label;
}

/** Splits the orders matching `filter` into active ones (tracker cards) and the rest. */
export function splitOrders(
  orders: readonly CustomerOrder[],
  filter: OrderFilter,
): { active: CustomerOrder[]; past: CustomerOrder[] } {
  const matching = orders.filter(order => matchesOrderFilter(order, filter));
  return {
    active: matching.filter(isActiveOrder),
    past: matching.filter(order => !isActiveOrder(order)),
  };
}

/** "#B21A9F3C": the last 8 letters and digits of the order id, for the cards. */
export function formatShortOrderId(id: string): string {
  const compact = id.replace(/[^a-z0-9]/gi, '');
  return `#${compact.slice(-8).toUpperCase()}`;
}

function formatRupees(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return `₹${Number.isInteger(rounded) ? rounded : rounded.toFixed(2)}`;
}

export function formatOrderTotal(order: CustomerOrder): string {
  return formatRupees(order.totalAmount);
}

function itemCount(order: CustomerOrder): string {
  const count =
    order.items.reduce((sum, item) => sum + item.quantity, 0) ||
    order.items.length;
  return count === 1 ? '1 item' : `${count} items`;
}

/** Active card: "2 items · ₹179 · For Rahul Sharma". */
export function activeOrderMeta(order: CustomerOrder): string {
  return [
    itemCount(order),
    formatOrderTotal(order),
    `For ${order.shippingAddress.recipientName}`,
  ].join(' · ');
}

/** Past card, under the item name: "For Rahul Sharma · 1 item". */
export function pastOrderMeta(order: CustomerOrder): string {
  return `For ${order.shippingAddress.recipientName} · ${itemCount(order)}`;
}

/** Past card title: the first item, plus how many others. */
export function orderTitle(order: CustomerOrder): string {
  const [first, ...rest] = order.items;
  if (!first) {
    return 'Order';
  }
  return rest.length > 0 ? `${first.title} + ${rest.length} more` : first.title;
}

/** Big line on the active card. There's no delivery ETA from the API, so it says where the order is. */
export function activeOrderHeadline(status: OrderStatus): string {
  switch (status) {
    case 'SHIPPED':
      return 'On the way to you';
    case 'PROCESSING':
      return 'Packing your order';
    case 'CONFIRMED':
      return 'Order confirmed';
    default:
      return 'Order placed';
  }
}

/** Blue note on refunded orders, or null. */
export function refundNote(order: CustomerOrder): string | null {
  const amount = formatRupees(order.refundAmount ?? order.totalAmount);
  if (order.status === 'REFUNDED') {
    return `${amount} refunded on ${formatOrderDate(order.updatedAt)}`;
  }
  if (order.status === 'REFUND_PENDING') {
    return `Refund of ${amount} is on its way`;
  }
  return null;
}

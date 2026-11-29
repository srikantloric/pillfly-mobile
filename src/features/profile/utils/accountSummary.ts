import type { CustomerOrder, OrderStatus } from '@/features/order/types/order.types';

/** Paid and on its way: what the "My Orders" tile counts as active. */
const ACTIVE_STATUSES: ReadonlySet<OrderStatus> = new Set([
  'PAID',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
]);

/** Paid orders that weren't cancelled or refunded: their discounts count as savings. */
const SAVING_STATUSES: ReadonlySet<OrderStatus> = new Set([...ACTIVE_STATUSES, 'DELIVERED']);

export type AccountOrderSummary = {
  activeOrders: number;
  /** Rupees saved against MRP, rounded to whole rupees. */
  savings: number;
};

export function summarizeOrders(orders: readonly CustomerOrder[]): AccountOrderSummary {
  let activeOrders = 0;
  let savings = 0;

  for (const order of orders) {
    if (ACTIVE_STATUSES.has(order.status)) {
      activeOrders += 1;
    }
    if (!SAVING_STATUSES.has(order.status)) {
      continue;
    }
    for (const item of order.items) {
      const perUnit = item.mrp - item.unitPrice;
      if (perUnit > 0 && item.quantity > 0) {
        savings += perUnit * item.quantity;
      }
    }
  }

  return { activeOrders, savings: Math.round(savings) };
}

/** "₹1,24,500": whole rupees with Indian digit grouping (last 3 digits, then pairs). */
export function formatRupees(amount: number): string {
  const digits = String(Math.max(0, Math.round(amount)));
  if (digits.length <= 3) {
    return `₹${digits}`;
  }
  const head = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `₹${head},${digits.slice(-3)}`;
}

export function formatActiveOrders(count: number): string {
  return count === 1 ? '1 active order' : `${count} active orders`;
}

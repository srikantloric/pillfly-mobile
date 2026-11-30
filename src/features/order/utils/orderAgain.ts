import type { CustomerOrder } from '@/features/order/types/order.types';

export type OrderAgainLine = { productId: string; variantId: string };

/**
 * Products the customer has ordered before, newest order first, each product once.
 * Unpaid checkouts are skipped: nothing was actually bought.
 */
export function collectOrderAgainLines(
  orders: readonly CustomerOrder[],
  max: number,
): OrderAgainLine[] {
  const sorted = [...orders].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  const seen = new Set<string>();
  const lines: OrderAgainLine[] = [];

  for (const order of sorted) {
    if (
      order.status === 'PAYMENT_PENDING' ||
      order.status === 'PAYMENT_PROCESSING'
    ) {
      continue;
    }
    for (const item of order.items) {
      if (seen.has(item.productId)) {
        continue;
      }
      seen.add(item.productId);
      lines.push({ productId: item.productId, variantId: item.variantId });
      if (lines.length >= max) {
        return lines;
      }
    }
  }
  return lines;
}

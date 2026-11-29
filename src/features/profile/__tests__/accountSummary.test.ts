import type { CustomerOrder, OrderItem, OrderStatus } from '@/features/order/types/order.types';

import { formatActiveOrders, formatRupees, summarizeOrders } from '../utils/accountSummary';

function item(mrp: number, unitPrice: number, quantity: number): OrderItem {
  return {
    productId: 'p',
    variantId: 'v',
    title: 'Item',
    sku: 'sku',
    quantity,
    mrp,
    sellingDiscount: mrp - unitPrice,
    unitPrice,
    totalPrice: unitPrice * quantity,
  };
}

function order(status: OrderStatus, items: OrderItem[]): CustomerOrder {
  return {
    id: `o-${status}`,
    customerId: 'c',
    items,
    subtotal: 0,
    totalAmount: 0,
    currency: 'INR',
    status,
    paymentStatus: 'CAPTURED',
    shippingAddress: {
      addressId: 'a',
      recipientName: 'R',
      phoneNumber: '9876543210',
      addressLine1: 'Line 1',
      city: 'City',
      state: 'State',
      postalCode: '700001',
      countryCode: 'IN',
    },
    createdAt: '2026-11-01T00:00:00Z',
    updatedAt: '2026-11-01T00:00:00Z',
  };
}

describe('summarizeOrders', () => {
  it('counts paid, undelivered orders as active', () => {
    const orders = [
      order('PAID', []),
      order('SHIPPED', []),
      order('DELIVERED', []),
      order('PAYMENT_PENDING', []),
      order('CANCELLED', []),
    ];
    expect(summarizeOrders(orders).activeOrders).toBe(2);
  });

  it('adds up MRP savings on paid orders only', () => {
    const orders = [
      order('DELIVERED', [item(100, 80, 2)]), // 40
      order('PROCESSING', [item(50, 45.5, 1)]), // 4.5
      order('CANCELLED', [item(500, 100, 1)]), // ignored
      order('PAYMENT_PENDING', [item(500, 100, 1)]), // ignored
    ];
    expect(summarizeOrders(orders).savings).toBe(45);
  });

  it('never counts a price above MRP as negative savings', () => {
    expect(summarizeOrders([order('DELIVERED', [item(100, 120, 1)])]).savings).toBe(0);
  });

  it('handles no orders', () => {
    expect(summarizeOrders([])).toEqual({ activeOrders: 0, savings: 0 });
  });
});

describe('formatRupees', () => {
  it('groups digits the Indian way', () => {
    expect(formatRupees(36)).toBe('₹36');
    expect(formatRupees(999)).toBe('₹999');
    expect(formatRupees(1240)).toBe('₹1,240');
    expect(formatRupees(124500)).toBe('₹1,24,500');
    expect(formatRupees(12345678)).toBe('₹1,23,45,678');
  });
});

describe('formatActiveOrders', () => {
  it('uses the singular for one order', () => {
    expect(formatActiveOrders(1)).toBe('1 active order');
    expect(formatActiveOrders(3)).toBe('3 active orders');
  });
});

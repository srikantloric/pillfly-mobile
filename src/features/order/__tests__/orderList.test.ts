import type {
  CustomerOrder,
  OrderItem,
  OrderStatus,
} from '../types/order.types';
import {
  activeOrderHeadline,
  activeOrderMeta,
  countActiveOrders,
  formatShortOrderId,
  orderFilterLabel,
  orderTitle,
  pastOrderMeta,
  refundNote,
  splitOrders,
} from '../utils/orderList';

function item(title: string, quantity = 1): OrderItem {
  return {
    productId: 'p',
    variantId: 'v',
    title,
    sku: 'sku',
    quantity,
    mrp: 100,
    sellingDiscount: 0,
    unitPrice: 100,
    totalPrice: 100 * quantity,
  };
}

function order(
  id: string,
  status: OrderStatus,
  items: OrderItem[] = [item('Dolo 650 Tablet')],
): CustomerOrder {
  return {
    id,
    customerId: 'c',
    items,
    subtotal: 179,
    totalAmount: 179,
    currency: 'INR',
    status,
    paymentStatus: 'CAPTURED',
    shippingAddress: {
      addressId: 'a',
      recipientName: 'Rahul Sharma',
      phoneNumber: '9876543210',
      addressLine1: 'Line 1',
      city: 'City',
      state: 'State',
      postalCode: '700001',
      countryCode: 'IN',
    },
    createdAt: '2026-11-26T10:00:00Z',
    updatedAt: '2026-11-28T10:00:00Z',
  };
}

const ORDERS = [
  order('o1', 'SHIPPED'),
  order('o2', 'CANCELLED'),
  order('o3', 'REFUNDED'),
  order('o4', 'DELIVERED'),
  order('o5', 'PROCESSING'),
  order('o6', 'REFUND_PENDING'),
  order('o7', 'PAYMENT_PENDING'),
];

describe('splitOrders', () => {
  it('puts paid, undelivered orders in the active group for All', () => {
    const { active, past } = splitOrders(ORDERS, 'all');
    expect(active.map(o => o.id)).toEqual(['o1', 'o5']);
    expect(past.map(o => o.id)).toEqual(['o2', 'o3', 'o4', 'o6', 'o7']);
  });

  it('filters by chip', () => {
    expect(splitOrders(ORDERS, 'active').past).toEqual([]);
    expect(splitOrders(ORDERS, 'delivered').past.map(o => o.id)).toEqual([
      'o4',
    ]);
    expect(splitOrders(ORDERS, 'cancelled').past.map(o => o.id)).toEqual([
      'o2',
    ]);
    expect(splitOrders(ORDERS, 'refunded').past.map(o => o.id)).toEqual([
      'o3',
      'o6',
    ]);
  });
});

describe('chip labels', () => {
  it('shows the active count only when there is one', () => {
    expect(countActiveOrders(ORDERS)).toBe(2);
    expect(orderFilterLabel({ key: 'active', label: 'Active' }, 2)).toBe(
      'Active · 2',
    );
    expect(orderFilterLabel({ key: 'active', label: 'Active' }, 0)).toBe(
      'Active',
    );
    expect(orderFilterLabel({ key: 'delivered', label: 'Delivered' }, 2)).toBe(
      'Delivered',
    );
  });
});

describe('card copy', () => {
  it('shortens the order id', () => {
    expect(formatShortOrderId('ord_3f9c2a7b-41de-4b21-9a0e-77c1b21a9f3c')).toBe(
      '#B21A9F3C',
    );
    expect(formatShortOrderId('ord_1')).toBe('#ORD1');
  });

  it('describes the order', () => {
    const two = order('o', 'SHIPPED', [item('Crocin', 1), item('Liveasy', 1)]);
    expect(activeOrderMeta(two)).toBe('2 items · ₹179 · For Rahul Sharma');
    expect(pastOrderMeta(order('o', 'DELIVERED'))).toBe(
      'For Rahul Sharma · 1 item',
    );
    expect(orderTitle(two)).toBe('Crocin + 1 more');
    expect(orderTitle(order('o', 'DELIVERED'))).toBe('Dolo 650 Tablet');
  });

  it('counts quantities as items', () => {
    expect(pastOrderMeta(order('o', 'DELIVERED', [item('Dolo', 3)]))).toBe(
      'For Rahul Sharma · 3 items',
    );
  });

  it('says where an active order is', () => {
    expect(activeOrderHeadline('SHIPPED')).toBe('On the way to you');
    expect(activeOrderHeadline('PAID')).toBe('Order placed');
  });

  it('adds a refund note for refunded orders only', () => {
    expect(refundNote({ ...order('o', 'REFUNDED'), refundAmount: 32 })).toMatch(
      /^₹32 refunded on /,
    );
    expect(refundNote(order('o', 'REFUND_PENDING'))).toBe(
      'Refund of ₹179 is on its way',
    );
    expect(refundNote(order('o', 'DELIVERED'))).toBeNull();
  });
});

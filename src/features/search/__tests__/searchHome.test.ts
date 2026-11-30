import type {
  CustomerOrder,
  OrderItem,
  OrderStatus,
} from '@/features/order/types/order.types';

import { collectOrderAgainLines } from '@/features/order/utils/orderAgain';
import type { Product } from '@/features/product/types/product';
import { formatPackLabel } from '@/features/product/utils/packLabel';

import { withRecentTerm } from '../store/recentSearches.store';

function item(productId: string): OrderItem {
  return {
    productId,
    variantId: `${productId}-v`,
    title: productId,
    sku: 'sku',
    quantity: 1,
    mrp: 10,
    sellingDiscount: 0,
    unitPrice: 10,
    totalPrice: 10,
  };
}

function order(
  id: string,
  status: OrderStatus,
  createdAt: string,
  products: string[],
): CustomerOrder {
  return {
    id,
    customerId: 'c',
    items: products.map(item),
    subtotal: 0,
    totalAmount: 0,
    currency: 'INR',
    status,
    paymentStatus: 'CAPTURED',
    shippingAddress: {
      addressId: 'a',
      recipientName: 'R',
      phoneNumber: '9876543210',
      addressLine1: 'L',
      city: 'C',
      state: 'S',
      postalCode: '700001',
      countryCode: 'IN',
    },
    createdAt,
    updatedAt: createdAt,
  };
}

describe('withRecentTerm', () => {
  it('puts the newest search first and drops duplicates', () => {
    expect(withRecentTerm(['Dolo 650', 'Cetirizine'], 'cetirizine')).toEqual([
      'cetirizine',
      'Dolo 650',
    ]);
  });

  it('tidies spaces and ignores blank searches', () => {
    expect(withRecentTerm([], '  vitamin   c ')).toEqual(['vitamin c']);
    expect(withRecentTerm(['Dolo'], '   ')).toEqual(['Dolo']);
  });

  it('keeps only the newest few', () => {
    expect(withRecentTerm(['a', 'b', 'c'], 'd', 3)).toEqual(['d', 'a', 'b']);
  });
});

describe('collectOrderAgainLines', () => {
  const orders = [
    order('old', 'DELIVERED', '2026-10-01T00:00:00Z', ['crocin', 'dolo']),
    order('new', 'CANCELLED', '2026-11-20T00:00:00Z', ['liveasy', 'dolo']),
    order('unpaid', 'PAYMENT_PENDING', '2026-11-25T00:00:00Z', ['shelcal']),
  ];

  it('lists each product once, newest order first, skipping unpaid checkouts', () => {
    expect(
      collectOrderAgainLines(orders, 10).map(line => line.productId),
    ).toEqual(['liveasy', 'dolo', 'crocin']);
  });

  it('keeps the variant that was bought', () => {
    expect(collectOrderAgainLines(orders, 1)).toEqual([
      { productId: 'liveasy', variantId: 'liveasy-v' },
    ]);
  });
});

describe('formatPackLabel', () => {
  const medicine = (unit: string, packSize: string) =>
    ({
      productType: 'MEDICINE',
      medicineDetails: { unit, packSize },
    } as unknown as Product);

  it('names the medicine pack', () => {
    expect(formatPackLabel(medicine('STRIP', '15'))).toBe('Strip of 15');
    expect(formatPackLabel(medicine('BOTTLE', '100 ml'))).toBe(
      'Bottle of 100 ml',
    );
    expect(formatPackLabel(medicine('OTHER', '30'))).toBe('30');
    expect(formatPackLabel(medicine('STRIP', ' '))).toBeUndefined();
  });

  it("shows the bought option's value for other products", () => {
    const product = {
      productType: 'HEALTHCARE',
      variantOptions: [
        {
          name: 'Pack Size',
          values: [
            { id: 'small', value: '60G' },
            { id: 'large', value: '100G' },
          ],
        },
      ],
      variants: [
        { id: 'v-small', isDefault: true, optionValueIds: ['small'] },
        { id: 'v-large', isDefault: false, optionValueIds: ['large'] },
      ],
    } as unknown as Product;
    expect(formatPackLabel(product, 'v-large')).toBe('100G');
    expect(formatPackLabel(product)).toBe('60G');
  });
});

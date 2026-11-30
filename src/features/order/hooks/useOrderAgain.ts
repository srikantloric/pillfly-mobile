import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import { getAccessToken } from '@/features/auth/api/authSession';
import { listCustomerOrders } from '@/features/order/api/order.api';
import { productService } from '@/features/product/services/product.service';
import type { Product } from '@/features/product/types/product';

import { collectOrderAgainLines } from '../utils/orderAgain';

const ORDERS_TO_SCAN = 50;
const MAX_PRODUCTS = 10;

export type OrderAgainProduct = { product: Product; variantId: string };

/**
 * "Order again" on the search screen: products from the customer's recent orders, with
 * their current catalog details. Reloads when the screen comes into focus; empty when
 * signed out or nothing has been ordered.
 */
export function useOrderAgain(): OrderAgainProduct[] {
  const [items, setItems] = useState<OrderAgainProduct[]>([]);
  const loadId = useRef(0);

  useFocusEffect(
    useCallback(() => {
      if (!getAccessToken()) {
        return undefined;
      }
      const id = ++loadId.current;

      (async () => {
        const page = await listCustomerOrders({ limit: ORDERS_TO_SCAN });
        const lines = collectOrderAgainLines(page.data, MAX_PRODUCTS);
        await productService.ensureProductsByIds(
          lines.map(line => line.productId),
        );
        if (id !== loadId.current) {
          return;
        }
        setItems(
          lines.flatMap(line => {
            const product = productService.getProductById(line.productId);
            return product ? [{ product, variantId: line.variantId }] : [];
          }),
        );
      })().catch(() => {
        // Keep whatever was shown; the section hides itself when empty.
      });

      return () => {
        loadId.current += 1;
      };
    }, []),
  );

  return items;
}

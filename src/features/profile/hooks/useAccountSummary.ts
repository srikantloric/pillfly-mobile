import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import { getAccessToken } from '@/features/auth/api/authSession';
import { listCustomerOrders } from '@/features/order/api/order.api';
import type { CustomerOrder } from '@/features/order/types/order.types';

import { summarizeOrders, type AccountOrderSummary } from '../utils/accountSummary';

const PAGE_SIZE = 100;
// Savings cover every order; stop after this many pages so a huge history can't stall.
const MAX_PAGES = 5;

/**
 * Active orders and total savings for the Account screen, from the customer's orders.
 * Reloads each time the screen comes into focus and keeps the last result while it does.
 * `null` until the first load succeeds.
 */
export function useAccountSummary(): AccountOrderSummary | null {
  const [summary, setSummary] = useState<AccountOrderSummary | null>(null);
  const loadId = useRef(0);

  useFocusEffect(
    useCallback(() => {
      if (!getAccessToken()) {
        return undefined;
      }
      const id = ++loadId.current;

      (async () => {
        const orders: CustomerOrder[] = [];
        let cursor: string | undefined;
        for (let page = 0; page < MAX_PAGES; page++) {
          const result = await listCustomerOrders({
            limit: PAGE_SIZE,
            ...(cursor ? { cursor } : {}),
          });
          orders.push(...result.data);
          cursor = result.nextCursor;
          if (!cursor) {
            break;
          }
        }
        if (id === loadId.current) {
          setSummary(summarizeOrders(orders));
        }
      })().catch(() => {
        // Keep whatever was shown before; the tiles fall back to their plain labels.
      });

      return () => {
        // A newer focus (or leaving) makes this load's result stale.
        loadId.current += 1;
      };
    }, []),
  );

  return summary;
}

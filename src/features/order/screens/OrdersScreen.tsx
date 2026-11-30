import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { ShoppingCart } from 'lucide-react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { showDialog, toast } from '@/components/feedback';
import {
  BrandHeader,
  useBrandHeaderScroll,
  useSharedHeaderNavigation,
} from '@/components/header';
import { BouncingDotsLoader } from '@/components/ui';
import { Text } from '@/components/ui/Text';
import { useCartSummary } from '@/features/cart';
import { useCartStore } from '@/features/cart/store/cart.store';
import { productService } from '@/features/product/services/product.service';
import { navigateToSharedRoute } from '@/navigation/navigateShared';
import { TAB_BAR_HEIGHT } from '@/navigation/tabBar/PillflyTabBar';
import type { OrdersStackParamList } from '@/types/navigation.types';
import { toCustomerMessage } from '@/utils/customerMessage';

import { listCustomerOrders } from '../api/order.api';
import { ActiveOrderCard, PastOrderCard } from '../components/OrderCards';
import { OrderFilterChips } from '../components/OrderFilterChips';
import type { CustomerOrder } from '../types/order.types';
import {
  ORDER_FILTERS,
  countActiveOrders,
  splitOrders,
  type OrderFilter,
} from '../utils/orderList';
import {
  planOrdersRefresh,
  shouldShowOrdersFullScreenLoader,
  type OrdersRefreshKind,
} from '../utils/orderRefresh';
import {
  prepareReorder,
  type ReorderAddition,
} from '../utils/reorderAvailability';

const PAGE_BG = '#F3F7F8';
const INK = '#10263B';
const MUTED = '#6E7F8D';

function appendOrders(
  current: CustomerOrder[],
  next: CustomerOrder[],
): CustomerOrder[] {
  const seen = new Set(current.map(order => order.id));
  return [...current, ...next.filter(order => !seen.has(order.id))];
}

function applyReorderAdditions(additions: readonly ReorderAddition[]): void {
  for (const line of additions) {
    const existing = useCartStore
      .getState()
      .items.some(
        item =>
          item.productId === line.productId &&
          item.variantId === line.variantId,
      );
    if (existing) {
      continue;
    }

    useCartStore.getState().addItem(line.productId, line.variantId);
    useCartStore
      .getState()
      .setQuantity(line.productId, line.quantity, line.variantId);
  }
}

function emptyCopy(filter: OrderFilter): { title: string; body: string } {
  if (filter === 'all') {
    return {
      title: 'No orders yet',
      body: 'Medicines you order will show up here.',
    };
  }
  const label =
    ORDER_FILTERS.find(item => item.key === filter)?.label.toLowerCase() ?? '';
  return {
    title: `No ${label} orders`,
    body: 'Try another filter to see your other orders.',
  };
}

/** Penpot "05 – My Orders". */
export function OrdersScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<OrdersStackParamList>>();
  const insets = useSafeAreaInsets();
  const { lineCount } = useCartSummary();
  const { onPressSearch, onPressCart } = useSharedHeaderNavigation(
    navigation as unknown as NavigationProp<ParamListBase>,
  );
  const { onHeaderLayout, statusBarCover } = useBrandHeaderScroll();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [filter, setFilter] = useState<OrderFilter>('all');
  const [reorderingId, setReorderingId] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string | undefined>();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [catalogTick, setCatalogTick] = useState(0);
  const [refreshKind, setRefreshKind] = useState<OrdersRefreshKind>('initial');
  const skipNextFocusRefresh = useRef(true);

  const load = useCallback(
    (kind: OrdersRefreshKind = 'initial', nextCursor?: string) => {
      const plan = planOrdersRefresh(kind, nextCursor);
      setRefreshKind(kind);

      if (plan.loadingMore) {
        setLoadingMore(true);
      } else if (plan.fullScreenLoader) {
        setStatus('loading');
      }

      return listCustomerOrders(plan.cursor ? { cursor: plan.cursor } : {})
        .then(page => {
          setOrders(current =>
            plan.replaceList ? page.data : appendOrders(current, page.data),
          );
          setCursor(page.nextCursor);
          setStatus('ready');
          setError(null);
          // Product photos come from the catalog; redraw once they have loaded.
          const productIds = page.data.flatMap(order =>
            order.items.map(item => item.productId),
          );
          productService
            .ensureProductsByIds(productIds)
            .then(() => setCatalogTick(current => current + 1))
            .catch(() => undefined);
        })
        .catch((caught: unknown) => {
          setError(toCustomerMessage(caught));
          if (plan.fullScreenLoader) {
            setStatus('error');
          }
        })
        .finally(() => {
          setLoadingMore(false);
        });
    },
    [],
  );

  useEffect(() => {
    load('initial');
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      if (skipNextFocusRefresh.current) {
        skipNextFocusRefresh.current = false;
        return;
      }
      load('focus');
    }, [load]),
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load('focus').finally(() => setRefreshing(false));
  }, [load]);

  const openCart = useCallback(() => {
    navigateToSharedRoute(navigation as NavigationProp<ParamListBase>, 'Cart');
  }, [navigation]);

  const openOrder = useCallback(
    (order: CustomerOrder) =>
      navigation.navigate('OrderDetail', { orderId: order.id }),
    [navigation],
  );

  const onReorder = useCallback(
    (order: CustomerOrder) => {
      if (reorderingId) {
        return;
      }

      setReorderingId(order.id);
      const items = order.items;
      setTimeout(() => {
        prepareReorder(items, useCartStore.getState().items)
          .then(plan => {
            applyReorderAdditions(plan.additions);
            if (plan.notices.length > 0) {
              showDialog({
                tone: 'info',
                icon: ShoppingCart,
                title: 'Reorder',
                message: plan.notices.join('\n'),
                dismissable: false,
                actions: [
                  {
                    label: plan.openCart ? 'View cart' : 'Got it',
                    onPress: () => {
                      if (plan.openCart) {
                        openCart();
                      }
                    },
                  },
                ],
              });
              return;
            }

            if (plan.openCart) {
              openCart();
            }
          })
          .catch(() => {
            toast.error("Couldn't check these items. Nothing was added.");
          })
          .finally(() => {
            setReorderingId(null);
          });
      }, 0);
    },
    [openCart, reorderingId],
  );

  const activeCount = useMemo(() => countActiveOrders(orders), [orders]);
  const { active, past } = useMemo(
    () => splitOrders(orders, filter),
    [orders, filter],
  );

  const header = (
    <BrandHeader
      onLayout={onHeaderLayout}
      title="My Orders"
      cartCount={lineCount}
      onPressSearch={onPressSearch}
      onPressCart={onPressCart}
    >
      <View style={styles.chips}>
        <OrderFilterChips
          value={filter}
          onChange={setFilter}
          activeCount={activeCount}
        />
      </View>
    </BrandHeader>
  );

  if (
    shouldShowOrdersFullScreenLoader(status, refreshKind) ||
    status === 'error'
  ) {
    return (
      <View style={styles.screen}>
        {header}
        {status === 'error' ? (
          <View style={styles.center}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => load('initial')}
              className="active:opacity-80"
              style={styles.retry}
            >
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <BouncingDotsLoader />
        )}
        {statusBarCover}
      </View>
    );
  }

  const empty = emptyCopy(filter);

  return (
    <View style={styles.screen}>
      <FlatList
        data={past}
        extraData={`${catalogTick}:${reorderingId ?? ''}`}
        keyExtractor={order => order.id}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        contentContainerStyle={{
          paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#215597']}
          />
        }
        ListHeaderComponent={
          <>
            {header}
            {active.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>
                  {active.length === 1 ? 'ACTIVE ORDER' : 'ACTIVE ORDERS'}
                </Text>
                {active.map(order => (
                  <View key={order.id} style={styles.cardGap}>
                    <ActiveOrderCard
                      order={order}
                      onOpen={() => openOrder(order)}
                    />
                  </View>
                ))}
              </View>
            ) : null}
            {past.length > 0 ? (
              <Text style={[styles.sectionLabel, styles.pastLabel]}>
                {filter === 'all' ? 'PAST ORDERS' : 'ORDERS'}
              </Text>
            ) : null}
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.pastItem}>
            <PastOrderCard
              order={item}
              onOpen={() => openOrder(item)}
              onReorder={() => onReorder(item)}
              reorderDisabled={reorderingId != null}
              reordering={reorderingId === item.id}
            />
          </View>
        )}
        ListEmptyComponent={
          active.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>{empty.title}</Text>
              <Text style={styles.emptyBody}>{empty.body}</Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          cursor || error ? (
            <View style={styles.footer}>
              {error ? <Text style={styles.footerError}>{error}</Text> : null}
              {cursor ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={loadingMore}
                  onPress={() => load('more', cursor)}
                  className={loadingMore ? undefined : 'active:opacity-80'}
                  style={[styles.more, loadingMore && styles.moreBusy]}
                >
                  <Text style={styles.moreText}>
                    {loadingMore ? 'Loading more…' : 'Load more orders'}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null
        }
      />
      {statusBarCover}
    </View>
  );
}

// Design (390 wide): gradient header to y 172 with chips at 120; "ACTIVE ORDER" at 192,
// card 9 below; "PAST ORDERS" 24 under it; past cards 14 apart.
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: PAGE_BG,
  },
  chips: {
    marginTop: 16,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  sectionLabel: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
    letterSpacing: 1,
  },
  pastLabel: {
    marginTop: 24,
    marginBottom: 9,
    paddingHorizontal: 20,
  },
  cardGap: {
    marginTop: 9,
  },
  pastItem: {
    marginBottom: 14,
    paddingHorizontal: 20,
  },
  empty: {
    marginTop: 64,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  emptyTitle: {
    color: INK,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyBody: {
    marginTop: 6,
    color: MUTED,
    fontSize: 14,
    lineHeight: 19,
    textAlign: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    color: INK,
    fontSize: 15,
    lineHeight: 20,
    textAlign: 'center',
  },
  retry: {
    marginTop: 16,
    height: 40,
    paddingHorizontal: 22,
    borderRadius: 20,
    justifyContent: 'center',
    backgroundColor: '#215597',
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  footerError: {
    marginBottom: 10,
    color: '#C53B3B',
    fontSize: 13,
    lineHeight: 17,
  },
  more: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#D6E2EC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreBusy: {
    opacity: 0.6,
  },
  moreText: {
    color: '#215597',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
  },
});

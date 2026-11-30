import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ArrowDownUp, ChevronDown, Zap } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  HeaderCartButton,
  HeaderSearchButton,
  SubPageHeader,
  useSharedHeaderNavigation,
} from "@/components/header";
import { BouncingDotsLoader } from "@/components/ui";
import { Text } from "@/components/ui/Text";
import { CART_FLOATING_BAR_SPACE, CartFloatingBar, useCartSummary } from "@/features/cart";
import { DELIVERY_ETA_MINUTES } from "@/features/home/brand/homeBrand";
import { ProductSortSheet } from "@/features/product/components/ProductSortSheet";
import { StoreProductCard } from "@/features/product/components/StoreProductCard";
import { useProducts } from "@/features/product/hooks/useProducts";
import type { Product } from "@/features/product/types/product";
import {
  productSortLabel,
  sortProducts,
  type ProductSort,
} from "@/features/product/utils/productSort";
import { getAppStackNavigation } from "@/navigation/navigateShared";
import { colors } from "@/theme";
import type { AppStackParamList } from "@/types/navigation.types";
import { toCustomerMessage } from "@/utils/customerMessage";

const GUTTER = 20;
const COLUMN_GAP = 20;
const ROW_GAP = 16;

type Props = NativeStackScreenProps<AppStackParamList, "CategoryProducts">;

/** "24 products", or "20+ products" while more pages remain. */
function countLabel(count: number, more: boolean, noun: string): string {
  return `${count}${more ? "+" : ""} ${noun}${count === 1 && !more ? "" : "s"}`;
}

/** Penpot "09 – Category Products": header, sort, delivery strip, product grid, cart bar. */
export function CategoryProductsScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const { categoryId, categoryTitle } = route.params;
  const { products, loading, loadingMore, error, hasMore, loadMore, retry } = useProducts({
    categoryId,
  });
  const { lineCount } = useCartSummary();
  const { onPressSearch, onPressCart } = useSharedHeaderNavigation(navigation);
  const [sort, setSort] = useState<ProductSort>("relevance");
  const [sortOpen, setSortOpen] = useState(false);

  const cardWidth = Math.floor((windowWidth - GUTTER * 2 - COLUMN_GAP) / 2);

  // The API has no sort, so any other order needs every page first.
  const sortingAll = sort !== "relevance" && hasMore && error == null;
  useEffect(() => {
    if (sortingAll && !loading && !loadingMore) {
      loadMore();
    }
  }, [loadMore, loading, loadingMore, sortingAll]);

  const shownProducts = useMemo(
    () => (sortingAll ? [] : sortProducts(products, sort)),
    [products, sort, sortingAll],
  );

  const onPressBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const onOpenProduct = useCallback(
    (product: Product) => {
      getAppStackNavigation(navigation).navigate("ProductDetail", { productId: product.id });
    },
    [navigation],
  );

  const onEndReached = useCallback(() => {
    if (sort !== "relevance" || !hasMore || loading || loadingMore || error) {
      return;
    }
    loadMore();
  }, [error, hasMore, loadMore, loading, loadingMore, sort]);

  const onChangeSort = useCallback((next: ProductSort) => {
    setSort(next);
    setSortOpen(false);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <StoreProductCard product={item} width={cardWidth} onPress={() => onOpenProduct(item)} />
    ),
    [cardWidth, onOpenProduct],
  );

  const firstLoad = loading && products.length === 0;
  const counted = !firstLoad && products.length > 0;

  const listHeader = (
    <View style={styles.listHeader}>
      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sort by ${productSortLabel(sort)}`}
          onPress={() => setSortOpen(true)}
          className="active:opacity-70"
          style={styles.sort}
        >
          <ArrowDownUp size={15} color={colors.icon} strokeWidth={2.2} absoluteStrokeWidth />
          <Text style={styles.sortText} numberOfLines={1}>
            {productSortLabel(sort)}
          </Text>
          <ChevronDown size={14} color={colors.textSecondary} strokeWidth={2.4} absoluteStrokeWidth />
        </Pressable>
        {counted ? (
          <Text style={styles.count}>{countLabel(products.length, hasMore, "item")}</Text>
        ) : null}
      </View>

      <View style={styles.delivery}>
        <Zap size={15} color={colors.textSuccess} strokeWidth={2.4} absoluteStrokeWidth />
        <Text style={styles.deliveryText}>Delivery in {DELIVERY_ETA_MINUTES} minutes</Text>
      </View>
    </View>
  );

  const listEmpty = sortingAll ? (
    <View style={styles.message}>
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.messageBody}>Sorting all products…</Text>
    </View>
  ) : error ? (
    <View style={styles.message}>
      <Text style={styles.messageTitle}>Couldn't load products</Text>
      <Text style={styles.messageBody}>{toCustomerMessage(error)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retry loading products"
        onPress={retry}
        className="active:opacity-90"
        style={styles.retry}
      >
        <Text style={styles.retryText}>Retry</Text>
      </Pressable>
    </View>
  ) : (
    <View style={styles.message}>
      <Text style={styles.messageTitle}>No products yet</Text>
      <Text style={styles.messageBody}>Nothing is listed in {categoryTitle} right now.</Text>
    </View>
  );

  const showPageError = products.length > 0 && error != null && !loadingMore;
  const listFooter =
    loadingMore && !sortingAll ? (
      <View style={styles.footer}>
        <ActivityIndicator color={colors.primary} />
      </View>
    ) : showPageError ? (
      <View style={styles.footer}>
        <Text style={styles.footerError}>{toCustomerMessage(error)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retry loading more products"
          onPress={loadMore}
          className="active:opacity-90"
          style={styles.retry}
        >
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    ) : null;

  return (
    <View style={styles.page}>
      <SubPageHeader
        title={categoryTitle}
        subtitle={counted ? countLabel(products.length, hasMore, "product") : undefined}
        onPressBack={onPressBack}
        actions={
          <>
            <HeaderSearchButton onPress={onPressSearch} />
            <HeaderCartButton count={lineCount} onPress={onPressCart} />
          </>
        }
      />

      {firstLoad ? (
        <BouncingDotsLoader />
      ) : (
        <FlatList
          data={shownProducts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={listEmpty}
          ListFooterComponent={listFooter}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.4}
          contentContainerStyle={[
            styles.content,
            {
              paddingBottom:
                insets.bottom + (lineCount > 0 ? CART_FLOATING_BAR_SPACE : 24),
            },
            shownProducts.length === 0 && styles.contentEmpty,
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}

      <CartFloatingBar onPress={onPressCart} />

      <ProductSortSheet
        visible={sortOpen}
        value={sort}
        onClose={() => setSortOpen(false)}
        onChange={onChangeSort}
      />
    </View>
  );
}

// Design (390 wide): 20 gutters and column gap, rows 16 apart; sort pill 34 tall 14 under
// the header; delivery strip 40 tall 14 below; grid 16 below that.
const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: ROW_GAP,
  },
  contentEmpty: {
    flexGrow: 1,
  },
  row: {
    gap: COLUMN_GAP,
    paddingHorizontal: GUTTER,
    alignItems: "stretch",
  },
  listHeader: {
    paddingTop: 14,
    paddingHorizontal: GUTTER,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  sort: {
    height: 34,
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingLeft: 12,
    paddingRight: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  sortText: {
    flexShrink: 1,
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: "700",
  },
  count: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: "600",
  },
  delivery: {
    minHeight: 40,
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.accentTint,
  },
  deliveryText: {
    flexShrink: 1,
    color: colors.textSuccess,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: "700",
  },
  message: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 32,
    paddingVertical: 32,
  },
  messageTitle: {
    textAlign: "center",
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "800",
  },
  messageBody: {
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
  },
  retry: {
    marginTop: 8,
    height: 44,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  retryText: {
    color: colors.textInverse,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: "700",
  },
  footer: {
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: GUTTER,
  },
  footerError: {
    textAlign: "center",
    color: colors.textDanger,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
});

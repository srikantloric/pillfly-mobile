import React, { useCallback, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ChevronRight, Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStatusBarStyle } from '@/components/header/useStatusBarStyle';
import { ProductImageWithPlaceholder } from '@/components/ui';
import { Text } from '@/components/ui/Text';
import {
  CART_STICKY_BAR_SCROLL_PADDING,
  CartStickyBar,
  useCartSummary,
} from '@/features/cart';
import { categoryTile, useCategories } from '@/features/category';
import { OrderAgainRow } from '@/features/order/components/OrderAgainRow';
import { useOrderAgain } from '@/features/order/hooks/useOrderAgain';
import { useProductSearch } from '@/features/product/hooks/useProductSearch';
import type { Product } from '@/features/product/types/product';
import { SearchBar } from '@/features/search/components';
import { useDebouncedValue } from '@/features/search/hooks/useDebouncedValue';
import {
  getAppStackNavigation,
  navigateToOrdersTab,
  navigateToSharedRoute,
} from '@/navigation/navigateShared';
import type { Category } from '@/types/category.types';
import type { SearchStackParamList } from '@/types/navigation.types';

import {
  PrescriptionPrompt,
  RecentSearchChips,
  SearchCategoryRow,
  SearchSectionHeader,
} from '../components/SearchDiscoverySections';
import { SEARCH_COLORS as C } from '../searchTheme';
import { useRecentSearchesStore } from '../store/recentSearches.store';

type Props = NativeStackScreenProps<SearchStackParamList, 'SearchHome'>;

const GUTTER = 20;
const SUGGESTION_PLACEHOLDER_ROWS = 6;
// "Shop by category" picks, in order; the first four the catalog has are shown.
const SHORTCUT_CATEGORY_SLUGS = [
  'health-must-haves',
  'vitamins-supplements',
  'healthcare-devices',
  'skin-care',
];
// Shorter names where the catalog's would wrap on a small tile.
const SHORTCUT_TITLES: Record<string, string> = {
  'vitamins-supplements': 'Vitamins',
  'healthcare-devices': 'Devices',
};

/** Penpot "06 – Search": recent searches, prescription prompt, categories, order again. */
export function SearchHomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  useStatusBarStyle('dark-content');
  const [query, setQuery] = useState('');
  const recentTerms = useRecentSearchesStore(state => state.terms);
  const orderAgain = useOrderAgain();
  const { itemCount, stickyLabel } = useCartSummary();

  const trimmedQuery = query.trim();
  const isSearching = trimmedQuery.length > 0;
  const debouncedQuery = useDebouncedValue(trimmedQuery, 300);
  const { items: productSuggestions, resultQuery } = useProductSearch(
    debouncedQuery,
    6,
  );
  // Covers the debounce window and the in-flight request, with no frame where both look idle.
  const waitingForSuggestions = resultQuery !== trimmedQuery;

  const keywordSuggestions = useMemo(() => {
    const seen = new Set<string>();
    const titles: string[] = [];
    for (const hit of productSuggestions) {
      const key = hit.title.toLowerCase();
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      titles.push(hit.title);
      if (titles.length >= 5) {
        break;
      }
    }
    return titles;
  }, [productSuggestions]);

  const { categories } = useCategories();
  const shortcutTiles = useMemo(() => {
    const bySlug = new Map(
      categories.map(category => [category.slug, category]),
    );
    const picked = SHORTCUT_CATEGORY_SLUGS.map(slug => bySlug.get(slug)).filter(
      (category): category is Category => Boolean(category),
    );
    const shown =
      picked.length >= 4
        ? picked
        : [...picked, ...categories.filter(c => !picked.includes(c))].slice(
            0,
            4,
          );
    return shown.map(category => {
      const tile = categoryTile(category);
      return {
        ...tile,
        title: SHORTCUT_TITLES[category.slug ?? ''] ?? tile.title,
      };
    });
  }, [categories]);

  const goToResults = useCallback(
    (searchQuery: string) => {
      const q = searchQuery.trim();
      if (!q) {
        return;
      }
      useRecentSearchesStore.getState().add(q);
      navigation.navigate('SearchResults', { query: q });
    },
    [navigation],
  );

  const onSubmit = useCallback(
    () => goToResults(trimmedQuery),
    [goToResults, trimmedQuery],
  );
  const onClear = useCallback(() => setQuery(''), []);

  const onBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const onRecentPress = useCallback(
    (term: string) => {
      setQuery(term);
      goToResults(term);
    },
    [goToResults],
  );

  const openCategory = useCallback(
    (category: Category) => {
      getAppStackNavigation(navigation).navigate('CategoryProducts', {
        categoryId: category.id,
        categoryTitle: category.title,
      });
    },
    [navigation],
  );

  const openUpload = useCallback(() => {
    getAppStackNavigation(navigation).navigate('UploadPrescription');
  }, [navigation]);

  const openCamera = useCallback(() => {
    getAppStackNavigation(navigation).navigate('UploadPrescription', {
      openSource: true,
    });
  }, [navigation]);

  const openProduct = useCallback(
    (product: Product) => {
      navigation
        .getParent()
        ?.navigate('ProductDetail', { productId: product.id });
    },
    [navigation],
  );

  const openAllCategories = useCallback(() => {
    getAppStackNavigation(navigation).navigate('MainTabs', {
      screen: 'Categories',
    });
  }, [navigation]);

  const openOrders = useCallback(() => {
    navigateToOrdersTab(navigation, { screen: 'OrdersList' });
  }, [navigation]);

  const openCart = useCallback(
    () => navigateToSharedRoute(navigation, 'Cart'),
    [navigation],
  );

  const hasSuggestions =
    keywordSuggestions.length > 0 || productSuggestions.length > 0;
  const showCartBar = itemCount > 0 && !isSearching;

  const suggestionsContent = (
    <View style={styles.flex}>
      <Text style={styles.suggestionsFor} numberOfLines={1}>
        Showing suggestions for{' '}
        <Text style={styles.suggestionsQuery}>{trimmedQuery}</Text>
      </Text>

      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        {/* Reserve row space during the first fetch so results don't push content around when they land. */}
        {waitingForSuggestions && !hasSuggestions
          ? Array.from({ length: SUGGESTION_PLACEHOLDER_ROWS }, (_, index) => (
              <View key={`placeholder-${index}`} style={styles.placeholderRow}>
                <View style={styles.placeholderThumb} />
                <View style={styles.placeholderLines}>
                  <View
                    style={[styles.placeholderLine, styles.placeholderLong]}
                  />
                  <View
                    style={[styles.placeholderLine, styles.placeholderShort]}
                  />
                </View>
              </View>
            ))
          : null}

        {/* Previous results stay visible (dimmed) while the next query loads, instead of collapsing. */}
        <View
          style={
            waitingForSuggestions && hasSuggestions ? styles.dimmed : undefined
          }
        >
          {keywordSuggestions.map(term => (
            <Pressable
              key={term}
              accessibilityRole="button"
              onPress={() => {
                setQuery(term);
                goToResults(term);
              }}
              className="active:bg-[#F4F7F9]"
              style={styles.keywordRow}
            >
              <Search size={16} color={C.muted} strokeWidth={2.2} />
              <Text style={styles.keywordText} numberOfLines={1}>
                {term}
              </Text>
            </Pressable>
          ))}

          {productSuggestions.map(hit => (
            <Pressable
              key={hit.productId}
              accessibilityRole="button"
              onPress={() =>
                navigation
                  .getParent()
                  ?.navigate('ProductDetail', { productId: hit.productId })
              }
              className="active:bg-[#F4F7F9]"
              style={styles.productRow}
            >
              <View style={styles.productThumb}>
                <ProductImageWithPlaceholder
                  uri={hit.thumbnailUrl}
                  className="h-full w-full"
                />
              </View>
              <View style={styles.productText}>
                <Text style={styles.productTitle} numberOfLines={2}>
                  {hit.title}
                </Text>
                {hit.brandName ? (
                  <Text style={styles.productBrand} numberOfLines={1}>
                    {hit.brandName}
                  </Text>
                ) : null}
              </View>
              <ChevronRight size={18} color={C.muted} strokeWidth={2.2} />
            </Pressable>
          ))}
        </View>

        {!waitingForSuggestions && !hasSuggestions ? (
          <View style={styles.noSuggestions}>
            <Text style={styles.noSuggestionsTitle}>No suggestions found</Text>
            <Text style={styles.noSuggestionsBody}>
              Try another keyword or view all matching products.
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Pinned outside the scroll area so it never moves as the suggestion count changes. */}
      <View style={[styles.viewAllBar, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View all results"
          onPress={onSubmit}
          className="active:opacity-80"
          style={styles.viewAll}
        >
          <Text style={styles.viewAllText}>View all results</Text>
        </Pressable>
      </View>
    </View>
  );

  const discoveryContent = (
    <ScrollView
      style={styles.flex}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingBottom:
          insets.bottom + (showCartBar ? CART_STICKY_BAR_SCROLL_PADDING : 24),
      }}
    >
      {recentTerms.length > 0 ? (
        <View style={styles.section}>
          <SearchSectionHeader
            title="Recent searches"
            action="Clear all"
            onAction={() => useRecentSearchesStore.getState().clear()}
          />
          <RecentSearchChips terms={recentTerms} onPress={onRecentPress} />
        </View>
      ) : null}

      <View style={styles.section}>
        <PrescriptionPrompt onUpload={openUpload} />
      </View>

      {shortcutTiles.length > 0 ? (
        <View style={styles.section}>
          <SearchSectionHeader
            title="Shop by category"
            action="See all"
            onAction={openAllCategories}
          />
          <SearchCategoryRow
            tiles={shortcutTiles}
            width={width - GUTTER * 2}
            onPress={openCategory}
          />
        </View>
      ) : null}

      {orderAgain.length > 0 ? (
        <View style={styles.section}>
          <SearchSectionHeader
            title="Order again"
            action="View all"
            onAction={openOrders}
          />
          <OrderAgainRow items={orderAgain} onOpen={openProduct} />
        </View>
      ) : null}
    </ScrollView>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SearchBar
        value={query}
        onChangeText={setQuery}
        onBack={onBack}
        onClear={onClear}
        onSubmit={onSubmit}
        onPressCamera={openCamera}
      />

      {isSearching ? suggestionsContent : discoveryContent}

      {showCartBar ? (
        <CartStickyBar
          itemCount={itemCount}
          label={stickyLabel}
          onPressViewCart={openCart}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

// Design (390 wide, field bottom at 104): "Recent searches" 36 below, chips 16 under the
// title; 28 between sections.
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.page,
  },
  flex: {
    flex: 1,
  },
  section: {
    marginTop: 28,
    paddingHorizontal: GUTTER,
  },
  suggestionsFor: {
    paddingHorizontal: GUTTER,
    paddingTop: 6,
    paddingBottom: 8,
    color: C.muted,
    fontSize: 13,
    lineHeight: 17,
  },
  suggestionsQuery: {
    color: C.ink,
    fontWeight: '700',
  },
  placeholderRow: {
    height: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: GUTTER,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F5',
  },
  placeholderThumb: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#EEF2F5',
  },
  placeholderLines: {
    flex: 1,
    gap: 8,
  },
  placeholderLine: {
    height: 12,
    borderRadius: 6,
    backgroundColor: '#EEF2F5',
  },
  placeholderLong: {
    width: '75%',
  },
  placeholderShort: {
    width: '35%',
  },
  dimmed: {
    opacity: 0.6,
  },
  keywordRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: GUTTER,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F5',
  },
  keywordText: {
    flex: 1,
    color: C.ink,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '700',
  },
  productRow: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: GUTTER,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F5',
  },
  productThumb: {
    width: 52,
    height: 52,
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.cardBorder,
    backgroundColor: C.white,
    overflow: 'hidden',
  },
  productText: {
    flex: 1,
    minWidth: 0,
  },
  productTitle: {
    color: C.ink,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
  },
  productBrand: {
    marginTop: 2,
    color: C.muted,
    fontSize: 12,
    lineHeight: 16,
  },
  noSuggestions: {
    alignItems: 'center',
    paddingHorizontal: GUTTER,
    paddingVertical: 40,
  },
  noSuggestionsTitle: {
    color: C.ink,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '700',
  },
  noSuggestionsBody: {
    marginTop: 4,
    color: C.muted,
    fontSize: 13,
    lineHeight: 17,
    textAlign: 'center',
  },
  viewAllBar: {
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: GUTTER,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F5',
    backgroundColor: C.page,
  },
  viewAll: {
    minWidth: 200,
    height: 46,
    paddingHorizontal: 28,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.blue,
  },
  viewAllText: {
    color: C.white,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '700',
  },
});

import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BrandHeader,
  useBrandHeaderScroll,
  useSharedHeaderNavigation,
} from '@/components/header';
import { PrimaryButton } from '@/components/ui';
import { Text } from '@/components/ui/Text';
import { useCartSummary } from '@/features/cart';
import { getAppStackNavigation } from '@/navigation/navigateShared';
import { TAB_BAR_HEIGHT } from '@/navigation/tabBar/PillflyTabBar';
import type { Category } from '@/types/category.types';
import { toCustomerMessage } from '@/utils/customerMessage';

import { buildCategoryLayout, formatCategoryCount } from '../categoryLayout';
import { CategorySearchField } from '../components/CategorySearchField';
import {
  CategoryTileGrid,
  CategoryWideCards,
} from '../components/CategoryTiles';
import { SeasonalStoreBanner } from '../components/SeasonalStoreBanner';
import { useCategories } from '../hooks/useCategories';

const GUTTER = 20;
const INK = '#10263B';
const MUTED = '#6E7F8D';

/** Penpot "04 – Categories". */
export function CategoryScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { lineCount } = useCartSummary();
  const { onPressSearch, onPressCart } = useSharedHeaderNavigation(navigation);
  const { categories, loading, error, retry } = useCategories();
  const { featured, sections } = useMemo(
    () => buildCategoryLayout(categories),
    [categories],
  );
  const rowWidth = width - GUTTER * 2;
  const { onHeaderLayout, statusBarCover } = useBrandHeaderScroll();

  const openCategory = useCallback(
    (category: Category) => {
      getAppStackNavigation(navigation).navigate('CategoryProducts', {
        categoryId: category.id,
        categoryTitle: category.title,
      });
    },
    [navigation],
  );

  const openCamera = useCallback(() => {
    getAppStackNavigation(navigation).navigate('UploadPrescription', {
      openSource: true,
    });
  }, [navigation]);

  const isEmpty = categories.length === 0;

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        contentContainerStyle={{
          paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24,
        }}
        refreshControl={
          <RefreshControl
            refreshing={loading && !isEmpty}
            onRefresh={retry}
            colors={['#215597']}
          />
        }
      >
        <BrandHeader
          onLayout={onHeaderLayout}
          title="Categories"
          cartCount={lineCount}
          onPressCart={onPressCart}
        >
          <View style={styles.search}>
            <CategorySearchField
              onPressSearch={onPressSearch}
              onPressCamera={openCamera}
            />
          </View>
        </BrandHeader>

        {loading && isEmpty ? (
          <View style={styles.status}>
            <ActivityIndicator color="#215597" />
          </View>
        ) : error && isEmpty ? (
          <View style={[styles.block, styles.errorCard]}>
            <Text style={styles.errorText}>{toCustomerMessage(error)}</Text>
            <View style={styles.retry}>
              <PrimaryButton
                label="Retry"
                accessibilityLabel="Retry loading categories"
                onPress={retry}
              />
            </View>
          </View>
        ) : isEmpty ? (
          <Text style={styles.emptyText}>No categories available</Text>
        ) : null}

        {featured ? (
          <View style={[styles.block, styles.featured]}>
            <SeasonalStoreBanner
              store={featured}
              onPress={() => openCategory(featured.category)}
            />
          </View>
        ) : null}

        {sections.map(section => (
          <View key={section.key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text
                style={styles.sectionTitle}
                accessibilityRole="header"
                numberOfLines={1}
              >
                {section.title}
              </Text>
              <Text style={styles.sectionCount}>
                {formatCategoryCount(section.tiles.length)}
              </Text>
            </View>
            {section.layout === 'wide' ? (
              <CategoryWideCards
                tiles={section.tiles}
                width={rowWidth}
                onPress={openCategory}
              />
            ) : (
              <CategoryTileGrid
                tiles={section.tiles}
                width={rowWidth}
                onPress={openCategory}
              />
            )}
          </View>
        ))}
      </ScrollView>
      {statusBarCover}
    </View>
  );
}

// Design (390 × 880): gradient header to y 180 with the search at 116, banner 196–316,
// sections from 334 (title row 20, tiles 18 below), 16 between sections.
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  block: {
    marginTop: 12,
    paddingHorizontal: GUTTER,
  },
  search: {
    marginTop: 12,
  },
  featured: {
    marginTop: 16,
  },
  section: {
    marginTop: 18,
    paddingHorizontal: GUTTER,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  sectionTitle: {
    flexShrink: 1,
    marginRight: 12,
    color: INK,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  sectionCount: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '600',
  },
  status: {
    paddingVertical: 64,
    alignItems: 'center',
  },
  errorCard: {
    marginHorizontal: GUTTER,
    paddingVertical: 20,
    borderRadius: 18,
    backgroundColor: '#F3F8F9',
  },
  errorText: {
    textAlign: 'center',
    color: '#C53B3B',
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
  },
  retry: {
    marginTop: 16,
  },
  emptyText: {
    marginTop: 48,
    textAlign: 'center',
    color: MUTED,
    fontSize: 14,
    lineHeight: 19,
  },
});

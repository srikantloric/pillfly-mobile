import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';

import { PrimaryButton } from '@/components/ui';
import { Text } from '@/components/ui/Text';
import type { Category } from '@/types/category.types';
import { toCustomerMessage } from '@/utils/customerMessage';

// Penpot "Category Grid": 4 columns, 10 apart horizontally, 18 vertically, 20 from the edges.
const COLUMNS = 4;
const COLUMN_GAP = 10;
const ROW_GAP = 18;
const SIDE_PADDING = 20;

type Props = {
  width: number;
  categories: readonly Category[];
  loading: boolean;
  error: Error | null;
  onRetry: () => void;
  onPressCategory: (category: Category) => void;
  onPressSeeAll: () => void;
};

/** "Shop by category" title row and 4-column category grid. */
export function HomeCategorySection({
  width,
  categories,
  loading,
  error,
  onRetry,
  onPressCategory,
  onPressSeeAll,
}: Props) {
  const tileWidth = Math.floor((width - SIDE_PADDING * 2 - COLUMN_GAP * (COLUMNS - 1)) / COLUMNS);

  return (
    <View style={styles.section}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Shop by category</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="See all categories"
          hitSlop={10}
          onPress={onPressSeeAll}
          className="active:opacity-80"
        >
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      {loading && categories.length === 0 ? (
        <View style={styles.state}>
          <ActivityIndicator color="#2F6FA6" />
        </View>
      ) : error && categories.length === 0 ? (
        <View style={[styles.state, styles.errorCard]}>
          <Text style={styles.errorText}>{toCustomerMessage(error)}</Text>
          <View style={styles.retry}>
            <PrimaryButton label="Retry" accessibilityLabel="Retry loading categories" onPress={onRetry} />
          </View>
        </View>
      ) : categories.length === 0 ? (
        <View style={styles.state}>
          <Text style={styles.emptyText}>No categories available</Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {categories.map((category) => (
            <CategoryTile
              key={category.id}
              category={category}
              width={tileWidth}
              onPress={() => onPressCategory(category)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function CategoryTile({
  category,
  width,
  onPress,
}: {
  category: Category;
  width: number;
  onPress: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const cardSize = width - 2;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Browse ${category.title}`}
      onPress={onPress}
      className="active:opacity-80"
      style={[styles.tile, { width }]}
    >
      <View style={[styles.card, { width: cardSize, height: cardSize }]}>
        {category.image && !imageFailed ? (
          <Image
            source={category.image}
            style={styles.image}
            resizeMode="contain"
            onError={() => setImageFailed(true)}
          />
        ) : null}
      </View>
      {/* Capped at the design size: 80 dp tiles can't fit long names ("Supplements")
          once the system font is enlarged, and Android would break words mid-way. */}
      <Text style={styles.label} numberOfLines={2} maxFontSizeMultiplier={1}>
        {category.title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: SIDE_PADDING,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: '#10263B',
    fontSize: 19,
    lineHeight: 23,
    fontWeight: '700',
  },
  seeAll: {
    color: '#2F6FA6',
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  grid: {
    marginTop: 13,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: COLUMN_GAP,
    rowGap: ROW_GAP,
  },
  tile: {
    alignItems: 'center',
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E1E7EC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '80%',
    height: '72%',
  },
  label: {
    // Borrow half the column gap on each side so words like "Supplements" fit.
    alignSelf: 'stretch',
    marginHorizontal: -COLUMN_GAP / 2,
    marginTop: 7,
    color: '#2B3640',
    fontSize: 12.5,
    lineHeight: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  state: {
    marginTop: 13,
    paddingVertical: 24,
    alignItems: 'center',
  },
  errorCard: {
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E1E7EC',
    backgroundColor: '#FFFFFF',
  },
  errorText: {
    color: '#BE123C',
    fontSize: 14,
    textAlign: 'center',
  },
  retry: {
    marginTop: 16,
    alignSelf: 'stretch',
  },
  emptyText: {
    color: '#6E7F8D',
    fontSize: 14,
  },
});

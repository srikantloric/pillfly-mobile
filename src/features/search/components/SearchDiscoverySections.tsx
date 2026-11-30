import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Clock, FilePlus, Upload } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import type { CategoryTile } from '@/features/category';
import type { Category } from '@/types/category.types';

import { SEARCH_COLORS as C } from '../searchTheme';

/** Section title with an optional link on the right ("Clear all", "See all"). */
export function SearchSectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text
        style={styles.sectionTitle}
        accessibilityRole="header"
        numberOfLines={1}
      >
        {title}
      </Text>
      {action && onAction ? (
        <Pressable
          onPress={onAction}
          hitSlop={10}
          accessibilityRole="button"
          className="active:opacity-60"
        >
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Penpot "Recent · …": wrapping chips with a clock. */
export function RecentSearchChips({
  terms,
  onPress,
}: {
  terms: string[];
  onPress: (term: string) => void;
}) {
  return (
    <View style={styles.chips}>
      {terms.map(term => (
        <Pressable
          key={term}
          onPress={() => onPress(term)}
          accessibilityRole="button"
          accessibilityLabel={`Search ${term} again`}
          className="active:opacity-70"
          style={styles.chip}
        >
          <Clock size={14} color={C.muted} strokeWidth={2.2} />
          <Text style={styles.chipText} numberOfLines={1}>
            {term}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Penpot "Rx Upload Card": "Can't find a medicine?" with an Upload button. */
export function PrescriptionPrompt({ onUpload }: { onUpload: () => void }) {
  return (
    <View style={styles.prompt}>
      <View style={styles.promptIcon}>
        <FilePlus size={22} color={C.blue} strokeWidth={2} />
      </View>
      <View style={styles.promptCopy}>
        <Text style={styles.promptTitle}>Can't find a medicine?</Text>
        <Text style={styles.promptBody}>
          Upload a prescription and we'll find it for you
        </Text>
      </View>
      <Pressable
        onPress={onUpload}
        accessibilityRole="button"
        accessibilityLabel="Upload a prescription"
        className="active:opacity-80"
        style={styles.uploadButton}
      >
        <Upload size={14} color={C.white} strokeWidth={2.4} />
        <Text style={styles.uploadText}>Upload</Text>
      </Pressable>
    </View>
  );
}

const CATEGORY_GAP = 12;

/** Penpot "Shop by category": four tiles with the Categories screen's art and colours. */
export function SearchCategoryRow({
  tiles,
  width,
  onPress,
}: {
  tiles: CategoryTile[];
  /** Row width inside the page gutters. */
  width: number;
  onPress: (category: Category) => void;
}) {
  const tileWidth = Math.floor((width - CATEGORY_GAP * 3) / 4);
  const imageSize = Math.round(tileWidth * 0.69);

  return (
    <View style={styles.categoryRow}>
      {tiles.map(tile => {
        const source = tile.visual.image ?? tile.category.image;
        return (
          <Pressable
            key={tile.category.id}
            onPress={() => onPress(tile.category)}
            accessibilityRole="button"
            accessibilityLabel={tile.title}
            className="active:opacity-75"
            style={{ width: tileWidth }}
          >
            <View
              style={[
                styles.categoryTile,
                { backgroundColor: tile.visual.tileBg },
                tile.visual.bordered && styles.categoryTileBordered,
              ]}
            >
              {source ? (
                <Image
                  source={source}
                  style={{ width: imageSize, height: imageSize }}
                  resizeMode="contain"
                />
              ) : null}
            </View>
            <Text
              style={styles.categoryLabel}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {tile.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}


// Design (390 wide): chips 36 tall 8 apart; prompt 350 × 88; tiles 78 × 72 with the
// name 8 below. "Order again" cards live in @/features/order/components/OrderAgainRow.
const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    flexShrink: 1,
    marginRight: 12,
    color: C.ink,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  sectionAction: {
    color: C.blue,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    height: 36,
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 12,
    paddingRight: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.chipBorder,
    backgroundColor: C.white,
  },
  chipText: {
    flexShrink: 1,
    color: C.ink,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '600',
  },
  prompt: {
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingLeft: 14,
    paddingRight: 16,
    borderRadius: 18,
    backgroundColor: C.promptFill,
  },
  promptIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.white,
  },
  promptCopy: {
    flex: 1,
    marginLeft: 12,
    marginRight: 10,
  },
  promptTitle: {
    color: C.ink,
    fontSize: 14.5,
    lineHeight: 18,
    fontWeight: '800',
  },
  promptBody: {
    marginTop: 4,
    color: C.muted,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  uploadButton: {
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 17,
    backgroundColor: C.blue,
  },
  uploadText: {
    color: C.white,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: CATEGORY_GAP,
  },
  categoryTile: {
    height: 72,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTileBordered: {
    borderWidth: 1,
    borderColor: '#E3EBEF',
  },
  categoryLabel: {
    marginTop: 8,
    marginHorizontal: -5,
    color: C.ink,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

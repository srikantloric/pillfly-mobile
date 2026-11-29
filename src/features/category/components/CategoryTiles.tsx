import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import type { Category } from '@/types/category.types';

import type { CategoryBadge, CategoryTile } from '../categoryLayout';

const INK = '#10263B';
const GAP = 12;

const BADGE_COLORS: Record<CategoryBadge['tone'], string> = {
  teal: '#1F7F6E',
  blue: '#215597',
};

function Badge({ badge, outlined }: { badge: CategoryBadge; outlined?: boolean }) {
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: BADGE_COLORS[badge.tone] },
        outlined && styles.badgeOutlined,
      ]}
    >
      {/* Fixed size: a tiny pill on a 78 pt tile has no room to grow with system text. */}
      <Text style={styles.badgeText} allowFontScaling={false} numberOfLines={1}>
        {badge.label}
      </Text>
    </View>
  );
}

function TileImage({ tile, size }: { tile: CategoryTile; size: number }) {
  const source = tile.visual.image ?? tile.category.image;
  if (!source) {
    return null;
  }
  return (
    <Image
      source={source}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
    />
  );
}

type Props = {
  tiles: CategoryTile[];
  /** Usable row width (screen width minus the page gutters). */
  width: number;
  onPress: (category: Category) => void;
};

/**
 * Penpot "Category · …" in a 4-column grid: a soft-coloured square with the product art
 * and the name underneath. Rows wrap if a section has more than four.
 */
export function CategoryTileGrid({ tiles, width, onPress }: Props) {
  const tileSize = Math.floor((width - GAP * 3) / 4);
  const imageSize = Math.round(tileSize * 0.74);

  return (
    <View style={styles.grid}>
      {tiles.map((tile) => (
        <Pressable
          key={tile.category.id}
          onPress={() => onPress(tile.category)}
          accessibilityRole="button"
          accessibilityLabel={tile.title}
          className="active:opacity-75"
          style={{ width: tileSize }}
        >
          <View
            style={[
              styles.tile,
              { width: tileSize, height: tileSize, backgroundColor: tile.visual.tileBg },
              tile.visual.bordered && styles.tileBordered,
            ]}
          >
            <TileImage tile={tile} size={imageSize} />
          </View>
          {tile.visual.badge ? (
            <View style={styles.gridBadge}>
              <Badge badge={tile.visual.badge} outlined />
            </View>
          ) : null}
          <Text
            style={styles.gridLabel}
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            {tile.title}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Penpot "Family care" cards: two wide tiles with a white thumbnail and the name. */
export function CategoryWideCards({ tiles, width, onPress }: Props) {
  const cardWidth = Math.floor((width - GAP) / 2);

  return (
    <View style={styles.grid}>
      {tiles.map((tile) => (
        <Pressable
          key={tile.category.id}
          onPress={() => onPress(tile.category)}
          accessibilityRole="button"
          accessibilityLabel={tile.title}
          className="active:opacity-75"
          style={[styles.card, { width: cardWidth, backgroundColor: tile.visual.tileBg }]}
        >
          <View style={styles.thumb}>
            <TileImage tile={tile} size={44} />
          </View>
          <Text style={styles.cardLabel} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8}>
            {tile.title}
          </Text>
          {tile.visual.badge ? (
            <View style={styles.cardBadge}>
              <Badge badge={tile.visual.badge} />
            </View>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}

// Design: tiles 78 × 78 (13 apart), art 58 wide, name 8 below; cards 169 × 80 with a
// 56 thumbnail at 12,12 and the name at 78.
const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: GAP,
    rowGap: 16,
  },
  tile: {
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBordered: {
    borderWidth: 1,
    borderColor: '#E3EBEF',
  },
  // The pill's fill starts 9 above and 4 in from the tile; its 2 pt ring sits outside that.
  gridBadge: {
    position: 'absolute',
    top: -11,
    left: 2,
  },
  // Reaches 5 pt into the gaps either side so long words ("Supplements") fit whole.
  gridLabel: {
    marginTop: 8,
    marginHorizontal: -5,
    color: INK,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  badge: {
    height: 18,
    paddingHorizontal: 8,
    borderRadius: 10,
    justifyContent: 'center',
  },
  badgeOutlined: {
    height: 22,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 11,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  card: {
    minHeight: 80,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 18,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  cardLabel: {
    flex: 1,
    marginLeft: 10,
    color: INK,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '700',
  },
  cardBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
});

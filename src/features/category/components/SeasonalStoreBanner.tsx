import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import {
  ArrowRight,
  Droplet,
  Snowflake,
  Sparkle,
  type LucideIcon,
} from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import type { SeasonalStore } from '../categoryLayout';

const BANNER_FILL = '#EAF0F8';
const BRAND_BLUE = '#215597';
const MUTED = '#6E7F8D';
const HERO_IMAGE = require('@/assets/categories/vitamin-store.webp');
const SIDE_IMAGE = require('@/assets/categories/personal-care.webp');

const SEASON_ICON: Record<SeasonalStore['season'], LucideIcon> = {
  winter: Snowflake,
  monsoon: Droplet,
  summer: Sparkle,
  other: Sparkle,
};

// Faint season symbols behind the copy (design: one large, three small).
const DECORATIONS = [
  { left: 120, top: -34, size: 120, opacity: 0.05 },
  { left: 196, top: 18, size: 10, opacity: 0.14 },
  { left: 182, top: 96, size: 8, opacity: 0.12 },
  { left: 336, top: 98, size: 9, opacity: 0.13 },
];

type Props = {
  store: SeasonalStore;
  onPress: () => void;
};

/** Penpot "Featured · Winter Store": the current seasonal store as a light blue banner. */
export function SeasonalStoreBanner({ store, onPress }: Props) {
  const Icon = SEASON_ICON[store.season];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${store.title}. ${store.subtitle}. Shop now`}
      className="active:opacity-90"
      style={styles.banner}
    >
      <View style={[styles.circle, styles.circleLarge]} />
      <View style={[styles.circle, styles.circleSmall]} />
      {DECORATIONS.map(d => (
        <View
          key={`${d.left}-${d.top}`}
          style={[styles.decoration, { left: d.left, top: d.top }]}
        >
          <Icon
            size={d.size}
            color={`rgba(33, 85, 151, ${d.opacity})`}
            strokeWidth={d.size > 40 ? 1.2 : 1.6}
          />
        </View>
      ))}

      <View style={styles.copy}>
        <View style={styles.badge}>
          <Text style={styles.badgeText} numberOfLines={1}>
            {store.badge}
          </Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {store.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {store.subtitle}
        </Text>
        <View style={styles.cta}>
          <Text style={styles.ctaText}>Shop now</Text>
          <ArrowRight size={14} color={BRAND_BLUE} strokeWidth={2.4} />
        </View>
      </View>

      <View style={styles.hero}>
        <Image
          source={HERO_IMAGE}
          style={styles.heroImage}
          resizeMode="contain"
        />
      </View>
      <View style={styles.side}>
        <Image
          source={SIDE_IMAGE}
          style={styles.sideImage}
          resizeMode="contain"
        />
      </View>
    </Pressable>
  );
}

// Design (350 × 120): copy at 18; product circles 96 at 240,12 and 52 at 222,62;
// accents 170 at 214,-36 and 90 at 150,70.
const styles = StyleSheet.create({
  banner: {
    height: 120,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: BANNER_FILL,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
  },
  circleLarge: {
    right: -34,
    top: -36,
    width: 170,
    height: 170,
    backgroundColor: '#D5E3F2',
  },
  circleSmall: {
    left: 150,
    top: 70,
    width: 90,
    height: 90,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  decoration: {
    position: 'absolute',
  },
  copy: {
    position: 'absolute',
    left: 18,
    top: 16,
    right: 128,
  },
  badge: {
    alignSelf: 'flex-start',
    height: 18,
    paddingHorizontal: 8,
    borderRadius: 10,
    justifyContent: 'center',
    backgroundColor: BRAND_BLUE,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  title: {
    marginTop: 8,
    color: BRAND_BLUE,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  subtitle: {
    marginTop: 3,
    color: MUTED,
    fontSize: 12.5,
    lineHeight: 15,
    fontWeight: '500',
  },
  cta: {
    marginTop: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ctaText: {
    color: BRAND_BLUE,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  hero: {
    position: 'absolute',
    right: 14,
    top: 12,
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  heroImage: {
    width: 64,
    height: 58,
  },
  side: {
    position: 'absolute',
    right: 73,
    top: 59,
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 3,
    borderColor: BANNER_FILL,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  sideImage: {
    width: 34,
    height: 31,
  },
});

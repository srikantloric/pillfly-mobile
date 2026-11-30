import type { ImageSourcePropType } from 'react-native';

import type { Category } from '@/types/category.types';

/**
 * Categories screen layout, from Penpot "Pillfly V1.0" › "04 – Categories". The catalog
 * API decides which categories exist; this file decides where each one goes and how its
 * tile looks, matched by slug. Categories not listed here go in a final "More" section.
 */

export type CategoryBadge = { label: string; tone: 'teal' | 'blue' };

export type CategoryVisual = {
  /** Cut-out product art; falls back to the API image when missing. */
  image?: ImageSourcePropType;
  tileBg: string;
  /** Thin border for white tiles. */
  bordered?: boolean;
  badge?: CategoryBadge;
};

export type CategorySectionLayout = 'grid' | 'wide';

type SectionDefinition = {
  key: string;
  title: string;
  layout: CategorySectionLayout;
  slugs: readonly string[];
};

export const CATEGORY_SECTIONS: readonly SectionDefinition[] = [
  {
    key: 'health',
    title: 'Health & medicines',
    layout: 'grid',
    slugs: ['health-must-haves', 'health-concern', 'healthcare-devices', 'vitamins-supplements'],
  },
  {
    key: 'personal',
    title: 'Personal care & wellness',
    layout: 'grid',
    slugs: ['personal-care', 'skin-care', 'sexual-wellness', 'sports-nutrition'],
  },
  {
    key: 'family',
    title: 'Family care',
    layout: 'wide',
    slugs: ['mobility-elderly-care', 'pet-care'],
  },
];

const BLUE_TINT = '#EAF0F8';
const MINT_TINT = '#E4F4F0';
const SKY_TINT = '#E6F2F7';
const SAGE_TINT = '#EEF5F5';

const CATEGORY_VISUALS: Record<string, CategoryVisual> = {
  'health-must-haves': {
    image: require('@/assets/categories/must-have.webp'),
    tileBg: BLUE_TINT,
    badge: { label: 'TRENDING', tone: 'teal' },
  },
  'health-concern': {
    image: require('@/assets/categories/health-concerns.webp'),
    tileBg: MINT_TINT,
  },
  'healthcare-devices': {
    image: require('@/assets/categories/healthcare-device.webp'),
    tileBg: SKY_TINT,
  },
  'vitamins-supplements': {
    image: require('@/assets/categories/vitamin-store.webp'),
    tileBg: '#FFFFFF',
    bordered: true,
  },
  'personal-care': {
    image: require('@/assets/categories/personal-care.webp'),
    tileBg: SKY_TINT,
  },
  'skin-care': {
    image: require('@/assets/categories/skin-care.webp'),
    tileBg: SAGE_TINT,
  },
  'sexual-wellness': {
    image: require('@/assets/categories/sexual-wellness.webp'),
    tileBg: BLUE_TINT,
  },
  'sports-nutrition': {
    image: require('@/assets/categories/sports-nutrition.webp'),
    tileBg: MINT_TINT,
  },
  'mobility-elderly-care': {
    image: require('@/assets/categories/mobility-elderly.webp'),
    tileBg: BLUE_TINT,
  },
  'pet-care': {
    image: require('@/assets/categories/pet-care.webp'),
    tileBg: MINT_TINT,
    badge: { label: 'NEW', tone: 'blue' },
  },
};

const FALLBACK_TINTS = [BLUE_TINT, MINT_TINT, SKY_TINT, SAGE_TINT];

/** Display names where the catalog's wording differs from the design. */
const DISPLAY_TITLES: Record<string, string> = {
  'health-concern': 'Health Concerns',
};

export type CategoryTile = {
  category: Category;
  title: string;
  visual: CategoryVisual;
};

export type CategorySection = {
  key: string;
  title: string;
  layout: CategorySectionLayout;
  tiles: CategoryTile[];
};

export type SeasonalStore = {
  category: Category;
  season: 'winter' | 'monsoon' | 'summer' | 'other';
  /** Small white pill, e.g. "WINTER STORE". */
  badge: string;
  title: string;
  subtitle: string;
};

export type CategoryScreenLayout = {
  featured: SeasonalStore | null;
  sections: CategorySection[];
};

/** Seasonal stores ("winter-store", "monsoon-store", …) become the featured banner. */
export function isSeasonalStore(category: Category): boolean {
  return /-store$/.test(category.slug ?? '');
}

const SEASON_COPY: Record<Exclude<SeasonalStore['season'], 'other'>, { title: string; subtitle: string }> = {
  winter: { title: 'Winter Care', subtitle: 'Cold, cough & immunity care' },
  monsoon: { title: 'Monsoon Care', subtitle: 'Fever, cold & immunity care' },
  summer: { title: 'Summer Care', subtitle: 'Hydration, sun & skin care' },
};

export function toSeasonalStore(category: Category): SeasonalStore {
  const slug = category.slug ?? '';
  const season = (['winter', 'monsoon', 'summer'] as const).find((name) => slug.startsWith(name)) ?? 'other';
  const copy =
    season === 'other'
      ? { title: category.title, subtitle: category.description ?? 'Seasonal essentials' }
      : SEASON_COPY[season];
  return { category, season, badge: category.title.toUpperCase(), ...copy };
}

/** A category's tile: its art, colours, badge and display name (by slug). */
export function categoryTile(category: Category, index = 0): CategoryTile {
  const slug = category.slug ?? '';
  const visual = CATEGORY_VISUALS[slug] ?? {
    tileBg: FALLBACK_TINTS[index % FALLBACK_TINTS.length],
  };
  return { category, title: DISPLAY_TITLES[slug] ?? category.title, visual };
}

/**
 * Splits the catalog's root categories into the featured seasonal store and the
 * designed sections. Sections keep their designed order; empty ones are dropped.
 */
export function buildCategoryLayout(categories: readonly Category[]): CategoryScreenLayout {
  const bySlug = new Map<string, Category>();
  for (const category of categories) {
    if (category.slug) {
      bySlug.set(category.slug, category);
    }
  }

  const store = categories.find(isSeasonalStore);
  const placed = new Set<Category>(store ? [store] : []);

  const sections: CategorySection[] = [];
  for (const definition of CATEGORY_SECTIONS) {
    const members = definition.slugs
      .map((slug) => bySlug.get(slug))
      .filter((category): category is Category => Boolean(category));
    members.forEach((category) => placed.add(category));
    if (members.length > 0) {
      sections.push({
        key: definition.key,
        title: definition.title,
        layout: definition.layout,
        tiles: members.map((category, index) => categoryTile(category, index)),
      });
    }
  }

  const rest = categories.filter((category) => !placed.has(category));
  if (rest.length > 0) {
    sections.push({ key: 'more', title: 'More categories', layout: 'grid', tiles: rest.map((category, index) => categoryTile(category, index)) });
  }

  return { featured: store ? toSeasonalStore(store) : null, sections };
}

export function formatCategoryCount(count: number): string {
  return count === 1 ? '1 category' : `${count} categories`;
}

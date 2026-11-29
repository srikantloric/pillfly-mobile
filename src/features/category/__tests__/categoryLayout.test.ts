import type { Category } from '@/types/category.types';

import { buildCategoryLayout, formatCategoryCount, toSeasonalStore } from '../categoryLayout';

function category(slug: string, title = slug): Category {
  return { id: `id-${slug}`, slug, title, tileBg: '#EEF6F5' };
}

// The live catalog's root categories as of 2026-11-30, in API order.
const CATALOG = [
  category('health-must-haves', 'Health Must Haves'),
  category('sexual-wellness', 'Sexual Wellness'),
  category('personal-care', 'Personal Care'),
  category('vitamins-supplements', 'Vitamins & Supplements'),
  category('monsoon-store', 'Monsoon Store'),
  category('healthcare-devices', 'Healthcare Devices'),
  category('sports-nutrition', 'Sports Nutrition'),
  category('skin-care', 'Skin Care'),
  category('mobility-elderly-care', 'Mobility & Elderly Care'),
  category('health-concern', 'Health Concern'),
  category('pet-care', 'Pet Care'),
];

describe('buildCategoryLayout', () => {
  it('places the catalog in the designed sections and order', () => {
    const { sections } = buildCategoryLayout(CATALOG);
    expect(sections.map((s) => [s.title, s.tiles.map((t) => t.title)])).toEqual([
      [
        'Health & medicines',
        ['Health Must Haves', 'Health Concerns', 'Healthcare Devices', 'Vitamins & Supplements'],
      ],
      [
        'Personal care & wellness',
        ['Personal Care', 'Skin Care', 'Sexual Wellness', 'Sports Nutrition'],
      ],
      ['Family care', ['Mobility & Elderly Care', 'Pet Care']],
    ]);
    expect(sections[2].layout).toBe('wide');
  });

  it('features the seasonal store instead of listing it', () => {
    const { featured, sections } = buildCategoryLayout(CATALOG);
    expect(featured?.category.slug).toBe('monsoon-store');
    expect(featured?.badge).toBe('MONSOON STORE');
    const listed = sections.flatMap((s) => s.tiles.map((t) => t.category.slug));
    expect(listed).not.toContain('monsoon-store');
  });

  it('puts categories the design does not know into "More categories"', () => {
    const { sections } = buildCategoryLayout([...CATALOG, category('baby-care', 'Baby Care')]);
    const more = sections[sections.length - 1];
    expect(more.title).toBe('More categories');
    expect(more.tiles.map((t) => t.title)).toEqual(['Baby Care']);
    expect(more.tiles[0].visual.image).toBeUndefined();
  });

  it('drops sections whose categories are missing', () => {
    const { sections, featured } = buildCategoryLayout([category('skin-care', 'Skin Care')]);
    expect(featured).toBeNull();
    expect(sections.map((s) => s.key)).toEqual(['personal']);
  });
});

describe('toSeasonalStore', () => {
  it('uses the designed copy for winter', () => {
    expect(toSeasonalStore(category('winter-store', 'Winter Store'))).toMatchObject({
      season: 'winter',
      badge: 'WINTER STORE',
      title: 'Winter Care',
      subtitle: 'Cold, cough & immunity care',
    });
  });

  it('falls back to the category name for other stores', () => {
    expect(toSeasonalStore(category('festive-store', 'Festive Store'))).toMatchObject({
      season: 'other',
      title: 'Festive Store',
      subtitle: 'Seasonal essentials',
    });
  });
});

describe('formatCategoryCount', () => {
  it('uses the singular for one', () => {
    expect(formatCategoryCount(1)).toBe('1 category');
    expect(formatCategoryCount(4)).toBe('4 categories');
  });
});

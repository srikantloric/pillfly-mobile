import type { Product } from '@/features/product/types/product';

import { getProductPricing } from './productDisplay';

export type ProductSort = 'relevance' | 'price-asc' | 'price-desc' | 'discount';

export const PRODUCT_SORT_OPTIONS: { id: ProductSort; label: string }[] = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'discount', label: 'Biggest discount' },
];

export function productSortLabel(sort: ProductSort): string {
  return PRODUCT_SORT_OPTIONS.find(option => option.id === sort)?.label ?? 'Relevance';
}

function salePrice(product: Product): number | undefined {
  return getProductPricing(product)?.salePrice;
}

function percentOff(product: Product): number {
  const pricing = getProductPricing(product);
  if (!pricing || pricing.mrp <= 0 || pricing.salePrice >= pricing.mrp) {
    return 0;
  }
  return (pricing.mrp - pricing.salePrice) / pricing.mrp;
}

/**
 * Products in the chosen order. "Relevance" keeps the catalog's order; the others keep it
 * for ties. Products without a price go last.
 */
export function sortProducts(products: readonly Product[], sort: ProductSort): Product[] {
  if (sort === 'relevance') {
    return [...products];
  }

  const indexed = products.map((product, index) => ({ product, index }));
  indexed.sort((a, b) => {
    let order = 0;
    if (sort === 'discount') {
      order = percentOff(b.product) - percentOff(a.product);
    } else {
      const left = salePrice(a.product);
      const right = salePrice(b.product);
      if (left == null || right == null) {
        order = left == null ? (right == null ? 0 : 1) : -1;
      } else {
        order = sort === 'price-asc' ? left - right : right - left;
      }
    }
    return order !== 0 ? order : a.index - b.index;
  });
  return indexed.map(entry => entry.product);
}

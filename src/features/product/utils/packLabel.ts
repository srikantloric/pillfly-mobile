import type { Product } from '@/features/product/types/product';
import {
  getDefaultVariant,
  isMedicineProduct,
} from '@/features/product/utils/productDisplay';

const UNIT_NAMES: Partial<Record<string, string>> = {
  STRIP: 'Strip',
  BOTTLE: 'Bottle',
  BOX: 'Box',
  PCS: 'Pack',
};

/**
 * Short pack line for product cards: "Strip of 15" for medicines, the bought option's
 * value ("60G") for other products. Undefined when the catalog has nothing to show.
 */
export function formatPackLabel(
  product: Product,
  variantId?: string,
): string | undefined {
  if (isMedicineProduct(product)) {
    const size = product.medicineDetails.packSize.trim();
    if (!size) {
      return undefined;
    }
    const unit = UNIT_NAMES[product.medicineDetails.unit];
    return unit ? `${unit} of ${size}` : size;
  }

  const variant =
    product.variants.find(item => item.id === variantId) ??
    getDefaultVariant(product);
  if (!variant) {
    return undefined;
  }
  for (const option of product.variantOptions) {
    const value = option.values.find(item =>
      variant.optionValueIds.includes(item.id),
    );
    if (value?.value.trim()) {
      return value.value.trim();
    }
  }
  return undefined;
}

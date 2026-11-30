import { productService } from "@/features/product/services/product.service";
import type { ProductVariant } from "@/features/product/types/product";
import { formatPackLabel } from "@/features/product/utils/packLabel";
import {
  formatInr,
  getProductImageUrl,
  getProductPricing,
  isHealthcareProduct,
} from "@/features/product/utils/productDisplay";
import { isVariantAvailable } from "@/features/product/utils/variantSelection";

import type { CartBill, CartLineItem, ResolvedCartLine } from "../types/cart.types";

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/** "₹206" for whole rupees, "₹44.50" otherwise. */
export function formatRupees(amount: number): string {
  return formatInr(amount).replace(/\.00$/, "");
}

/** Whole-number "% off" of the MRP; 0 when there is no discount. */
export function discountPercentOff(mrp: number, salePrice: number): number {
  if (mrp <= 0 || salePrice >= mrp) {
    return 0;
  }
  return Math.round(((mrp - salePrice) / mrp) * 100);
}

function variantPricing(variant: ProductVariant) {
  const salePrice = variant.sellingPrice ?? variant.mrp;
  if (!isVariantAvailable(variant) && variant.mrp === 0 && salePrice === 0) {
    return null;
  }

  return {
    mrp: variant.mrp,
    salePrice,
    discountPercent: variant.discount ?? 0,
  };
}

export function resolveCartLines(items: readonly CartLineItem[]): ResolvedCartLine[] {
  const lines: ResolvedCartLine[] = [];

  for (const item of items) {
    const product = productService.getProductById(item.productId);
    if (!product) {
      continue;
    }

    let pricing = getProductPricing(product);
    const subtitle = formatPackLabel(product, item.variantId);
    let imageUrl = getProductImageUrl(product);

    if (isHealthcareProduct(product) && item.variantId) {
      const variant = product.variants.find((entry) => entry.id === item.variantId);
      if (variant) {
        const selectedPricing = variantPricing(variant);
        if (!selectedPricing) {
          continue;
        }

        pricing = selectedPricing;
        imageUrl = variant.images[0]?.url ?? imageUrl;
      }
    }

    if (!pricing) {
      continue;
    }

    lines.push({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      title: product.title,
      subtitle,
      imageUrl,
      mrp: pricing.mrp,
      salePrice: pricing.salePrice,
      lineTotal: roundMoney(pricing.salePrice * item.quantity),
    });
  }

  return lines;
}

export function buildCartBill(items: readonly CartLineItem[]): CartBill | null {
  const resolved = resolveCartLines(items);

  if (resolved.length === 0) {
    return null;
  }

  const mrpTotal = roundMoney(
    resolved.reduce((sum, line) => sum + line.mrp * line.quantity, 0),
  );
  const discountedValue = roundMoney(
    resolved.reduce((sum, line) => sum + line.lineTotal, 0),
  );
  const discountTotal = roundMoney(mrpTotal - discountedValue);
  const amountToPay = discountedValue;
  const savingsTotal = discountTotal;

  return {
    mrpTotal,
    discountTotal,
    discountedValue,
    amountToPay,
    savingsTotal,
  };
}

export function formatCartTotal(amount: number): string {
  return formatRupees(amount);
}

export function getCartItemCount(items: readonly CartLineItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartLineCount(items: readonly CartLineItem[]): number {
  return items.length;
}

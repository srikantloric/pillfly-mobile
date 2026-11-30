import type { CustomerAddress } from "@/features/address/types/address.types";

export type CartLineItem = {
  productId: string;
  variantId?: string;
  quantity: number;
};

export type DeliveryAddress = CustomerAddress;

export type CartBill = {
  mrpTotal: number;
  discountTotal: number;
  discountedValue: number;
  amountToPay: number;
  savingsTotal: number;
};

export type ResolvedCartLine = {
  productId: string;
  variantId?: string;
  quantity: number;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  mrp: number;
  salePrice: number;
  lineTotal: number;
};

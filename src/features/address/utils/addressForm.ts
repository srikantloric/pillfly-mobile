import { normalizeIndianMobile } from "@/features/auth/utils/phoneValidation";

import type { AddressInput, AddressLabel, CustomerAddress } from "../types/address.types";

/**
 * The Add Address form (Penpot "10 – Add Address"). The API has one free second line,
 * so the floor and the area picked on the map share `addressLine2` ("Floor 2, Baner").
 */
export type AddressFormValues = {
  label: AddressLabel;
  recipientName: string;
  phoneNumber: string;
  /** House / flat no. & building. */
  addressLine1: string;
  floor: string;
  /** Area / locality from the map, e.g. "Chidoba Nagar, Baner". */
  area: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
};

export type AddressFormErrors = Partial<Record<keyof AddressFormValues, string>>;

export function emptyAddressForm(): AddressFormValues {
  return {
    label: "HOME",
    recipientName: "",
    phoneNumber: "",
    addressLine1: "",
    floor: "",
    area: "",
    landmark: "",
    city: "",
    state: "",
    postalCode: "",
  };
}

const FLOOR_PART = /^\s*([^,]*\bfloor\b[^,]*)\s*(?:,\s*|$)/i;

/** "2" → "Floor 2"; "Ground floor" stays as typed. */
function floorText(floor: string): string {
  const value = floor.trim();
  if (!value) {
    return "";
  }
  return /\bfloor\b/i.test(value) ? value : `Floor ${value}`;
}

/** Joins the floor and the map area into the API's second address line. */
export function composeAddressLine2(floor: string, area: string): string {
  return [floorText(floor), area.trim()].filter(Boolean).join(", ");
}

/** Splits a saved second line back into floor and area (the reverse of composeAddressLine2). */
export function splitAddressLine2(line2: string | undefined): { floor: string; area: string } {
  const value = (line2 ?? "").trim();
  const match = FLOOR_PART.exec(value);
  if (!match) {
    return { floor: "", area: value };
  }
  const floor = match[1].trim().replace(/^floor\s+/i, "");
  return { floor, area: value.slice(match[0].length).trim() };
}

export function addressToFormValues(address: CustomerAddress): AddressFormValues {
  const phone = normalizeIndianMobile(address.phoneNumber);
  const { floor, area } = splitAddressLine2(address.addressLine2);

  return {
    label: address.label,
    recipientName: address.recipientName,
    phoneNumber: phone.ok ? phone.mobile : address.phoneNumber,
    addressLine1: address.addressLine1,
    floor,
    area,
    landmark: address.landmark ?? "",
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
  };
}

export function validateAddressForm(values: AddressFormValues): AddressFormErrors {
  const errors: AddressFormErrors = {};
  const phone = normalizeIndianMobile(values.phoneNumber);

  if (!values.addressLine1.trim()) {
    errors.addressLine1 = "Enter the house or flat number and building.";
  }
  if (!/^\d{6}$/.test(values.postalCode.trim())) {
    errors.postalCode = "Enter a 6-digit PIN code.";
  }
  if (!values.city.trim()) {
    errors.city = "Enter the city.";
  }
  if (!values.state.trim()) {
    errors.state = "Enter the state.";
  }
  if (!values.recipientName.trim()) {
    errors.recipientName = "Enter the receiver's name.";
  }
  if (!phone.ok) {
    errors.phoneNumber = "Enter a valid 10-digit mobile number.";
  }

  return errors;
}

export function toAddressInput(values: AddressFormValues): AddressInput {
  const phone = normalizeIndianMobile(values.phoneNumber);
  return {
    label: values.label,
    recipientName: values.recipientName.trim(),
    phoneNumber: phone.ok ? phone.mobile : values.phoneNumber.trim(),
    addressLine1: values.addressLine1.trim(),
    addressLine2: composeAddressLine2(values.floor, values.area),
    landmark: values.landmark.trim(),
    city: values.city.trim(),
    state: values.state.trim(),
    postalCode: values.postalCode.trim(),
  };
}

/** "RS" for "Rahul Sharma"; the last two digits when there's no name. */
export function receiverInitials(name: string, phone: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length > 0) {
    return words
      .slice(0, 2)
      .map(word => word[0]?.toUpperCase() ?? "")
      .join("");
  }
  return phone.replace(/\D/g, "").slice(-2);
}

import { Linking } from "react-native";

export const SUPPORT_WHATSAPP_URL = "https://wa.me/911234567890";
/** Toll-free order line, as shown on the Home prescription card. */
export const SUPPORT_PHONE_DISPLAY = "1800 103 7455";
export const SUPPORT_PHONE_URL = "tel:18001037455";

export function openSupportWhatsApp(): void {
  Linking.openURL(SUPPORT_WHATSAPP_URL).catch(() => undefined);
}

export function openSupportPhone(): void {
  Linking.openURL(SUPPORT_PHONE_URL).catch(() => undefined);
}

import { Linking } from "react-native";

// Pillfly order and support line: 82402 19337 (India, +91). Calls and WhatsApp
// both go to this number; keep the three values below in step.

/**
 * Shown in the app, grouped the usual Indian mobile way: "+91 82402 19337".
 * Non-breaking spaces keep the number on one line when the text wraps.
 */
export const SUPPORT_PHONE_DISPLAY = "+91 82402 19337";
export const SUPPORT_PHONE_URL = "tel:+918240219337";
export const SUPPORT_WHATSAPP_URL = "https://wa.me/918240219337";

/**
 * Opens a WhatsApp chat with support; `message` pre-fills the text box.
 * wa.me links open the WhatsApp app, or the browser when it isn't installed.
 */
export function openSupportWhatsApp(message?: string): void {
  const url = message
    ? `${SUPPORT_WHATSAPP_URL}?text=${encodeURIComponent(message)}`
    : SUPPORT_WHATSAPP_URL;
  Linking.openURL(url).catch(() => undefined);
}

export function openSupportPhone(): void {
  Linking.openURL(SUPPORT_PHONE_URL).catch(() => undefined);
}

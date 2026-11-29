const PERMITTED_FORMAT_CHARS = /[\s\-().]/g;

export type PhoneValidationResult =
  | { ok: true; mobile: string }
  | { ok: false; message: string };

function isAllDigits(value: string): boolean {
  return /^[0-9]+$/.test(value);
}

function isValidIndianSubscriber(digits: string): boolean {
  return digits.length === 10 && /^[6-9]/.test(digits);
}

export function normalizeIndianMobile(input: string): PhoneValidationResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return { ok: false, message: "Enter a valid Indian mobile number" };
  }

  const withoutFormat = trimmed.replace(PERMITTED_FORMAT_CHARS, "");

  if (!withoutFormat) {
    return { ok: false, message: "Enter a valid Indian mobile number" };
  }

  let digits: string;

  if (withoutFormat.startsWith("+")) {
    if (!withoutFormat.startsWith("+91")) {
      return { ok: false, message: "Enter a valid Indian mobile number" };
    }
    digits = withoutFormat.slice(3);
  } else if (withoutFormat.startsWith("91") && withoutFormat.length === 12) {
    digits = withoutFormat.slice(2);
  } else {
    digits = withoutFormat;
  }

  if (!isAllDigits(digits) || !isValidIndianSubscriber(digits)) {
    return { ok: false, message: "Enter a valid Indian mobile number" };
  }

  return { ok: true, mobile: digits };
}

/** "9779080633" → "97790 80633", the usual 5 + 5 grouping, for the input box. */
export function formatMobileForInput(digits: string): string {
  return digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
}

/** "9779080633" → "+91 97790 80633". */
export function formatMobileForDisplay(mobile: string): string {
  return `+91 ${formatMobileForInput(mobile)}`;
}

/**
 * The digits to keep after the user edits the formatted mobile box: drops the space
 * and anything else that isn't a digit, strips a pasted +91 or 0 prefix, and keeps
 * at most 10 digits. Backspacing over the space removes the digit before it, so the
 * key never seems to do nothing.
 */
export function mobileDigitsFromInput(text: string, previousDigits: string): string {
  let digits = text.replace(/\D/g, "");

  if (digits === previousDigits && text.length < formatMobileForInput(previousDigits).length) {
    return previousDigits.slice(0, 4) + previousDigits.slice(5);
  }

  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  return digits.slice(0, 10);
}

export function isValidOtp(otp: string): boolean {
  return /^\d{6}$/.test(otp);
}

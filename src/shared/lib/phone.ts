/** Same rule as `RegisterRequest.phone` in the API contract. */
export const E164_PATTERN = /^\+[1-9]\d{7,14}$/;

export type PhoneCountry = {
  /** ISO 3166-1 alpha-2, e.g. `JO`. */
  code: string;
  /** Arabic name shown in the country list. */
  name: string;
  /** Calling code without `+`, e.g. `962`. */
  dialCode: string;
};

/** Countries offered by `PhoneInput`, in display order. */
export const PHONE_COUNTRIES = [
  { code: 'JO', name: 'الأردن', dialCode: '962' },
  { code: 'SY', name: 'سوريا', dialCode: '963' },
  { code: 'LB', name: 'لبنان', dialCode: '961' },
  { code: 'PS', name: 'فلسطين', dialCode: '970' },
  { code: 'IQ', name: 'العراق', dialCode: '964' },
  { code: 'SA', name: 'السعودية', dialCode: '966' },
  { code: 'AE', name: 'الإمارات', dialCode: '971' },
  { code: 'EG', name: 'مصر', dialCode: '20' },
] as const satisfies readonly PhoneCountry[];

export type PhoneCountryCode = (typeof PHONE_COUNTRIES)[number]['code'];

// TODO: Ahmed has not decided the default country yet — Jordan is a placeholder.
export const DEFAULT_PHONE_COUNTRY: PhoneCountryCode = 'JO';

/** Keeps digits only (Arabic-Indic digits are converted to 0–9). */
export function normalizeDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, '');
}

/**
 * Builds the E.164 value from a dial code and the typed local number.
 * `toE164('962', '0791234567')` → `'+962791234567'`. Returns `''` when no digits are typed.
 * The result is not validated — check it with `isE164` (or the form schema).
 */
export function toE164(dialCode: string, localNumber: string): string {
  const digits = normalizeDigits(localNumber).replace(/^0+/, '');
  return digits ? `+${dialCode}${digits}` : '';
}

export function isE164(value: string): boolean {
  return E164_PATTERN.test(value);
}

/**
 * Splits an E.164 value into one of `PHONE_COUNTRIES` and the local number.
 * Returns `undefined` when the value matches none of them.
 */
export function parseE164(
  value: string,
): { country: PhoneCountryCode; localNumber: string } | undefined {
  if (!value.startsWith('+')) return undefined;
  const digits = value.slice(1);
  // Longest dial code first, so a longer code is never mistaken for a shorter one.
  const match = [...PHONE_COUNTRIES]
    .sort((a, b) => b.dialCode.length - a.dialCode.length)
    .find((c) => digits.startsWith(c.dialCode));
  return match
    ? { country: match.code, localNumber: digits.slice(match.dialCode.length) }
    : undefined;
}

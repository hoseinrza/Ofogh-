export const fa = (value: number) => value.toLocaleString('fa-IR');

export const toman = (value: number) => `${fa(value)} تومان`;

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** Converts Persian/Arabic digits to ASCII digits. */
export function enDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
}

/** Normalizes an Iranian mobile number to the 09xxxxxxxxx format. */
export function normalizePhone(value: string): string {
  let digits = enDigits(value).replace(/[^\d+]/g, '');

  if (digits.startsWith('+98')) digits = `0${digits.slice(3)}`;
  else if (digits.startsWith('0098')) digits = `0${digits.slice(4)}`;
  else if (digits.startsWith('98') && digits.length >= 12) digits = `0${digits.slice(2)}`;

  digits = digits.replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('9')) digits = `0${digits}`;

  return digits.slice(0, 11);
}

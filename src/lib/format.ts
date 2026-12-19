const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toFa(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

export function toEn(input: string): string {
  return input.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
}

export function formatNumber(value: number): string {
  return toFa(new Intl.NumberFormat('en-US').format(Math.round(value)));
}

/** Prices are stored in Toman. */
export function formatPrice(value: number): string {
  return `${formatNumber(value)} تومان`;
}

export function formatDate(input: Date | string): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return toFa(date.toISOString().slice(0, 10));
  }
}

export function formatDateTime(input: Date | string): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return toFa(date.toISOString().slice(0, 16).replace('T', ' '));
  }
}

export function discountPercent(price: number, compareAt?: number | null): number {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function formatRating(rating: number): string {
  return toFa(rating.toFixed(1));
}

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toFa(value) {
  return String(value ?? '').replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function faDecimal(value) {
  return toFa(value).replace('.', '٫');
}

export function money(value) {
  const n = Number(value) || 0;
  return toFa(n.toLocaleString('en-US'));
}

export function discountPercent(price, comparePrice) {
  if (!comparePrice || comparePrice <= price) return 0;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
}

export function toman(value) {
  return `${money(value)} تومان`;
}

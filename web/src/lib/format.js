const numberFormatter = new Intl.NumberFormat('fa-IR');

export const formatNumber = (value) => numberFormatter.format(Number(value) || 0);

export const formatPrice = (value) => `${formatNumber(value)} تومان`;

export const formatDate = (iso) => {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(iso));
  } catch {
    return '';
  }
};

export const formatDateTime = (iso) => {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
  } catch {
    return '';
  }
};

const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export const toPersianDigits = (value) => String(value ?? '').replace(/\d/g, (d) => faDigits[Number(d)]);

export const toEnglishDigits = (value) =>
  String(value ?? '').replace(/[۰-۹]/g, (d) => String(faDigits.indexOf(d)));

export const discountPercent = (price, comparePrice) => {
  if (!comparePrice || comparePrice <= price) return 0;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
};

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export const toFa = (value) => String(value ?? '').replace(/\d/g, (d) => FA_DIGITS[Number(d)]);

export const formatNumber = (value) => toFa(Number(value || 0).toLocaleString('en-US'));

export const formatPrice = (value) => `${formatNumber(value)} تومان`;

export const formatDate = (iso) => {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(iso));
  } catch {
    return '—';
  }
};

export const formatDateTime = (iso) => {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
  } catch {
    return '—';
  }
};

export const discountPercent = (price, comparePrice) => {
  if (!comparePrice || comparePrice <= price) return 0;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
};

export const ORDER_STATUS = {
  pending: { label: 'در انتظار پردازش', tone: 'warn' },
  processing: { label: 'در حال پردازش', tone: 'info' },
  shipped: { label: 'ارسال شده', tone: 'info' },
  delivered: { label: 'تحویل داده شده', tone: 'success' },
  cancelled: { label: 'لغو شده', tone: 'danger' },
};

export const PAYMENT_STATUS = {
  unpaid: { label: 'پرداخت نشده', tone: 'warn' },
  paid: { label: 'پرداخت شده', tone: 'success' },
  refunded: { label: 'بازگشت وجه', tone: 'danger' },
};

export const SHIPPING_LABELS = {
  standard: 'ارسال استاندارد (۲ تا ۴ روز کاری)',
  express: 'ارسال سریع (۲۴ ساعته)',
};

export const PAYMENT_LABELS = {
  online: 'پرداخت آنلاین',
  cod: 'پرداخت در محل',
};

export const PROVINCES = [
  'تهران', 'البرز', 'اصفهان', 'خراسان رضوی', 'فارس', 'آذربایجان شرقی', 'آذربایجان غربی',
  'خوزستان', 'گیلان', 'مازندران', 'کرمان', 'قم', 'یزد', 'کرمانشاه', 'هرمزگان', 'همدان',
  'سیستان و بلوچستان', 'گلستان', 'اردبیل', 'مرکزی', 'قزوین', 'زنجان', 'بوشهر', 'کردستان',
  'لرستان', 'چهارمحال و بختیاری', 'کهگیلویه و بویراحمد', 'سمنان', 'خراسان شمالی',
  'خراسان جنوبی', 'ایلام',
];

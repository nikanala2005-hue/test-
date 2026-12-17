const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']

/** 320 -> ۳۲۰ · 8,400 -> ۸٬۴۰۰ */
export function faNum(value) {
  if (value === null || value === undefined) return ''
  return String(value)
    .replace(/[0-9]/g, (digit) => FA_DIGITS[Number(digit)])
    .replace(/,/g, '٬')
    .replace(/%/g, '٪')
}

/** ISO date -> Persian calendar, e.g. «۲۶ آذر ۱۴۰۵» */
export function faDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

/** ISO date -> «۲۶ آذر ۱۴۰۵ — ۱۴:۳۰» */
export function faDateTime(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

/** Relative age of a record, in Persian. */
export function faRelative(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const diff = Date.now() - date.getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'همین حالا'
  if (minutes < 60) return `${faNum(minutes)} دقیقه پیش`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${faNum(hours)} ساعت پیش`
  const days = Math.round(hours / 24)
  if (days < 30) return `${faNum(days)} روز پیش`
  return faDate(iso)
}

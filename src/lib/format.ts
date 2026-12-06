import type { ListingType } from '@/api/types';

const NBSP = ' ';

/** `1500000` → `1 500 000` (мянгатыг зайгаар). */
export function formatNumber(n: number, maxFractionDigits = 0): string {
  const factor = 10 ** maxFractionDigits;
  const rounded = Math.round(n * factor) / factor;
  const [int, frac] = Math.abs(rounded).toString().split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return (rounded < 0 ? '-' : '') + grouped + (frac ? `.${frac}` : '');
}

/** `1500000` → `1 500 000₮`. */
export function formatPrice(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  return `${formatNumber(n)}₮`;
}

/** Газрын зургийн pin-д: `2 800 000` → `2.8 сая`, `850 000` → `850 мян`. */
export function formatPriceShort(n: number): string {
  if (n >= 1_000_000_000) return `${trim(n / 1_000_000_000)} тэрбум`;
  if (n >= 1_000_000) return `${trim(n / 1_000_000)} сая`;
  if (n >= 1_000) return `${trim(n / 1_000)} мян`;
  return String(n);
}

function trim(v: number) {
  return v >= 100 ? Math.round(v).toString() : (Math.round(v * 10) / 10).toString();
}

/** `64.5` → `64.5 м²`. */
export function formatArea(m2: number): string {
  return `${formatNumber(m2, 2)}${NBSP}м²`;
}

interface Priced {
  listingType: ListingType;
  monthlyRent: number | null;
  salePrice: number | null;
}

/** RENT бол сарын түрээс, SALE бол худалдах үнэ. */
export function listingPrice(l: Priced): number | null {
  return l.listingType === 'RENT' ? l.monthlyRent : l.salePrice;
}

/** Нэгж талбайн үнэ: `pricePerSqm = (RENT ? monthlyRent : salePrice) / areaM2`. */
/** Backend-ийн `pricePerSqm`-ийг ашиглана; байхгүй (жишээ нь маягтын урьдчилсан харагдац) бол тооцно. */
export function pricePerSqm(l: Priced & { areaM2: number; pricePerSqm?: number | null }): number | null {
  if (l.pricePerSqm !== undefined) return l.pricePerSqm;
  const price = listingPrice(l);
  if (price === null || !l.areaM2) return null;
  return price / l.areaM2;
}

/** `43 750 ₮/м²/сар` (түрээс), `3 200 000 ₮/м²` (худалдах). */
export function formatPricePerSqm(l: Priced & { areaM2: number; pricePerSqm?: number | null }): string {
  const v = pricePerSqm(l);
  if (v === null) return '—';
  // Түрээсийн үнэ сараар тул нэгж нь ₮/м²/сар.
  return `${formatNumber(v)}${NBSP}${sqmUnit(l.listingType)}`;
}

/** Нэгж талбайн үнийн нэгж: түрээс сараар тул `₮/м²/сар`, худалдах бол `₮/м²`. */
export function sqmUnit(listingType: ListingType): string {
  return listingType === 'RENT' ? '₮/м²/сар' : '₮/м²';
}

/** Дотоод (локал) цагаар `YYYY-MM-DD`. ISO string, Date хоёуланг авна. */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '—';
  // Зөвхөн огноотой талбар ("2026-11-01" эсвэл "2026-11-01T00:00:00.000Z") — цагийн бүсээр шилжүүлэхгүй.
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(T00:00:00(\.000)?Z)?$/.test(value)) {
    return value.slice(0, 10);
  }
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '—';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** `YYYY-MM-DD HH:mm`. */
export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '—';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${formatDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** API руу илгээх `YYYY-MM-DD` (локал огноо). */
export function toDateInput(d: Date): string {
  return formatDate(d);
}

/** «2 цагийн өмнө», «3 өдрийн өмнө», «1 долоо хоногийн өмнө». */
export function formatRelative(value: string | Date | null | undefined, now = new Date()): string {
  if (!value) return '';
  const d = typeof value === 'string' ? new Date(value) : value;
  const sec = Math.max(0, Math.round((now.getTime() - d.getTime()) / 1000));
  if (sec < 60) return 'Дөнгөж сая';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} минутын өмнө`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours} цагийн өмнө`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} өдрийн өмнө`;
  const weeks = Math.floor(days / 7);
  if (days < 30) return `${weeks} долоо хоногийн өмнө`;
  return formatDate(d);
}

const WEEKDAYS = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];
const pad2 = (n: number) => String(n).padStart(2, '0');
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const daysAgo = (d: Date, now: Date) => Math.round((dayStart(now) - dayStart(d)) / 86_400_000);

/** `HH:mm` (локал цаг). */
export function formatTime(value: string | Date): string {
  const d = typeof value === 'string' ? new Date(value) : value;
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** Чатын жагсаалт: өнөөдөр «14:20», «Өчигдөр», 7 хоногт «Даваа», түүнээс өмнө «11.20». */
export function formatChatTime(value: string | Date | null | undefined, now = new Date()): string {
  if (!value) return '';
  const d = typeof value === 'string' ? new Date(value) : value;
  const ago = daysAgo(d, now);
  if (ago <= 0) return formatTime(d);
  if (ago === 1) return 'Өчигдөр';
  if (ago < 7) return WEEKDAYS[d.getDay()];
  return d.getFullYear() === now.getFullYear() ? `${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}` : formatDate(d);
}

/** Мессежийн өдөр тусгаарлагч: «Өнөөдөр», «Өчигдөр», «2026-11-20». */
export function formatDayLabel(value: string | Date, now = new Date()): string {
  const d = typeof value === 'string' ? new Date(value) : value;
  const ago = daysAgo(d, now);
  if (ago <= 0) return 'Өнөөдөр';
  if (ago === 1) return 'Өчигдөр';
  return formatDate(d);
}

// Хайлтын шүүлтүүрийг URL query-д хадгална (01 дэлгэц): `/search?listingType=RENT&districtIds=1,3&…`.
import {
  LISTING_SORTS,
  LISTING_TYPES,
  PROPERTY_TYPES,
  type ListingQuery,
  type ListingSort,
  type ListingType,
  type PropertyType,
  type SearchFilters,
} from '@/api/types';

const num = (v: string | null) => {
  if (v === null || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};
const ids = (v: string | null) =>
  v ? v.split(',').map(Number).filter((n) => Number.isInteger(n) && n > 0) : undefined;
const oneOf = <T extends string>(list: readonly T[], v: string | null) =>
  v && (list as readonly string[]).includes(v) ? (v as T) : undefined;

export function parseListingQuery(sp: URLSearchParams): ListingQuery {
  const q: ListingQuery = {
    listingType: oneOf<ListingType>(LISTING_TYPES, sp.get('listingType')),
    propertyType: oneOf<PropertyType>(PROPERTY_TYPES, sp.get('propertyType')),
    districtIds: ids(sp.get('districtIds')),
    minPrice: num(sp.get('minPrice')),
    maxPrice: num(sp.get('maxPrice')),
    rooms: num(sp.get('rooms')),
    amenityIds: ids(sp.get('amenityIds')),
    minArea: num(sp.get('minArea')),
    maxArea: num(sp.get('maxArea')),
    q: sp.get('q')?.trim() || undefined,
    sort: oneOf<ListingSort>(LISTING_SORTS, sp.get('sort')),
    page: num(sp.get('page')),
  };
  return stripEmpty(q);
}

export function toSearchString(q: ListingQuery): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(stripEmpty(q))) {
    sp.set(k, Array.isArray(v) ? v.join(',') : String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

/** undefined, хоосон массив, хоосон string-ийг хасна. */
export function stripEmpty<T extends object>(q: T): T {
  return Object.fromEntries(
    Object.entries(q).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)),
  ) as T;
}

/** Хадгалсан хайлтын `filters` (SearchFiltersDto-д байгаа талбарууд л). */
export function toSavedFilters(q: ListingQuery): SearchFilters {
  const { listingType, propertyType, districtIds, minPrice, maxPrice, rooms, amenityIds } = q;
  return stripEmpty({ listingType, propertyType, districtIds, minPrice, maxPrice, rooms, amenityIds });
}

export interface PriceRange {
  label: string;
  min?: number;
  max?: number;
}

const M = 1_000_000;

/** Үнийн бэлэн хүрээ (нүүр хуудасны hero, шүүлтүүрийн dropdown). */
export const PRICE_RANGES: Record<ListingType, PriceRange[]> = {
  RENT: [
    { label: '1 сая ₮ хүртэл', max: M },
    { label: '1–3 сая ₮', min: M, max: 3 * M },
    { label: '3–5 сая ₮', min: 3 * M, max: 5 * M },
    { label: '5 саяас дээш', min: 5 * M },
  ],
  SALE: [
    { label: '100 сая ₮ хүртэл', max: 100 * M },
    { label: '100–300 сая ₮', min: 100 * M, max: 300 * M },
    { label: '300–500 сая ₮', min: 300 * M, max: 500 * M },
    { label: '500 саяас дээш', min: 500 * M },
  ],
};

export const ROOM_OPTIONS = [1, 2, 3, 4, 5];

/** Одоогийн min/max-д тохирох хүрээний индекс, эсвэл -1. */
export function priceRangeIndex(type: ListingType, min?: number, max?: number) {
  return PRICE_RANGES[type].findIndex((r) => r.min === min && r.max === max);
}

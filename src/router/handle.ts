import type { HeaderVariant } from '@/components/layout/Header';

/** Route бүрийн `handle`-д layout-ын тохиргоо. */
export interface RouteHandle {
  /** Нүүр хуудасны hero дээр header тунгалаг. */
  header?: HeaderVariant;
  /** Газрын зураг, чат зэрэг бүтэн өндөртэй хуудсанд footer харуулахгүй. */
  footer?: boolean;
}

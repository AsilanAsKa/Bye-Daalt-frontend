import type { HeaderVariant } from '@/components/layout/Header';

/** Route бүрийн `handle`-д layout-ын тохиргоо. */
export interface RouteHandle {
  /** Нүүр хуудасны hero дээр header тунгалаг. */
  /** `none` — нэвтрэх, бүртгүүлэх хуудас өөрийн бүтэцтэй. */
  header?: HeaderVariant | 'none';
  /** Газрын зураг, чат зэрэг бүтэн өндөртэй хуудсанд footer харуулахгүй. */
  footer?: boolean;
}

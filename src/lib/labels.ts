// Enum-уудын монгол нэр. UI-д эдгээрийг харуулж, API руу үргэлж англи утгыг илгээнэ.
import type {
  ListingSort,
  ListingStatus,
  ListingType,
  NotificationType,
  PropertyType,
  RequestStatus,
  UserRole,
} from '@/api/types';

export const listingTypeLabel: Record<ListingType, string> = {
  RENT: 'Түрээс',
  SALE: 'Худалдах',
};

export const propertyTypeLabel: Record<PropertyType, string> = {
  APARTMENT: 'Орон сууц',
  HOUSE: 'Байшин',
  GER: 'Гэр',
  OFFICE: 'Оффис',
  COMMERCIAL: 'Худалдааны талбай',
  GARAGE: 'Гараж',
  LAND: 'Газар',
};

export const listingStatusLabel: Record<ListingStatus, string> = {
  DRAFT: 'Ноорог',
  ACTIVE: 'Идэвхтэй',
  INACTIVE: 'Нуусан',
  RENTED: 'Түрээслэгдсэн',
  SOLD: 'Зарагдсан',
};

export const requestStatusLabel: Record<RequestStatus, string> = {
  PENDING: 'Хүлээгдэж буй',
  APPROVED: 'Зөвшөөрсөн',
  REJECTED: 'Татгалзсан',
  CANCELLED: 'Цуцалсан',
};

export const notificationTypeLabel: Record<NotificationType, string> = {
  NEW_RENTAL_REQUEST: 'Шинэ түрээсийн хүсэлт',
  RENTAL_REQUEST_APPROVED: 'Хүсэлт зөвшөөрөгдсөн',
  RENTAL_REQUEST_REJECTED: 'Хүсэлт татгалзагдсан',
  NEW_MESSAGE: 'Шинэ мессеж',
  NEW_REVIEW: 'Шинэ үнэлгээ',
};

export const sortLabel: Record<ListingSort, string> = {
  newest: 'Шинэ нь эхэндээ',
  price_asc: 'Үнэ: багаас их',
  price_desc: 'Үнэ: ихээс бага',
  price_per_sqm_asc: 'м² үнэ: багаас их',
  price_per_sqm_desc: 'м² үнэ: ихээс бага',
  popular: 'Их үзэлттэй',
};

export const userRoleLabel: Record<UserRole, string> = {
  USER: 'Хэрэглэгч',
  ADMIN: 'Админ',
};

/** `Badge`-ийн өнгө (components.json → badge/*). */
export type BadgeTone = 'blue' | 'green' | 'gray' | 'amber' | 'red' | 'violet';

export const listingTypeTone: Record<ListingType, BadgeTone> = {
  RENT: 'green',
  SALE: 'blue',
};

export const listingStatusTone: Record<ListingStatus, BadgeTone> = {
  DRAFT: 'gray',
  ACTIVE: 'green',
  INACTIVE: 'amber',
  RENTED: 'violet',
  SOLD: 'violet',
};

export const requestStatusTone: Record<RequestStatus, BadgeTone> = {
  PENDING: 'amber',
  APPROVED: 'green',
  REJECTED: 'red',
  CANCELLED: 'gray',
};

/** `Record<K, string>`-ээс `{ value, label }[]` (Select-ийн сонголт). */
export function toOptions<K extends string>(labels: Record<K, string>) {
  return (Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value] }));
}

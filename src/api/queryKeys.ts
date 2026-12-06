import type { ListingQuery, ListingStatus, ListingType, PropertyType, RequestStatus } from './types';

/** TanStack Query-ийн түлхүүрүүд нэг дор — invalidate хийхэд хэрэглэнэ. */
export const qk = {
  me: ['me'] as const,
  districts: ['districts'] as const,
  amenities: ['amenities'] as const,

  listings: ['listings'] as const,
  listingSearch: (q: ListingQuery) => ['listings', 'search', q] as const,
  listingMap: (q: object) => ['listings', 'map', q] as const,
  listing: (id: number) => ['listings', 'detail', id] as const,
  myListings: (status?: ListingStatus) => ['listings', 'mine', status ?? 'all'] as const,
  compare: (ids: number[]) => ['listings', 'compare', ids] as const,
  districtStats: (listingType: ListingType, propertyType?: PropertyType) =>
    ['stats', 'districts', listingType, propertyType ?? 'all'] as const,

  favorites: ['favorites'] as const,
  savedSearches: ['saved-searches'] as const,

  rentalRequests: ['rental-requests'] as const,
  sentRequests: (status?: RequestStatus) => ['rental-requests', 'sent', status ?? 'all'] as const,
  receivedRequests: (status?: RequestStatus) =>
    ['rental-requests', 'received', status ?? 'all'] as const,
  rentalRequest: (id: number) => ['rental-requests', 'detail', id] as const,

  myStats: ['users', 'me', 'stats'] as const,
  user: (id: number) => ['users', id] as const,
  userReviews: (id: number) => ['users', id, 'reviews'] as const,

  conversations: ['conversations'] as const,
  conversation: (id: number) => ['conversations', id] as const,

  admin: ['admin'] as const,

  notifications: ['notifications'] as const,
  unreadCount: ['notifications', 'unread-count'] as const,
};

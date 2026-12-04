import { apiData, apiPage, qs } from './client';
import type { FavoriteItem } from './types';

interface FavoriteState {
  listingId: number;
  isFavorite: boolean;
}

/** `GET /favorites` — хуудаслалттай. */
export const getFavorites = (page = 1, limit = 20) =>
  apiPage<FavoriteItem>(`/favorites${qs({ page, limit })}`);

/** `PUT /favorites/:listingId` — давхар нэмсэн ч алдаагүй. */
export const addFavorite = (listingId: number) =>
  apiData<FavoriteState>(`/favorites/${listingId}`, { method: 'PUT' });

/** `DELETE /favorites/:listingId` */
export const removeFavorite = (listingId: number) =>
  apiData<FavoriteState>(`/favorites/${listingId}`, { method: 'DELETE' });

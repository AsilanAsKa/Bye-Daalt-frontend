import { apiData, json } from './client';
import type { CreateSavedSearchInput, SavedSearch } from './types';

/** `GET /saved-searches` — хуудаслалтгүй. */
export const getSavedSearches = () => apiData<SavedSearch[]>('/saved-searches');

/** `POST /saved-searches` — «нээх» тусдаа endpoint байхгүй: `filters`-ийг `GET /listings`-д өгнө. */
export const createSavedSearch = (input: CreateSavedSearchInput) =>
  apiData<SavedSearch>('/saved-searches', { method: 'POST', body: json(input) });

/** `DELETE /saved-searches/:id` */
export const deleteSavedSearch = (id: number) =>
  apiData<null>(`/saved-searches/${id}`, { method: 'DELETE' });

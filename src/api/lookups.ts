import { apiData } from './client';
import type { Amenity, District } from './types';

/** 🔓 `GET /districts` — нэг удаа татаж cache хийнэ. */
export const getDistricts = () => apiData<District[]>('/districts');

/** 🔓 `GET /amenities` — нэг удаа татаж cache хийнэ. */
export const getAmenities = () => apiData<Amenity[]>('/amenities');

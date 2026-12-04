import type { Map as LeafletMap } from 'leaflet';
import type { MapBounds } from '@/api/types';

/** Улаанбаатарын төв (Сүхбаатарын талбай). */
export const UB_CENTER: [number, number] = [47.9189, 106.9176];

export function boundsOf(map: LeafletMap): MapBounds {
  const b = map.getBounds();
  const r = (n: number) => Math.round(n * 1e6) / 1e6;
  return {
    minLat: r(Math.max(-90, b.getSouth())),
    maxLat: r(Math.min(90, b.getNorth())),
    minLng: r(Math.max(-180, b.getWest())),
    maxLng: r(Math.min(180, b.getEast())),
  };
}

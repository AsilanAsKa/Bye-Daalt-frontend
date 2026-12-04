import { useQuery } from '@tanstack/react-query';
import { searchListings } from '@/api/listings';
import { qk } from '@/api/queryKeys';
import type { ListingType } from '@/api/types';
import { pricePerSqm } from '@/lib/format';

/**
 * Дүүргийн дундаж ₮/м² — backend-д байхгүй тул тухайн дүүргийн сүүлийн 50 хүртэлх
 * идэвхтэй зараас (ижил төрөл) frontend дээр тооцно.
 */
export function useDistrictAverage(districtId: number | undefined, listingType: ListingType | undefined) {
  const query = { listingType, districtIds: districtId ? [districtId] : undefined, limit: 50 };
  const { data } = useQuery({
    queryKey: qk.listingSearch(query),
    queryFn: () => searchListings(query),
    enabled: !!districtId && !!listingType,
    staleTime: 5 * 60_000,
  });
  if (!data) return null;
  const values = data.items.map(pricePerSqm).filter((v): v is number => v !== null);
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}

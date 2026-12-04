import { useQuery } from '@tanstack/react-query';
import { getAmenities, getDistricts } from '@/api/lookups';
import { qk } from '@/api/queryKeys';

/** Дүүргүүд — нэг удаа татаж, апп ажиллах хугацаанд cache-д хадгална. */
export function useDistricts() {
  return useQuery({ queryKey: qk.districts, queryFn: getDistricts, staleTime: Infinity, gcTime: Infinity });
}

/** Тохижилтууд — нэг удаа татаж cache-д хадгална. */
export function useAmenities() {
  return useQuery({ queryKey: qk.amenities, queryFn: getAmenities, staleTime: Infinity, gcTime: Infinity });
}

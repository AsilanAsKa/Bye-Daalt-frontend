import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ListingQuery } from '@/api/types';
import { parseListingQuery, stripEmpty } from '@/lib/searchParams';

/** Хайлтын шүүлтүүр URL query-д. `update`-ийн дараа хуудас 1 рүү буцна (page-ийг шууд өгөхөөс бусад үед). */
export function useListingQuery() {
  const [sp, setSp] = useSearchParams();
  const query = useMemo(() => parseListingQuery(sp), [sp]);

  const update = useCallback(
    (patch: Partial<ListingQuery>) => {
      setSp(
        (prev) => {
          const cur = parseListingQuery(prev);
          const next = stripEmpty({ ...cur, page: undefined, ...patch });
          const out = new URLSearchParams();
          for (const [k, v] of Object.entries(next)) out.set(k, Array.isArray(v) ? v.join(',') : String(v));
          // Газрын зургийн bounds (01 «Энэ бүсэд хайх») хадгална.
          for (const k of ['minLat', 'maxLat', 'minLng', 'maxLng']) {
            const v = prev.get(k);
            if (v && !(k in patch)) out.set(k, v);
          }
          return out;
        },
        { replace: false },
      );
    },
    [setSp],
  );

  return { query, update, searchParams: sp, setSearchParams: setSp };
}

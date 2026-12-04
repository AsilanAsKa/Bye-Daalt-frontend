import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useQueries } from '@tanstack/react-query';
import { Check, Columns3, ImageOff, Plus, Search, Trash2, X } from 'lucide-react';
import { getListing } from '@/api/listings';
import { qk } from '@/api/queryKeys';
import type { ListingDetail } from '@/api/types';
import { Badge } from '@/components/ui/Badge';
import { LinkButton } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { useConfirm } from '@/components/ui/confirm-context';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { COMPARE_MAX, COMPARE_MIN, compareStore, useCompareItems } from '@/lib/compareStore';
import { isApiError } from '@/lib/errors';
import { formatArea, formatNumber, formatPrice, listingPrice, pricePerSqm } from '@/lib/format';
import { toSearchString } from '@/lib/searchParams';

/**
 * 05 Зар харьцуулах — backend-д харьцуулалтын endpoint байхгүй.
 * Сонгосон 2–4 зар бүрийг 🔓 `GET /listings/:id`-ээр татаж, нэгж үнэ, дундаж, дунджаас зөрүү,
 * мөр бүрийн хамгийн ашигтай утгыг frontend дээр тооцно.
 */
export default function ComparePage() {
  const items = useCompareItems();
  const confirm = useConfirm();
  const [onlyDiff, setOnlyDiff] = useState(false);

  const results = useQueries({
    queries: items.map((i) => ({ queryKey: qk.listing(i.id), queryFn: () => getListing(i.id), staleTime: 60_000 })),
  });

  const loaded = results.map((r) => r.data).filter((l): l is ListingDetail => !!l);
  const listingType = items[0]?.listingType ?? 'RENT';
  const rent = listingType === 'RENT';

  const ppsqm = loaded.map((l) => pricePerSqm(l)).filter((v): v is number => v !== null);
  const avg = ppsqm.length ? ppsqm.reduce((a, b) => a + b, 0) / ppsqm.length : null;
  const best = ppsqm.length ? Math.min(...ppsqm) : null;
  const max = ppsqm.length ? Math.max(...ppsqm) : 0;

  const rows = buildRows(loaded, rent, avg);
  const shown = onlyDiff ? rows.filter((r) => !allEqual(r.keys)) : rows;

  if (items.length < COMPARE_MIN) {
    return (
      <div className="mx-auto w-full max-w-frame px-4 pb-20 pt-10 sm:px-6 xl:px-page">
        <h1 className="text-[32px] font-bold tracking-display text-text">Зар харьцуулах</h1>
        <EmptyState
          className="mt-8 rounded-lg border border-dashed border-border-strong bg-surface"
          icon={Columns3}
          title={items.length ? 'Дор хаяж 2 зар сонгоно уу' : 'Харьцуулах зар сонгоогүй байна'}
          description={`Зарын карт дээрх «Харьцуулах»-ыг чагтлан ижил төрлийн ${COMPARE_MIN}–${COMPARE_MAX} зар сонгоно.`}
          action={
            <LinkButton to={`/search${toSearchString({ listingType })}`} icon={Search} size="sm">
              Зар хайх
            </LinkButton>
          }
        />
      </div>
    );
  }

  const cols = `minmax(150px,220px) repeat(${items.length + (items.length < COMPARE_MAX ? 1 : 0)}, minmax(200px,1fr))`;

  return (
    <div className="mx-auto w-full max-w-frame px-4 pb-20 pt-10 sm:px-6 xl:px-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold tracking-display text-text">Зар харьцуулах</h1>
          <p className="mt-1 text-[15px] text-muted">Ижил төрлийн 2–4 зарыг нэгж талбайн үнээр нь жишнэ</p>
        </div>
        <div className="flex items-center gap-6">
          <Checkbox checked={onlyDiff} onChange={setOnlyDiff} label="Зөвхөн ялгааг харуулах" />
          <button
            type="button"
            onClick={async () => {
              if (await confirm({ title: 'Харьцуулалтыг цэвэрлэх үү?', message: 'Сонгосон бүх зар жагсаалтаас хасагдана.', confirmLabel: 'Цэвэрлэх', danger: true })) {
                compareStore.clear();
              }
            }}
            className="flex items-center gap-1.5 text-[13px] font-semibold text-text-2 hover:text-danger"
          >
            <Trash2 size={16} />
            Бүгдийг цэвэрлэх
          </button>
        </div>
      </div>

      {/* ------------------------------------------------ дундаж нэгж үнэ */}
      <section className="mt-8 grid grid-cols-1 gap-6 rounded-lg border border-border bg-surface p-7 md:grid-cols-[260px_1fr]">
        <div>
          <p className="text-sm text-muted">Дундаж нэгж үнэ</p>
          <p className="mt-1 text-[32px] font-bold tracking-display text-text">{avg !== null ? `${formatNumber(avg)} ₮/м²` : '—'}</p>
          <p className="text-xs text-subtle">{rent ? 'сарын түрээс' : 'үнэ'} ÷ талбай</p>
        </div>
        <ul className="flex flex-col justify-center gap-3">
          {loaded.map((l) => {
            const v = pricePerSqm(l);
            const isBest = v !== null && v === best;
            return (
              <li key={l.id} className="grid grid-cols-[minmax(0,180px)_1fr_auto] items-center gap-4 text-sm">
                <span className="truncate text-text">{l.title}</span>
                <span className="h-2 overflow-hidden rounded-full bg-surface-2">
                  <span className={`block h-full rounded-full ${isBest ? 'bg-success' : 'bg-primary'}`} style={{ width: v && max ? `${(v / max) * 100}%` : 0 }} />
                </span>
                <span className={`w-[120px] text-right font-semibold ${isBest ? 'text-success' : 'text-text'}`}>{v !== null ? `${formatNumber(v)} ₮/м²` : '—'}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------------------------------ хүснэгт */}
      <section className="mt-6 overflow-x-auto rounded-lg border border-border bg-surface">
        <div className="min-w-max" role="table" aria-label="Зарын харьцуулалт">
          <div className="grid gap-x-6 px-6 pb-4 pt-4" style={{ gridTemplateColumns: cols }} role="row">
            <span role="columnheader" />
            {items.map((item, i) => (
              <ColumnHead key={item.id} item={item} result={results[i]} />
            ))}
            {items.length < COMPARE_MAX && (
              <Link
                to={`/search${toSearchString({ listingType })}`}
                className="mt-7 flex h-[144px] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border-strong text-[13px] text-muted hover:border-primary hover:text-primary"
              >
                <Plus size={20} />
                Зар нэмэх
              </Link>
            )}
          </div>

          {shown.map((row, ri) => (
            <div key={row.label} role="row" className={`grid items-center gap-x-6 px-6 py-5 ${ri % 2 === 0 ? 'bg-surface-2/60' : ''}`} style={{ gridTemplateColumns: cols }}>
              <span role="rowheader" className="text-sm text-muted">
                {row.label}
              </span>
              {items.map((item) => {
                const idx = loaded.findIndex((l) => l.id === item.id);
                return (
                  <span key={item.id} role="cell" className="text-[15px] text-text">
                    {idx >= 0 ? row.cells[idx] : <Skeleton className="h-5 w-24" />}
                  </span>
                );
              })}
              {items.length < COMPARE_MAX && <span />}
            </div>
          ))}
          {onlyDiff && !shown.length && <p className="px-6 py-8 text-center text-sm text-muted">Бүх үзүүлэлт ижил байна.</p>}

          <div className="grid gap-x-6 px-6 pb-6 pt-4" style={{ gridTemplateColumns: cols }}>
            <span />
            {items.map((item) => (
              <LinkButton key={item.id} to={`/listings/${item.id}`} variant="secondary" size="sm">
                Дэлгэрэнгүй
              </LinkButton>
            ))}
          </div>
        </div>
      </section>
      <p className="mt-3 text-xs text-muted">Ногоон өнгө — тухайн мөрийн хамгийн ашигтай утга (үнэ бага, талбай их).</p>
    </div>
  );
}

function ColumnHead({ item, result }: { item: { id: number; title: string; coverUrl: string | null }; result: { data?: ListingDetail; error: unknown; isPending: boolean } }) {
  const gone = isApiError(result.error, 'NOT_FOUND');
  const l = result.data;
  return (
    <div role="columnheader" className="flex flex-col gap-2">
      <div className="relative h-[150px] overflow-hidden rounded-md bg-surface-2">
        {(l?.photos[0]?.url ?? item.coverUrl) ? (
          <img src={l?.photos[0]?.url ?? item.coverUrl!} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-subtle">
            <ImageOff size={24} />
          </span>
        )}
        <button
          type="button"
          onClick={() => compareStore.remove(item.id)}
          aria-label={`${item.title} — хасах`}
          className="absolute right-2 top-2 rounded-full bg-surface p-1 text-text shadow-card hover:bg-surface-2"
        >
          <X size={14} strokeWidth={3} />
        </button>
      </div>
      <Link to={`/listings/${item.id}`} className="line-clamp-1 text-[15px] font-semibold text-text hover:text-primary">
        {item.title}
      </Link>
      <p className="text-[13px] text-muted">
        {gone ? 'Зар олдсонгүй (устгагдсан эсвэл нуугдсан)' : l ? `${l.district.name} дүүрэг${l.khoroo ? ` · ${l.khoroo}` : ''}` : '…'}
      </p>
    </div>
  );
}

// ------------------------------------------------------------------ мөрүүд

interface Row {
  label: string;
  cells: ReactNode[];
  /** «Зөвхөн ялгаа» шүүлтүүрт харьцуулах утга. */
  keys: (string | number | null)[];
}

const yes = (
  <span className="flex items-center gap-1.5 text-text">
    <Check size={16} className="text-success" /> Тийм
  </span>
);
const no = (
  <span className="flex items-center gap-1.5 text-subtle">
    <X size={16} /> Үгүй
  </span>
);

function allEqual(keys: (string | number | null)[]) {
  return keys.every((k) => k === keys[0]);
}

/** Тоон мөр: хамгийн ашигтай (min эсвэл max) утгыг ногооноор. */
function numericRow(label: string, values: (number | null)[], format: (v: number) => string, better: 'min' | 'max'): Row {
  const nums = values.filter((v): v is number => v !== null);
  const target = nums.length > 1 && !allEqual(nums) ? (better === 'min' ? Math.min(...nums) : Math.max(...nums)) : null;
  return {
    label,
    keys: values,
    cells: values.map((v) =>
      v === null ? <span className="text-subtle">—</span> : <span className={v === target ? 'font-semibold text-success' : ''}>{format(v)}</span>,
    ),
  };
}

function buildRows(listings: ListingDetail[], rent: boolean, avg: number | null): Row[] {
  const rows: Row[] = [];
  const pp = listings.map((l) => pricePerSqm(l));
  const bestPp = pp.filter((v): v is number => v !== null);
  const minPp = bestPp.length ? Math.min(...bestPp) : null;

  rows.push(numericRow(rent ? 'Сарын түрээс' : 'Үнэ', listings.map(listingPrice), (v) => formatPrice(v), 'min'));
  rows.push({
    label: 'Нэгж талбайн үнэ',
    keys: pp.map((v) => (v === null ? null : Math.round(v))),
    cells: pp.map((v) =>
      v === null ? (
        '—'
      ) : v === minPp && bestPp.length > 1 ? (
        <span className="flex flex-wrap items-center gap-2 font-semibold text-success">
          {formatNumber(v)} ₮/м² <Badge tone="green">Хамгийн ашигтай</Badge>
        </span>
      ) : (
        <span className="font-semibold">{formatNumber(v)} ₮/м²</span>
      ),
    ),
  });
  rows.push({
    label: 'Дунджаас зөрүү',
    keys: pp.map((v) => (v === null || !avg ? null : Math.round(((v - avg) / avg) * 1000))),
    cells: pp.map((v) => {
      if (v === null || !avg) return '—';
      const d = ((v - avg) / avg) * 100;
      return <span className={`font-semibold ${d > 0 ? 'text-danger' : d < 0 ? 'text-success' : 'text-text'}`}>{`${d > 0 ? '+' : ''}${d.toFixed(1)}%`}</span>;
    }),
  });
  rows.push(numericRow('Талбай', listings.map((l) => l.areaM2), formatArea, 'max'));
  rows.push({
    label: 'Өрөө / угаалгын',
    keys: listings.map((l) => `${l.rooms ?? '—'}/${l.bathrooms ?? '—'}`),
    cells: listings.map((l) => `${l.rooms ?? '—'} / ${l.bathrooms ?? '—'}`),
  });
  rows.push({
    label: 'Давхар',
    keys: listings.map((l) => `${l.floor}/${l.totalFloors}`),
    cells: listings.map((l) => (l.floor === null ? '—' : l.totalFloors ? `${l.floor}/${l.totalFloors}` : String(l.floor))),
  });
  rows.push({ label: 'Дүүрэг', keys: listings.map((l) => l.district.name), cells: listings.map((l) => l.district.name) });
  rows.push(numericRow('Ашиглалтад орсон он', listings.map((l) => l.yearBuilt), String, 'max'));
  if (rent) {
    rows.push(numericRow('Барьцаа', listings.map((l) => l.deposit ?? 0), (v) => formatPrice(v), 'min'));
    rows.push(numericRow('Хамгийн бага хугацаа', listings.map((l) => l.minMonths), (v) => `${v} сар`, 'min'));
    rows.push({
      label: 'Ашиглалтын зардал',
      keys: listings.map((l) => String(l.utilitiesIncluded)),
      cells: listings.map((l) => (l.utilitiesIncluded ? 'Түрээсэд орсон' : 'Тусдаа')),
    });
  } else {
    rows.push({
      label: 'Үнэ тохиролцох',
      keys: listings.map((l) => String(l.priceNegotiable)),
      cells: listings.map((l) => (l.priceNegotiable ? yes : no)),
    });
  }

  // Тохижилт: аль нэг зарт байгаа бүгдийг мөр болгоно.
  const amenities = new Map<number, string>();
  listings.forEach((l) => l.amenities.forEach((a) => amenities.set(a.id, a.name)));
  [...amenities.entries()]
    .sort((a, b) => a[0] - b[0])
    .forEach(([id, name]) => {
      const has = listings.map((l) => l.amenities.some((a) => a.id === id));
      rows.push({ label: name, keys: has.map(String), cells: has.map((h) => (h ? yes : no)) });
    });
  return rows;
}

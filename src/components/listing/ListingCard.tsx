import { Link } from 'react-router-dom';
import { BedDouble, Heart, ImageOff, Layers, Scan } from 'lucide-react';
import type { ListingCard as ListingCardData } from '@/api/types';
import { Badge } from '@/components/ui/Badge';
import { Checkbox } from '@/components/ui/Checkbox';
import { formatArea, formatPrice, formatPricePerSqm, formatRelative, listingPrice } from '@/lib/format';
import { listingTypeLabel, listingTypeTone } from '@/lib/labels';
import { useCompare } from '@/hooks/useCompare';

interface ListingCardProps {
  listing: ListingCardData;
  /** Нэвтрээгүй эсвэл мэдэгдэхгүй бол false. */
  isFavorite?: boolean;
  onToggleFavorite?: (listingId: number, current: boolean) => void;
  /** «Харьцуулах» checkbox харуулах эсэх. */
  compare?: boolean;
  /** Газрын зурагтай холбох (hover үед pin-ийг тодруулах). */
  onHover?: (id: number | null) => void;
  highlighted?: boolean;
  /** Доод баруун буланд цагийн оронд харуулах текст. */
  footerNote?: string;
}

/** components.json → listing-card: зураг 230px (radius 14), үнэ 19/700, нэгж үнийн pill, үзүүлэлтүүд. */
export function ListingCard({ listing, isFavorite = false, onToggleFavorite, compare = true, onHover, highlighted, footerNote }: ListingCardProps) {
  const { has, toggle } = useCompare();
  const price = listingPrice(listing);
  const rent = listing.listingType === 'RENT';

  return (
    <article
      className={`group flex flex-col gap-3 rounded-lg transition-shadow ${highlighted ? 'ring-2 ring-primary ring-offset-4 ring-offset-bg' : ''}`}
      onMouseEnter={() => onHover?.(listing.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="relative aspect-[320/230] overflow-hidden rounded-lg bg-surface-2">
        <Link to={`/listings/${listing.id}`} className="block h-full w-full" tabIndex={-1} aria-hidden>
          {listing.coverUrl ? (
            <img
              src={listing.coverUrl}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-subtle">
              <ImageOff size={32} />
            </span>
          )}
        </Link>
        <Badge tone={listingTypeTone[listing.listingType]} className="absolute left-3 top-3">
          {listingTypeLabel[listing.listingType]}
        </Badge>
        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(listing.id, isFavorite)}
            aria-label={isFavorite ? 'Хадгалснаас хасах' : 'Хадгалах'}
            aria-pressed={isFavorite}
            className="absolute right-3 top-3 flex rounded-full bg-surface p-[7px] shadow-card transition-transform hover:scale-110"
          >
            <Heart size={18} className={isFavorite ? 'fill-accent text-accent' : 'text-text'} />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1 px-0.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[19px] font-bold tracking-snug text-text">{formatPrice(price)}</span>
          {rent && <span className="text-[13px] text-muted">/сар</span>}
          <span className="flex-1" />
          <span className="rounded-sm bg-primary-50 px-2 py-[3px] text-xs font-semibold text-primary">
            {formatPricePerSqm(listing)}
          </span>
        </div>
        <Link to={`/listings/${listing.id}`} className="line-clamp-1 text-[15px] font-semibold text-text hover:text-primary">
          {listing.title}
        </Link>
        <p className="line-clamp-1 text-[13px] text-muted">
          {listing.district.name} дүүрэг{listing.khoroo ? `, ${listing.khoroo}` : ''}
        </p>
        <div className="flex flex-wrap gap-x-3.5 gap-y-1 pb-0.5 pt-1.5 text-[13px] text-text-2">
          {listing.rooms !== null && (
            <span className="flex items-center gap-1.5">
              <BedDouble size={16} className="text-muted" />
              {listing.rooms} өрөө
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Scan size={16} className="text-muted" />
            {formatArea(listing.areaM2)}
          </span>
          {listing.floor !== null && (
            <span className="flex items-center gap-1.5">
              <Layers size={16} className="text-muted" />
              {listing.floor} давхар
            </span>
          )}
        </div>
        <div className="flex items-center pt-2">
          {compare && (
            <Checkbox
              checked={has(listing.id)}
              onChange={(c) =>
                toggle({ id: listing.id, listingType: listing.listingType, title: listing.title, coverUrl: listing.coverUrl }, c)
              }
              label="Харьцуулах"
            />
          )}
          <span className="flex-1" />
          <span className="text-xs text-subtle">{footerNote ?? formatRelative(listing.publishedAt ?? listing.createdAt)}</span>
        </div>
      </div>
    </article>
  );
}

/** Ачаалж байх үеийн карт. */
export function ListingCardSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="aspect-[320/230] animate-pulse rounded-lg bg-surface-2" />
      <div className="h-5 w-2/3 animate-pulse rounded-sm bg-surface-2" />
      <div className="h-4 w-4/5 animate-pulse rounded-sm bg-surface-2" />
      <div className="h-4 w-1/2 animate-pulse rounded-sm bg-surface-2" />
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Popup } from 'react-leaflet';
import { ImageOff } from 'lucide-react';
import type { ListingMapPoint } from '@/api/types';
import { formatArea, formatPrice, formatPricePerSqm, listingPrice } from '@/lib/format';

/**
 * Pin дарахад гарах товч карт. `/listings/map`-ийн pin-д талбай (areaM2) байхгүй тул
 * талбай мэдэгдэж байвал (жагсаалтад байгаа зар) л нэгж үнийг харуулна.
 */
export function ListingPopup({ point, areaM2, onClose }: { point: ListingMapPoint; areaM2?: number; onClose: () => void }) {
  const price = listingPrice(point);
  return (
    <Popup
      position={[point.latitude, point.longitude]}
      className="listing-popup"
      closeButton={false}
      offset={[0, -14]}
      eventHandlers={{ remove: onClose }}
    >
      <Link to={`/listings/${point.id}`} className="flex w-[330px] items-center gap-3.5 p-2.5 text-text hover:text-text">
        {point.coverUrl ? (
          <img src={point.coverUrl} alt="" className="h-20 w-[110px] shrink-0 rounded-md object-cover" />
        ) : (
          <span className="flex h-20 w-[110px] shrink-0 items-center justify-center rounded-md bg-surface-2 text-subtle">
            <ImageOff size={22} />
          </span>
        )}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-base font-bold">
            {formatPrice(price)}
            {point.listingType === 'RENT' && <span className="font-medium"> /сар</span>}
          </span>
          <span className="line-clamp-1 text-[13px] text-text-2">{point.title}</span>
          {areaM2 !== undefined && (
            <span className="text-xs text-muted">
              {formatArea(areaM2)} · {formatPricePerSqm({ ...point, areaM2 })}
            </span>
          )}
        </span>
      </Link>
    </Popup>
  );
}

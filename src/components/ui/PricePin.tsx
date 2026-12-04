import { pricePinClass } from '@/components/map/pin';

interface PricePinProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

/** Газрын зураг дээрх үнийн pin (01, 02 дэлгэц): цагаан pill, идэвхтэй нь navy. */
export function PricePin({ label, active, onClick }: PricePinProps) {
  return (
    <button type="button" onClick={onClick} className={pricePinClass(active)}>
      {label}
    </button>
  );
}

import { useMemo } from 'react';
import { Marker } from 'react-leaflet';
import L from 'leaflet';
import { pricePinClass } from './pin';

interface PriceMarkerProps {
  lat: number;
  lng: number;
  label: string;
  active?: boolean;
  onClick?: () => void;
  onHover?: (hover: boolean) => void;
}

/** Үнийн pill pin (01, 02 дэлгэц) — Leaflet divIcon. */
export function PriceMarker({ lat, lng, label, active, onClick, onHover }: PriceMarkerProps) {
  const icon = useMemo(
    () =>
      L.divIcon({
        className: '',
        iconSize: [0, 0],
        html: `<div class="${pricePinClass(active)}" style="position:absolute;transform:translate(-50%,-50%);cursor:pointer">${escapeHtml(label)}</div>`,
      }),
    [label, active],
  );
  return (
    <Marker
      position={[lat, lng]}
      icon={icon}
      zIndexOffset={active ? 1000 : 0}
      eventHandlers={{
        click: () => onClick?.(),
        mouseover: () => onHover?.(true),
        mouseout: () => onHover?.(false),
      }}
    />
  );
}

/** 03 дэлгэцийн байршлын тэмдэг: том цэнхэр дугуй + байшингийн icon. */
export function HomeMarker({ lat, lng, size = 64 }: { lat: number; lng: number; size?: number }) {
  const icon = useMemo(
    () =>
      L.divIcon({
        className: '',
        iconSize: [0, 0],
        html: `<div class="flex items-center justify-center rounded-full bg-primary/90 shadow-raised" style="position:absolute;width:${size}px;height:${size}px;transform:translate(-50%,-50%)"><span class="flex items-center justify-center rounded-full border-2 border-surface text-surface" style="width:${Math.round(size * 0.45)}px;height:${Math.round(size * 0.45)}px"><svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(size * 0.25)}" height="${Math.round(size * 0.25)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span></div>`,
      }),
    [size],
  );
  return <Marker position={[lat, lng]} icon={icon} interactive={false} />;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

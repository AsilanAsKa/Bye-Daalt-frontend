import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, type ReactNode } from 'react';
import { MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import type { LatLngBoundsExpression, LatLngExpression, Map as LeafletMap } from 'leaflet';
import { Minus, Plus } from 'lucide-react';
import type { MapBounds } from '@/api/types';
import { boundsOf, UB_CENTER } from './geo';


interface BaseMapProps {
  center?: LatLngExpression;
  zoom?: number;
  bounds?: LatLngBoundsExpression;
  children?: ReactNode;
  className?: string;
  /** Газрын зураг хөдлөхөө больсноос 300 мс дараа. */
  onBoundsChange?: (b: MapBounds) => void;
  onMapClick?: (lat: number, lng: number) => void;
  zoomControls?: boolean;
  scrollWheelZoom?: boolean;
  onReady?: (map: LeafletMap) => void;
}

/** react-leaflet + OpenStreetMap tile. Zoom товч дизайны дагуу баруун дээд буланд. */
export function BaseMap({
  center = UB_CENTER,
  zoom = 13,
  bounds,
  children,
  className = '',
  onBoundsChange,
  onMapClick,
  zoomControls = true,
  scrollWheelZoom = true,
  onReady,
}: BaseMapProps) {
  return (
    <div className={`relative isolate overflow-hidden bg-map-bg ${className}`}>
      <MapContainer
        center={center}
        zoom={zoom}
        bounds={bounds}
        zoomControl={false}
        scrollWheelZoom={scrollWheelZoom}
        attributionControl
        className="h-full w-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        {onBoundsChange && <BoundsWatcher onChange={onBoundsChange} />}
        {onMapClick && <ClickWatcher onClick={onMapClick} />}
        {onReady && <ReadyHook onReady={onReady} />}
        {zoomControls && <ZoomControls />}
        {children}
      </MapContainer>
    </div>
  );
}

function BoundsWatcher({ onChange }: { onChange: (b: MapBounds) => void }) {
  const timer = useRef<number | undefined>(undefined);
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  }, [onChange]);
  const map = useMapEvents({
    moveend: () => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => cb.current(boundsOf(map)), 300);
    },
  });
  useEffect(() => {
    // Анхны bounds.
    cb.current(boundsOf(map));
    return () => window.clearTimeout(timer.current);
  }, [map]);
  return null;
}

function ClickWatcher({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onClick(e.latlng.lat, e.latlng.lng) });
  return null;
}

function ReadyHook({ onReady }: { onReady: (map: LeafletMap) => void }) {
  const map = useMap();
  useEffect(() => {
    onReady(map);
  }, [map, onReady]);
  return null;
}

function ZoomControls() {
  const map = useMap();
  const btn = 'flex h-10 w-10 items-center justify-center text-text hover:bg-surface-2';
  return (
    <div className="absolute right-4 top-4 z-[1000] flex flex-col overflow-hidden rounded-md bg-surface shadow-popover">
      <button type="button" className={btn} onClick={() => map.zoomIn()} aria-label="Томруулах">
        <Plus size={18} />
      </button>
      <span className="h-px bg-border" />
      <button type="button" className={btn} onClick={() => map.zoomOut()} aria-label="Жижигрүүлэх">
        <Minus size={18} />
      </button>
    </div>
  );
}

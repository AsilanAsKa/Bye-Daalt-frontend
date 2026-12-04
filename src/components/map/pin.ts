/** Үнийн pin-ий класс — React (`PricePin`) болон Leaflet divIcon хоёуланд. */
export function pricePinClass(active?: boolean) {
  return `whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold shadow-popover transition-colors ${
    active ? 'bg-navy text-surface' : 'border border-border bg-surface text-text hover:bg-navy hover:text-surface'
  }`;
}

import {
  Armchair,
  Baby,
  Car,
  Cctv,
  Check,
  Flame,
  PawPrint,
  Refrigerator,
  ShieldCheck,
  Snowflake,
  Sparkles,
  WashingMachine,
  Wifi,
  ArrowUpDown,
  type LucideIcon,
} from 'lucide-react';

/** Тохижилтын код → icon (backend `amenities.code`). Мэдэгдэхгүй код бол ✓. */
const ICONS: Record<string, LucideIcon> = {
  PARKING: Car,
  ELEVATOR: ArrowUpDown,
  FURNISHED: Armchair,
  WIFI: Wifi,
  BALCONY: Sparkles,
  PETS_ALLOWED: PawPrint,
  WASHING_MACHINE: WashingMachine,
  REFRIGERATOR: Refrigerator,
  AIR_CONDITIONER: Snowflake,
  CENTRAL_HEATING: Flame,
  SECURITY: ShieldCheck,
  CCTV: Cctv,
  PLAYGROUND: Baby,
};

export function amenityIcon(code: string): LucideIcon {
  return ICONS[code] ?? Check;
}

import type { ReactNode } from 'react';

interface ChipProps {
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
  count?: number;
  className?: string;
}

/** Шүүлтүүрийн pill (нүүр хуудасны «Бүгд / Орон сууц…», самбарын төлөвийн шүүлтүүр). */
export function Chip({ active, onClick, children, count, className = '' }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors ${
        active ? 'border-primary bg-primary-50 text-primary' : 'border-border-strong bg-surface text-text-2 hover:bg-surface-2'
      } ${className}`}
    >
      {children}
      {count !== undefined && <span className={active ? 'text-primary' : 'text-muted'}>{count}</span>}
    </button>
  );
}

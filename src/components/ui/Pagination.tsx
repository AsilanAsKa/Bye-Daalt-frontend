import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}

/** 1 … 4 5 [6] 7 8 … 20 */
export function Pagination({ page, totalPages, onChange, className = '' }: PaginationProps) {
  if (totalPages <= 1) return null;
  const pages = pageList(page, totalPages);
  const btn = 'flex h-9 min-w-9 items-center justify-center rounded-md px-2 text-sm font-medium transition-colors';
  return (
    <nav aria-label="Хуудаслалт" className={`flex items-center justify-center gap-1 ${className}`}>
      <button
        type="button"
        className={`${btn} text-text-2 hover:bg-surface-2 disabled:opacity-40`}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Өмнөх хуудас"
      >
        <ChevronLeft size={18} />
      </button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="px-1 text-sm text-subtle">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`${btn} ${p === page ? 'bg-primary text-surface' : 'text-text-2 hover:bg-surface-2'}`}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        className={`${btn} text-text-2 hover:bg-surface-2 disabled:opacity-40`}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="Дараагийн хуудас"
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}

function pageList(page: number, total: number): (number | '…')[] {
  const set = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('…');
    out.push(p);
  });
  return out;
}

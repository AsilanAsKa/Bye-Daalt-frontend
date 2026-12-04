import type { ReactNode } from 'react';
import type { BadgeTone } from '@/lib/labels';

// components.json → badge/*: pad [3,10], radius full, 12/600.
const tones: Record<BadgeTone, string> = {
  blue: 'bg-primary-50 text-primary',
  green: 'bg-success-50 text-success',
  gray: 'bg-surface-2 text-text-2',
  amber: 'bg-warning-50 text-warning',
  red: 'bg-danger-50 text-danger',
  violet: 'bg-violet-50 text-violet',
};

export function Badge({ tone = 'gray', children, className = '' }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-[3px] text-xs font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

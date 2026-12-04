import type { HTMLAttributes } from 'react';

/** Цагаан карт: border + radius-lg (ихэнх дэлгэцийн хайрцаг). */
export function Card({ className = '', ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-lg border border-border bg-surface ${className}`} {...rest} />;
}

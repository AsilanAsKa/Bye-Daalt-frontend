import { useState } from 'react';
import { Star } from 'lucide-react';

interface StarsProps {
  value: number;
  size?: number;
  className?: string;
}

/** Үнэлгээ харуулах (★ star өнгөөр). */
export function Stars({ value, size = 14, className = '' }: StarsProps) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value} од`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= Math.round(value) ? 'fill-star text-star' : 'text-border-strong'}
        />
      ))}
    </span>
  );
}

interface StarInputProps {
  value: number;
  onChange: (value: number) => void;
  size?: number;
}

/** Үнэлгээ сонгох (1–5). */
export function StarInput({ value, onChange, size = 36 }: StarInputProps) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div role="radiogroup" aria-label="Үнэлгээ" className="flex gap-2" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} од`}
          onMouseEnter={() => setHover(i)}
          onClick={() => onChange(i)}
          className="rounded-sm transition-transform hover:scale-110"
        >
          <Star size={size} className={i <= shown ? 'fill-star text-star' : 'text-border-strong'} />
        </button>
      ))}
    </div>
  );
}

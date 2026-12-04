interface SegmentedProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  size?: 'md' | 'sm';
  className?: string;
  'aria-label'?: string;
}

/** «Түрээс / Худалдах» сонголт: surface-2 дэвсгэр, идэвхтэй нь primary. */
export function Segmented<T extends string>({ value, onChange, options, size = 'md', className = '', ...rest }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={rest['aria-label']} className={`inline-flex rounded-md bg-surface-2 p-1 ${className}`}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`rounded-[8px] font-medium transition-colors ${size === 'md' ? 'px-4 py-2 text-sm' : 'px-3 py-1.5 text-[13px]'} ${
              active ? 'bg-primary text-surface shadow-card' : 'text-text-2 hover:text-text'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

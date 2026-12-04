interface TabsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  tabs: { value: T; label: string; count?: number }[];
  className?: string;
}

/** Доогуур зураастай tab. */
export function Tabs<T extends string>({ value, onChange, tabs, className = '' }: TabsProps<T>) {
  return (
    <div role="tablist" className={`flex gap-6 overflow-x-auto border-b border-border ${className}`}>
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.value)}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 pb-3 pt-1 text-sm font-semibold transition-colors ${
              active ? 'border-primary text-text' : 'border-transparent text-muted hover:text-text-2'
            }`}
          >
            {t.label}
            {t.count !== undefined && (
              <span className={`rounded-full px-2 py-px text-xs ${active ? 'bg-primary-50 text-primary' : 'bg-surface-2 text-muted'}`}>
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

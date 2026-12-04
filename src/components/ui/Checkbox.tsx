import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/** components.json → checkbox: 18×18, radius 4, border-strong 1.5 / primary + check. */
export function Checkbox({ checked, onChange, label, disabled, className = '' }: CheckboxProps) {
  return (
    <label className={`inline-flex cursor-pointer select-none items-center gap-2 text-sm text-text-2 ${disabled ? 'cursor-not-allowed opacity-50' : ''} ${className}`}>
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        aria-hidden
        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] peer-focus-visible:ring-2 peer-focus-visible:ring-primary-100 ${
          checked ? 'bg-primary text-surface' : 'border-[1.5px] border-border-strong bg-surface'
        }`}
      >
        {checked && <Check size={14} strokeWidth={3} />}
      </span>
      {label}
    </label>
  );
}

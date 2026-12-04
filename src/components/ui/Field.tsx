import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { fieldBoxClass } from './field-styles';

interface FieldShellProps {
  label?: ReactNode;
  error?: string;
  hint?: ReactNode;
  id: string;
  className?: string;
  children: ReactNode;
}

/** components.json → input/select/textarea: label 13/500 text-2, gap 6, field pad [12,14], radius 10. */
export function FieldShell({ label, error, hint, id, className = '', children }: FieldShellProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-[13px] font-medium text-text-2">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  error?: string;
  hint?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, leading, trailing, containerClassName, className = '', id, ...rest },
  ref,
) {
  const autoId = useId();
  const fid = id ?? autoId;
  return (
    <FieldShell label={label} error={error} hint={hint} id={fid} className={containerClassName}>
      <div className={fieldBoxClass(error)}>
        {leading && <span className="shrink-0 text-muted">{leading}</span>}
        <input
          ref={ref}
          id={fid}
          aria-invalid={!!error}
          aria-describedby={error ? `${fid}-error` : undefined}
          className={`min-w-0 flex-1 bg-transparent py-3 placeholder:text-subtle focus:outline-none ${className}`}
          {...rest}
        />
        {trailing && <span className="shrink-0 text-muted">{trailing}</span>}
      </div>
    </FieldShell>
  );
});

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: ReactNode;
  error?: string;
  hint?: ReactNode;
  options: { value: string | number; label: string }[];
  placeholder?: string;
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, options, placeholder, containerClassName, className = '', id, ...rest },
  ref,
) {
  const autoId = useId();
  const fid = id ?? autoId;
  return (
    <FieldShell label={label} error={error} hint={hint} id={fid} className={containerClassName}>
      <div className={`relative ${fieldBoxClass(error)} px-0`}>
        <select
          ref={ref}
          id={fid}
          aria-invalid={!!error}
          className={`w-full appearance-none bg-transparent py-3 pl-3.5 pr-10 focus:outline-none ${className}`}
          {...rest}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={18} className="pointer-events-none absolute right-3.5 text-muted" />
      </div>
    </FieldShell>
  );
});

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  error?: string;
  hint?: ReactNode;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, containerClassName, className = '', id, rows = 4, ...rest },
  ref,
) {
  const autoId = useId();
  const fid = id ?? autoId;
  return (
    <FieldShell label={label} error={error} hint={hint} id={fid} className={containerClassName}>
      <div className={`${fieldBoxClass(error)} items-start`}>
        <textarea
          ref={ref}
          id={fid}
          rows={rows}
          aria-invalid={!!error}
          className={`min-h-[72px] w-full resize-y bg-transparent py-3 placeholder:text-subtle focus:outline-none ${className}`}
          {...rest}
        />
      </div>
    </FieldShell>
  );
});

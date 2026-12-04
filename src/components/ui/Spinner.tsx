import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  size?: number;
  className?: string;
  label?: string;
}

export function Spinner({ size = 20, className = '', label = 'Ачаалж байна' }: SpinnerProps) {
  return (
    <Loader2
      size={size}
      className={`animate-spin text-primary ${className}`}
      role="status"
      aria-label={label}
    />
  );
}

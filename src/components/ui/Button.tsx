import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Loader2, type LucideIcon } from 'lucide-react';
import { buttonClass, buttonIconSize, type ButtonSize, type ButtonVariant } from './button-styles';

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  fullWidth?: boolean;
  children?: ReactNode;
}

interface ButtonProps extends CommonProps, ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size = 'md', icon: Icon, iconRight: IconRight, fullWidth, loading, className = '', children, disabled, type = 'button', ...rest },
  ref,
) {
  const s = buttonIconSize[size];
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`${buttonClass(variant, size, fullWidth)} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 size={s} className="animate-spin" /> : Icon && <Icon size={s} />}
      {children}
      {IconRight && <IconRight size={s} />}
    </button>
  );
});

type LinkButtonProps = CommonProps & LinkProps;

/** Товч шиг харагдах холбоос. */
export function LinkButton({ variant, size = 'md', icon: Icon, iconRight: IconRight, fullWidth, className = '', children, ...rest }: LinkButtonProps) {
  const s = buttonIconSize[size];
  return (
    <Link className={`${buttonClass(variant, size, fullWidth)} ${className}`} {...rest}>
      {Icon && <Icon size={s} />}
      {children}
      {IconRight && <IconRight size={s} />}
    </Link>
  );
}

/** Зөвхөн icon-той дугуй товч (хаах, ♥, чат…). */
export const IconButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string; size?: number; tone?: 'default' | 'surface' }
>(function IconButton({ icon: Icon, label, size = 18, tone = 'default', className = '', type = 'button', ...rest }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center rounded-full p-2 transition-colors disabled:opacity-50 ${
        tone === 'surface' ? 'bg-surface-2 text-text-2 hover:bg-border' : 'text-text-2 hover:bg-surface-2'
      } ${className}`}
      {...rest}
    >
      <Icon size={size} />
    </button>
  );
});

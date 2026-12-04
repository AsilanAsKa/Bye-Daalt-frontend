export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger' | 'dark' | 'white';
export type ButtonSize = 'md' | 'sm';

// components.json → button/*: pad [12,18], radius 10, 14/600, icon 18.
const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-surface hover:bg-primary-hover',
  secondary: 'border border-border-strong bg-surface text-text hover:bg-surface-2',
  soft: 'bg-primary-50 text-primary hover:bg-primary-100',
  ghost: 'text-text-2 hover:bg-surface-2',
  danger: 'bg-danger-50 text-danger hover:bg-danger hover:text-surface',
  dark: 'bg-navy text-surface hover:bg-navy-2',
  white: 'bg-surface text-navy hover:bg-surface-2',
};

const sizes: Record<ButtonSize, string> = {
  md: 'gap-2 px-[18px] py-3 text-sm',
  sm: 'gap-1.5 px-3 py-2 text-[13px]',
};

export const buttonIconSize: Record<ButtonSize, number> = { md: 18, sm: 16 };

export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', fullWidth = false) {
  return [
    'inline-flex shrink-0 items-center justify-center rounded-md font-semibold transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    sizes[size],
    // border-тэй хувилбарын өндөр бусадтайгаа тэнцүү байх.
    variant === 'secondary' ? (size === 'md' ? 'py-[11px]' : 'py-[7px]') : '',
    fullWidth ? 'w-full' : '',
  ].join(' ');
}

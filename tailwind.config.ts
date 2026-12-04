import type { Config } from 'tailwindcss';
import tokens from './docs/design/spec/tokens.json';

// Бүх өнгө, radius, сүүдэр docs/design/spec/tokens.json-оос ирнэ.
// Кодонд hex утга шууд бичихгүй: `bg-primary`, `text-text-2`, `shadow-card` гэх мэт ашиглана.
const px = (v: number) => `${v}px`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      ...tokens.colors,
    },
    fontFamily: {
      sans: [tokens.font.family, 'system-ui', 'sans-serif'],
    },
    fontWeight: {
      ...Object.fromEntries(
        Object.entries(tokens.font.weights).map(([k, v]) => [k, String(v)]),
      ),
      normal: String(tokens.font.weights.regular),
    },
    borderRadius: {
      none: '0',
      ...Object.fromEntries(
        Object.entries(tokens.radius).map(([k, v]) => [k, px(v)]),
      ),
      DEFAULT: px(tokens.radius.md),
    },
    extend: {
      boxShadow: tokens.shadow,
      letterSpacing: {
        // Текст ≥ 24px бол -2% (tokens.font.note)
        display: '-0.02em',
        snug: '-0.01em',
      },
      maxWidth: {
        frame: px(tokens.layout.frameWidth),
      },
      spacing: {
        page: px(tokens.layout.pagePaddingX),
        header: px(tokens.layout.headerHeight),
      },
      keyframes: {
        'toast-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'toast-in': 'toast-in 160ms ease-out',
      },
    },
  },
  plugins: [],
} satisfies Config;

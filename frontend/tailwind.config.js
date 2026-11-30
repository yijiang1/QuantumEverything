/** @type {import('tailwindcss').Config} */

// Colors come from CSS variables in src/index.css, so one set of class names
// serves both the warm light theme (default) and the dark "quantum" theme.
const SHADES = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']
const scale = name => Object.fromEntries(SHADES.map(s => [s, `rgb(var(--${name}-${s}) / <alpha-value>)`]))
const token = name => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gray: scale('gray'),
        brand: {
          ...scale('brand'),
          solid: token('brand-solid'),
          'solid-hover': token('brand-solid-hover'),
        },
        'on-brand': token('on-brand'),
        page: token('page'),
        surface: token('surface'),
        glow: token('glow'),
        ...Object.fromEntries(
          ['cyan', 'indigo', 'blue', 'amber', 'emerald', 'rose', 'yellow', 'orange', 'violet', 'red', 'green']
            .map(n => [n, scale(n)]),
        ),
      },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
      },
    },
  },
  plugins: [],
}

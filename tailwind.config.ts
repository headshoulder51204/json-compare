import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        skin: {
          bg:      'var(--bg)',
          panel:   'var(--bg-panel)',
          header:  'var(--bg-header)',
          border:  'var(--border)',
          text:    'var(--text)',
          muted:   'var(--text-muted)',
          accent:  'var(--accent)',
          accent2: 'var(--accent-2)',
        },
      },
      fontFamily: {
        sans:    ['var(--font-nunito)', 'Nunito', 'system-ui', 'sans-serif'],
        display: ['var(--font-amatic)', "'Amatic SC'", 'cursive'],
        mono:    ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      keyframes: {
        'fade-in':  { '0%': { opacity:'0', transform:'translateY(4px)' }, '100%': { opacity:'1', transform:'translateY(0)' } },
        'slide-up': { '0%': { opacity:'0', transform:'translateY(8px)' }, '100%': { opacity:'1', transform:'translateY(0)' } },
        'float':    { '0%,100%': { transform:'translateY(0px)' }, '50%': { transform:'translateY(-7px)' } },
        'wiggle':   { '0%,100%': { transform:'rotate(0deg)' }, '25%': { transform:'rotate(-7deg)' }, '75%': { transform:'rotate(7deg)' } },
      },
      animation: {
        'fade-in':  'fade-in 0.2s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
        'float':    'float 3s ease-in-out infinite',
        'wiggle':   'wiggle 0.4s ease-in-out',
      },
    },
  },
  plugins: [],
};
export default config;

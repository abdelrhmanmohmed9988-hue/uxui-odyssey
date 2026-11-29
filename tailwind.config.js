/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        theme: {
          base: 'var(--theme-bg-base)',
          panel: 'var(--theme-bg-panel)',
          card: 'var(--theme-bg-card)',
          'card-hover': 'var(--theme-bg-card-hover)',
          border: 'var(--theme-border)',
          'border-strong': 'var(--theme-border-strong)',
          accent: 'var(--theme-accent)',
          'accent-hover': 'var(--theme-accent-hover)',
          'accent-active': 'var(--theme-accent-active)',
          'accent-contrast': 'var(--theme-accent-contrast)',
          'accent-subtle': 'var(--theme-accent-subtle)',
          main: 'var(--theme-text-main)',
          secondary: 'var(--theme-text-secondary)',
          muted: 'var(--theme-text-muted)',
        },
        ux: {
          light: '#a7f3d0',
          DEFAULT: '#10b981',
          dark: '#047857',
          glow: '#34d399',
        },
        ui: {
          light: '#a5f3fc',
          DEFAULT: '#06b6d4',
          dark: '#0e7490',
          neon: '#00f0ff',
          magenta: '#ff007f',
        },
        hud: {
          bg: 'rgba(15, 23, 42, 0.82)',
          border: 'rgba(56, 189, 248, 0.35)',
          glow: 'rgba(56, 189, 248, 0.25)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Cairo', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}


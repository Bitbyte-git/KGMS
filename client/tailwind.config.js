/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // ── KGMS Luxury Light Design Tokens ─────────────────────────────
        brand: {
          porcelain: '#F8FAFC',   // base background – pearl alabaster
          teal: '#0D9488',   // primary accent – emerald lagoon teal
          tealDark: '#0F766E',   // deep teal hover / active
          tealLight: '#F0FDFA',   // subtle mint-teal glow
          gold: '#D97706',   // luxury champagne gold
          goldLight: '#FEF3C7',   // soft gold tint
          raspberry: '#E11D48',   // royal crimson / ruby
          raspberryLight: '#FFF1F2',
          periwinkle: '#3B82F6',   // prestige sapphire periwinkle
          periwinkleLight: '#EFF6FF',
          amber: '#D97706',   // imperial amber
          amberLight: '#FFFBEB',
          slate: '#0F172A',   // executive navy slate
          muted: '#475569',   // secondary text
          subtle: '#94A3B8',   // subtle placeholder / borders
          border: '#E2E8F0',   // ultra-fine crisp border
          borderLight: '#F1F5F9',   // subtle inner divider
          surface: '#FFFFFF',   // pure diamond white card
          hover: '#F8FAFC',   // subtle clean hover
          success: '#059669',   // emerald success
          successLight: '#ECFDF5',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgba(15, 23, 42, 0.05)',
        '2xs': '0 1px 2px 0 rgba(15, 23, 42, 0.03)',
        card: '0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 2px 6px -1px rgba(15, 23, 42, 0.02)',
        'card-hover': '0 12px 28px -4px rgba(15, 23, 42, 0.08), 0 4px 10px -2px rgba(15, 23, 42, 0.03)',
        dropdown: '0 16px 36px -4px rgba(15, 23, 42, 0.12), 0 4px 12px -2px rgba(15, 23, 42, 0.04)',
        modal: '0 24px 64px -8px rgba(15, 23, 42, 0.18)',
        'glow-teal': '0 4px 20px -2px rgba(13, 148, 136, 0.28)',
        'glow-gold': '0 4px 20px -2px rgba(217, 119, 6, 0.25)',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      transitionDuration: { DEFAULT: '150ms' },
    },
  },
  plugins: [],
};

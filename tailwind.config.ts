/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Pipeline phase colors — bright, saturated, on light bg
        phase: {
          recon:        { DEFAULT: '#06B6D4', light: '#ECFEFF', mid: '#67E8F9' },       // cyan
          analysis:     { DEFAULT: '#8B5CF6', light: '#F5F3FF', mid: '#C4B5FD' },       // violet
          verification: { DEFAULT: '#F59E0B', light: '#FFFBEB', mid: '#FCD34D' },       // amber
          reporting:    { DEFAULT: '#10B981', light: '#ECFDF5', mid: '#6EE7B7' },       // emerald
          orchestration:{ DEFAULT: '#EC4899', light: '#FDF2F8', mid: '#F9A8D4' },       // pink
        },
        // Severity
        severity: {
          error:   '#EF4444',
          warning: '#F59E0B',
          info:    '#3B82F6',
          ok:      '#10B981',
        },
        // Surfaces — warm white
        surface: {
          0: '#FFFFFF',
          1: '#F9FAFB',
          2: '#F3F4F6',
          3: '#E5E7EB',
        },
        // Accent — vibrant blue-indigo
        accent: {
          DEFAULT: '#6366F1',
          hover:   '#4F46E5',
          light:   '#EEF2FF',
        },
        border: {
          DEFAULT: '#E5E7EB',
          strong:  '#D1D5DB',
        },
        text: {
          primary:   '#111827',
          secondary: '#6B7280',
          tertiary:  '#9CA3AF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'node':       '0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)',
        'node-hover': '0 4px 16px rgba(0,0,0,0.10), 0 8px 24px rgba(0,0,0,0.06)',
        'panel':      '0 1px 2px rgba(0,0,0,0.05)',
        'dropdown':   '0 10px 40px rgba(0,0,0,0.12)',
      },
      animation: {
        'slide-in-left':  'slideInLeft 0.2s ease-out',
        'slide-in-right': 'slideInRight 0.2s ease-out',
        'slide-up':       'slideUp 0.15s ease-out',
        'fade-in':        'fadeIn 0.15s ease-out',
      },
      keyframes: {
        slideInLeft:  { from: { transform: 'translateX(-12px)', opacity: '0' }, to: { transform: 'translateX(0)', opacity: '1' } },
        slideInRight: { from: { transform: 'translateX(12px)', opacity: '0' },  to: { transform: 'translateX(0)', opacity: '1' } },
        slideUp:      { from: { transform: 'translateY(8px)', opacity: '0' },   to: { transform: 'translateY(0)', opacity: '1' } },
        fadeIn:       { from: { opacity: '0' }, to: { opacity: '1' } },
      },
    },
  },
  plugins: [],
};

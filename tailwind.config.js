/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: '#0B0F19',
        raised: '#111827',
        card: '#161D2B',
        line: '#252E42',
        accent: { DEFAULT: '#6366F1', hover: '#5558E3' },
        success: '#22C55E',
        warning: '#F59E0B',
        ink: '#F9FAFB',
        muted: '#9CA3AF',
      },
      fontFamily: {
        sans: ['Geist', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};

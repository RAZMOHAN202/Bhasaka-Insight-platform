/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { amber: '#F59E0B', pink: '#EC4899', rose: '#BE185D' },
        surface: { DEFAULT: '#FAFAFA', white: '#FFFFFF' },
        ink: { DEFAULT: '#0A0A0F', secondary: '#52525B' },
      },
      fontFamily: {
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 4px 24px rgba(0,0,0,0.08)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.13)',
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(210, 30%, 95%)',
        accent: 'hsl(290, 60%, 65%)',
        primary: 'hsl(190, 70%, 50%)',
        surface: 'hsl(0, 0%, 100%)',
        'text-primary': 'hsl(210, 40%, 15%)',
        'text-secondary': 'hsl(210, 30%, 45%)',
      },
      borderRadius: {
        lg: '12px',
        md: '8px',
        sm: '4px',
      },
      spacing: {
        lg: '16px',
        md: '8px',
        sm: '4px',
        xl: '24px',
      },
      boxShadow: {
        card: '0 2px 10px hsla(210, 40%, 15%, 0.08)',
      },
      fontSize: {
        body: ['1rem', { lineHeight: '1.5' }],
        display: ['2xl', { fontWeight: '700' }],
        heading1: ['xl', { fontWeight: '600' }],
      },
      transitionDuration: {
        base: '200ms',
        fast: '100ms',
      },
      transitionTimingFunction: {
        'ease-in-out': 'ease-in-out',
      },
    },
  },
  plugins: [],
}


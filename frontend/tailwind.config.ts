import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // FinBridge brand colors
        primary: {
          50: '#E8F5E9',
          100: '#C8E6C9',
          200: '#A5D6A7',
          300: '#81C784',
          400: '#66BB6A',
          500: '#2E7D32', // Main green
          600: '#2E7D32',
          700: '#1B5E20',
          800: '#1B5E20',
          900: '#0D3D14',
        },
        accent: {
          500: '#00897B', // Teal accent
        },
        danger: {
          500: '#D32F2F',
        },
        warning: {
          500: '#F9A825',
        },
      },
    },
  },
  plugins: [],
}
export default config

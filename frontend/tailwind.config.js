/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          900: '#020617', // Very dark slate (almost black)
          800: '#0f172a', // Dark slate (card bg)
          700: '#1e293b', // Borders
          600: '#334155', // Muted text
          
          primary: '#0ea5e9', // Sky blue
          secondary: '#6366f1', // Indigo
          accent: '#22d3ee', // Cyan Neon (Honeypot active)
          
          danger: '#ef4444', // Red (Malware)
          success: '#10b981', // Green (Safe)
          warning: '#f59e0b', // Amber (Suspicious)
        }
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', "Liberation Mono", "Courier New", 'monospace'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 3s linear infinite',
      }
    },
  },
  plugins: [],
}

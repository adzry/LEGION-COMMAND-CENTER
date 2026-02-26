import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./pages/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}', './app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: '#0a0a0f', card: '#0d1117', border: '#1a2a3a' },
        cyan: { DEFAULT: '#00ccff', dim: '#0088aa' },
        green: { DEFAULT: '#00ff88', dim: '#00aa55' },
        amber: { DEFAULT: '#ffd60a', dim: '#aa8800' },
        red: { DEFAULT: '#ff2d55', dim: '#aa1133' },
        purple: { DEFAULT: '#8b5cf6' },
        indigo: { DEFAULT: '#6366f1' },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          from: { 'text-shadow': '0 0 10px #00ccff, 0 0 20px #00ccff' },
          to: { 'text-shadow': '0 0 20px #00ccff, 0 0 40px #00ccff, 0 0 60px #00ccff' },
        },
      },
    },
  },
  plugins: [],
};
export default config;

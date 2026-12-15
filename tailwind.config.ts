import type { Config } from 'tailwindcss'

// Mirrors the Neorealist tokens defined in src/app/globals.css.
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F0ECE4',
        surface: '#F8F6F1',
        recessed: '#E5E0D6',
        slab: '#181816',
        ink: '#161614',
        inkSecondary: '#545049',
        inkMuted: '#7C776E',
        inkOnDark: '#ECE8E0',
        signal: '#B53E2A',
        signalHover: '#963120',
        olive: '#3F4E3E',
        border: 'rgba(22, 22, 20, 0.16)',
        borderStrong: 'rgba(22, 22, 20, 0.38)',
      },
      fontFamily: {
        display: ['Instrument Serif', 'Newsreader', 'Georgia', 'serif'],
        sans: ['Inter', 'Helvetica Neue', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'JetBrains Mono', 'monospace'],
      },
      borderRadius: { sharp: '2px', plate: '4px' },
    },
  },
}

export default config

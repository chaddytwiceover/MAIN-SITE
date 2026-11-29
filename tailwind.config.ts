import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: '#070709',
        bgSoft: '#0e0f14',
        bgRaise: '#161821',
        platinum: '#F1F3F7',
        silver: '#CBD2DC',
        titanium: '#7B8291',
        charcoal: '#232630',
        text: '#F1F3F7',
        textDim: '#CBD2DC',
        textFaint: '#7B8291',
        lime: '#D6FF5C',
        neon: '#7AFFD2',
        amber: '#FFB86B',
        border: 'rgba(255, 255, 255, 0.12)',
      },
      fontFamily: {
        serif: ['Instrument Serif', 'Newsreader', 'ui-serif', 'Georgia', 'serif'],
        mono: ['IBM Plex Mono', 'Geist Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['Inter', 'Geist Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Anton', 'Impact', '"Arial Black"', 'sans-serif'],
      },
    },
  },
}

export default config

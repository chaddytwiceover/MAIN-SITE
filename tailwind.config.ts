import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F5F5F2',
        bgSoft: '#FCFCFA',
        bgRaise: '#EAEAE6',
        platinum: '#16181D',
        silver: '#5B616E',
        titanium: '#5B616E',
        charcoal: '#DADCE0',
        text: '#16181D',
        textDim: '#5B616E',
        textFaint: '#878D99',
        pastelIce: '#D8E7F3',
        pastelSage: '#DCEBE3',
        pastelLilac: '#E4E1F2',
        pastelSand: '#EFE4D8',
        accent: '#2A4B66',
        border: '#DADCE0',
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

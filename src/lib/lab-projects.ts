export interface ProjectStills {
  prefix: string
  small: number
  width: number
  height: number
  frames: { caption: string; alt: string }[]
}

export interface LabProject {
  action?: 'Play game' | 'Open website' | 'Run experiment'
  stills?: ProjectStills
  slug: string
  title: string
  description: string
  techNotes?: string
  tags: string[]
  status: 'live' | 'prototype' | 'experiment' | 'coming soon'
  demoUrl: string
  gameUrl?: string
  sourceUrl?: string
  featured?: boolean
  hidden?: boolean
}

export const labProjects: LabProject[] = [
  {
    slug: 'ascent',
    title: 'Ascent',
    description: "Join a flight agency as an intern. Build rockets, call how high they'll go, then launch and see how close you came.",
    stills: {
      prefix: 'ascent', small: 320, width: 640, height: 640,
      frames: [
        { caption: 'First Flight', alt: 'A checkered rocket climbs past its launch tower, with time, altitude and speed readouts beside it.' },
        { caption: 'The hangar', alt: 'A finished rocket on its stand, next to a check showing that its thrust beats its weight.' },
      ],
    },
    techNotes: "Rocket career game in React with a physics-based flight simulation, Three.js launches and saves in the browser, deployed on Vercel.",
    featured: true,
    tags: ['React', 'TypeScript', 'Three.js', 'Vite'],
    status: 'live',
    demoUrl: '/lab/ascent/',
    gameUrl: 'https://ascent-roan-three.vercel.app/',
    sourceUrl: 'https://github.com/chaddytwiceover/ASCENT',
  },
  {
    slug: 'independent',
    title: 'Independent',
    description: "Start a record label with $100,000. Scout artists, sign deals and put out records against three rival labels.",
    stills: {
      prefix: 'independent', small: 320, width: 640, height: 640,
      frames: [
        { caption: 'The bedroom studio', alt: 'A cartoon recording studio at sunset, with buttons for artists, charts, releases and finances.' },
        { caption: 'Scouting artists', alt: 'Two unsigned artists, Vesper and Velour, with their estimated talent, fans and asking price.' },
      ],
    },
    techNotes: "Seeded record label simulation in React with a Three.js office and saves in the browser, deployed on Vercel.",
    featured: true,
    tags: ['React', 'TypeScript', 'Three.js', 'Vite'],
    status: 'live',
    demoUrl: '/lab/independent/',
    gameUrl: 'https://independent-game-ashen.vercel.app/',
  },
  {
    slug: 'oval-or-bust',
    title: 'Oval or Bust',
    description: "Create a candidate, survive the debates and election night, then try to run the country.",
    stills: {
      prefix: 'oval', small: 320, width: 640, height: 640,
      frames: [
        { caption: 'Outside the White House', alt: 'A smiling cartoon candidate stands on the path to the White House as fireworks go off.' },
        { caption: 'Election night', alt: 'A tile map of the states fills in red and blue. The count reads 164 to 221 with five states too close to call.' },
      ],
    },
    techNotes: "Single-file React game with a seeded election engine, deployed on Vercel.",
    featured: true,
    tags: ['React', 'TypeScript', 'Vite'],
    status: 'live',
    demoUrl: '/lab/oval-or-bust/',
    gameUrl: 'https://oval-or-bust.vercel.app/',
  },
  {
    slug: 'flowerquest',
    title: "Monnie's Flower Quest",
    description: "Collect flowers, dodge garden pests and open the gate to the next patch.",
    stills: {
      prefix: 'garden', small: 240, width: 480, height: 915,
      frames: [
        { caption: 'Sunflower on the path', alt: 'Monnie stands below a sunflower at a fork. The flower counter reads zero of eight.' },
        { caption: 'First bloom collected', alt: 'Monnie reaches the fork. The sunflower is gone and the counter reads one of eight.' },
      ],
    },
    techNotes: "Phaser gameplay embedded through the lab shell, with standalone game deployed on Vercel.",
    featured: true,
    tags: ['Phaser', 'React', 'TypeScript', 'Vite'],
    status: 'live',
    demoUrl: '/lab/flowerquest/',
    gameUrl: 'https://flowerquest.vercel.app/',
    sourceUrl: 'https://github.com/chaddytwiceover/flowerquest'
  },
  {
    slug: 'south-florida-fighter',
    title: 'South Florida Fighter',
    description: "Trade punches on the streets of South Florida in a two-dimensional arcade fighter.",
    stills: {
      prefix: 'fighter', small: 240, width: 448, height: 448,
      frames: [
        { caption: 'A1A Ocean Boardwalk', alt: 'A fighter stands on a beachside bench as an opponent approaches along the boardwalk.' },
        { caption: 'Wynwood Graffiti District', alt: 'Two fighters face off below a mural of a pink flamingo and a sea turtle.' },
      ],
    },
    techNotes: "Custom 2D arcade engine with frame-accurate cancel windows, deployed on Vercel.",
    featured: true,
    tags: ['Arcade', 'Canvas', 'TypeScript', 'Vite'],
    status: 'live',
    demoUrl: '/lab/south-florida-fighter/',
    gameUrl: process.env.NEXT_PUBLIC_SF_FIGHTER_URL ?? 'https://south-florida-fighter.vercel.app',
    sourceUrl: 'https://github.com/chaddytwiceover/south-florida-fighter'
  },
  {
    slug: 'simon-says',
    title: 'Simon Says Game',
    description: "Watch the pads light up, then tap the colors back in order. Each round adds a beat.",
    stills: {
      prefix: 'simon', small: 320, width: 640, height: 640,
      frames: [
        { caption: 'Watch the pads', alt: 'Four unlit colored pads wait for the first sequence.' },
        { caption: 'Repeat red first', alt: 'The top-right red pad lights up to start the sequence.' },
      ],
    },
    techNotes: "State machine flow + Web Audio synthesizer + tuned difficulty curve.",
    featured: true,
    tags: ['JavaScript', 'Web Audio API', 'CSS Grid'],
    status: 'live',
    demoUrl: '/lab/simon-says/',
    gameUrl: 'https://simon-says-neon.vercel.app/',
  },
  {
    slug: 'tic-tac-toe',
    title: 'Tic Tac Toe',
    description: "Claim three squares in a row against the computer or pass the board to a friend.",
    stills: {
      prefix: 'tic', small: 320, width: 640, height: 640,
      frames: [
        { caption: 'Preview the corner', alt: 'A faint glow previews the bottom-right square.' },
        { caption: 'Complete the diagonal', alt: 'X fills the bottom-right square and a winning line crosses the board.' },
      ],
    },
    techNotes: "Minimax algorithm with alpha-beta pruning & opening book optimization, tactical heuristic AI, and animated SVG win lines.",
    featured: true,
    tags: ['JavaScript', 'Minimax AI', 'Heuristic AI', 'CSS Grid'],
    status: 'live',
    demoUrl: '/lab/tic-tac-toe/',
    gameUrl: 'https://tic-tac-toe-two-self-24.vercel.app/',
    sourceUrl: 'https://github.com/chaddytwiceover/tic-tac-toe'
  }
]

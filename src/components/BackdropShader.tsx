'use client'

import { usePathname } from 'next/navigation'
import ShaderCanvas from './ShaderCanvas'

/** Site-wide backdrop: held still on game pages and on small screens. */
export default function BackdropShader() {
  const pathname = usePathname() ?? ''
  const gamePage = /^\/lab\/[^/]+\/?$/.test(pathname)
  return <ShaderCanvas variant="backdrop" still={gamePage} stillOnSmallScreens />
}

/*
 * New Year 2027 decorations. To retire them, delete this file, NewYearCountdown and
 * src/app/new-year.css, then remove their uses in the layout, home page, Nav, Footer and Socials.
 */

const RAYS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * Math.PI) / 6
  const long = i % 2 === 0
  // Rounded so the server and the browser render the same markup.
  const at = (radius: number) => [Math.cos(angle), Math.sin(angle)].map(n => (n * radius).toFixed(2))
  return { line: [at(20), at(long ? 66 : 46)], dot: at(long ? 86 : 64), long }
})

const RAY_PATH = RAYS.map(({ line: [from, to] }) => `M${from.join(' ')}L${to.join(' ')}`).join('')

function Firework({ id }: { id: number }) {
  return (
    <svg className={`firework firework-${id}`} viewBox="-100 -100 200 200">
      <path className="firework-outline" d={RAY_PATH} />
      <path className="firework-ray" d={RAY_PATH} />
      {RAYS.map(({ dot: [cx, cy], long }, i) => (
        <circle key={i} className="firework-dot" cx={cx} cy={cy} r={long ? 7 : 5} />
      ))}
    </svg>
  )
}

/** Bursts between the backdrop and the page, one after another. Held still under reduced motion. */
export function Fireworks() {
  return (
    <div className="fireworks" aria-hidden="true">
      {[1, 2, 3, 4, 5, 6].map(id => <Firework key={id} id={id} />)}
    </div>
  )
}

/** The year in tiles. The last one starts as a 6 that drops away to show the 7. */
export function YearTiles() {
  return (
    <div className="year-tiles" aria-hidden="true">
      <span>2</span>
      <span>0</span>
      <span>2</span>
      <span>7<b>6</b></span>
    </div>
  )
}

export function PartyHat() {
  return (
    <svg className="party-hat" viewBox="0 0 48 56" aria-hidden="true">
      <path className="hat-cone" d="M24 12 L42 51 Q24 57 6 51 Z" />
      <path className="hat-stripe" d="M18.5 24 L32.5 30.5 M12.5 37 L37.5 48" />
      <path className="hat-edge" d="M24 12 L42 51 Q24 57 6 51 Z" />
      <circle className="hat-pom" cx="24" cy="10" r="7" />
    </svg>
  )
}

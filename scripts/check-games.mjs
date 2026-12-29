// Checks that every external game responds and still allows the Lab to frame it.
// Needs a Node version that can import TypeScript directly (22.18 or later).
import { labProjects } from '../src/lib/lab-projects.ts'

const site = 'https://twiceover.dev'

function framingProblem(headers) {
  const csp = headers.get('content-security-policy') ?? ''
  const ancestors = csp.match(/frame-ancestors([^;,]*)/i)?.[1].trim().split(/\s+/)
  if (ancestors) {
    // frame-ancestors takes precedence over X-Frame-Options.
    return ancestors.some((source) => ['*', 'https:', site].includes(source)) ? null : `frame-ancestors ${ancestors.join(' ')}`
  }
  const frameOptions = headers.get('x-frame-options')
  return frameOptions ? `X-Frame-Options: ${frameOptions}` : null
}

async function check({ slug, gameUrl }) {
  try {
    const response = await fetch(gameUrl, { signal: AbortSignal.timeout(20_000) })
    const problem = response.ok ? framingProblem(response.headers) : `HTTP ${response.status}`
    return { slug, gameUrl, problem }
  } catch (error) {
    return { slug, gameUrl, problem: error.message }
  }
}

const results = await Promise.all(labProjects.filter((p) => !p.hidden && p.gameUrl).map(check))

for (const { slug, gameUrl, problem } of results) {
  console.log(`${problem ? 'FAIL' : 'ok  '} ${slug} ${gameUrl}${problem ? ` (${problem})` : ''}`)
}

if (results.some((result) => result.problem)) process.exitCode = 1

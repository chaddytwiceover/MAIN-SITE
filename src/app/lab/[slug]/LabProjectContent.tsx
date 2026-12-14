import Link from 'next/link'
import type { LabProject } from '@/lib/lab-projects'
import GamePlayer from '@/components/GamePlayer'

export default function LabProjectContent({ project }: { project: LabProject }) {
  const gameUrl = project.gameUrl ?? (project.demoUrl.startsWith('/demos/') ? project.demoUrl : undefined)
  const showSource = Boolean(
    project.sourceUrl && !new URL(project.sourceUrl).hostname.endsWith('.vercel.app')
  )

  return (
    <section className="game-shell">
      <Link id="back-to-lab" className="pill-back" href="/lab/">
        <span aria-hidden="true">←</span>
        <span>Lab index</span>
      </Link>
      {gameUrl && <GamePlayer key={gameUrl} title={project.title} url={gameUrl} />}
      <div className="game-meta-bar">
        <div>
          <h1>{project.title}</h1>
          <p>{project.description}</p>
        </div>
        {showSource && project.sourceUrl && (
          <a
            id="view-game-source"
            className="pill-back"
            href={project.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>View source</span>
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </section>
  )
}

import type { Metadata } from 'next'
import { labProjects } from '@/lib/lab-projects'
import ProjectFrames from '@/components/ProjectFrames'
import ProjectAction from '@/components/ProjectAction'

export const metadata: Metadata = {
  title: 'Lab',
  description: 'The complete catalog of interactive projects by chaddytwiceover.',
}

export default function LabPage() {
  return (
    <div className="spatial-page">
      <header className="spatial-header">
        <p className="spatial-kicker">01 // experiments</p>
        <h1>interactive lab</h1>
        <p>Select an experiment to launch in your browser.</p>
      </header>
      <section className="lab-deck" aria-label="Projects">
        {labProjects.filter(p => !p.hidden).map((project, i) => (
          <article key={project.slug} className="lab-plate">
            {project.stills && <ProjectFrames media={project.stills} priority={i === 0} />}
            <div className="lab-plate-body">
              <div className="lab-tags">
                <span className="lab-index-pill">{String(i + 1).padStart(2, '0')}</span>
                {project.tags.slice(0, 3).map(tag => (
                  <span key={tag} className="lab-tag-pill">{tag}</span>
                ))}
              </div>
              <h2>{project.title}</h2>
              <p>{project.description}</p>
              <ProjectAction project={project} />
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}

import { labProjects } from '@/lib/lab-projects'
import sitemap from './sitemap'

describe('sitemap', () => {
  it('lists every visible Lab project', () => {
    const urls = sitemap().map((entry) => entry.url)
    for (const project of labProjects.filter((p) => !p.hidden)) {
      expect(urls).toContain(`https://twiceover.dev/lab/${project.slug}/`)
    }
  })
})

import type { MetadataRoute } from 'next'
import { labProjects } from '@/lib/lab-projects'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://twiceover.dev'

  return [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/lab/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    ...labProjects
      .filter((project) => !project.hidden)
      .map((project) => ({
        url: `${base}/lab/${project.slug}/`,
        lastModified: new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      })),
    { url: `${base}/socials/`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
  ]
}

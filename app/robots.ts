import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/auth/'],
    },
    sitemap: 'https://ddingtown.vercel.app/sitemap.xml',
  }
}

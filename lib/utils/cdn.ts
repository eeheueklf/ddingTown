const CDN_URL = (process.env.NEXT_PUBLIC_CDN_URL ?? '').replace(/\/$/, '')

export function cdn(path: string): string {
  if (!path.startsWith('/')) return path
  if (!CDN_URL) return path
  return `${CDN_URL}${path}`
}

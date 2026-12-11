import type { LoadedFullText } from '../types'

const bookCache = new Map<string, LoadedFullText>()
const pendingRequests = new Map<string, Promise<LoadedFullText>>()

export function getCachedFullText(url: string): LoadedFullText | null {
  return bookCache.get(url) ?? null
}

export async function loadFullTextBook(url: string): Promise<LoadedFullText> {
  const cached = bookCache.get(url)
  if (cached) return cached

  const existing = pendingRequests.get(url)
  if (existing) return existing

  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load book: ${res.status}`)
      }
      return res.json() as Promise<LoadedFullText>
    })
    .then((data) => {
      bookCache.set(url, data)
      pendingRequests.delete(url)
      return data
    })
    .catch((err) => {
      pendingRequests.delete(url)
      throw err
    })

  pendingRequests.set(url, promise)
  return promise
}

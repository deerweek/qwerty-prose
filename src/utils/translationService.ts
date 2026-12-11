const PARA_CACHE_KEY = 'qwerty_prose_para_trans_v1'
const paraCache = new Map<string, string>()
const inFlightKeys = new Set<string>()
const updateListeners = new Set<() => void>()
let cacheHydrated = false

function normalizeText(text: string): string {
  return text.replace(/\r\n/g, '\n').trim()
}

/** Fast deterministic FNV-1a 64-bit-ish hash string for paragraph cache keys */
function hashText(text: string): string {
  const norm = normalizeText(text)
  let h1 = 0x811c9dc5
  let h2 = 0x9e3779b9
  for (let i = 0; i < norm.length; i++) {
    const ch = norm.charCodeAt(i)
    h1 ^= ch
    h1 = Math.imul(h1, 0x01000193)
    h2 ^= ch
    h2 = Math.imul(h2, 0x85ebca6b)
  }
  return `${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}_${norm.length}`
}

function hydrateCache() {
  if (cacheHydrated || typeof window === 'undefined') return
  cacheHydrated = true
  try {
    const raw = localStorage.getItem(PARA_CACHE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Record<string, string>
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string' && v.trim()) {
        paraCache.set(k, v)
      }
    }
  } catch {
    // ignore storage parse error
  }
}

function persistEntries(entries: Record<string, string>) {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(PARA_CACHE_KEY)
    const parsed: Record<string, string> = raw ? JSON.parse(raw) : {}
    for (const [k, v] of Object.entries(entries)) {
      parsed[k] = v
    }
    const keys = Object.keys(parsed)
    if (keys.length > 1200) {
      for (const k of keys.slice(0, keys.length - 1000)) {
        delete parsed[k]
      }
    }
    localStorage.setItem(PARA_CACHE_KEY, JSON.stringify(parsed))
  } catch {
    // ignore quota errors
  }
}

function notifyListeners() {
  updateListeners.forEach((cb) => cb())
}

export function subscribeTranslationUpdates(cb: () => void): () => void {
  updateListeners.add(cb)
  return () => {
    updateListeners.delete(cb)
  }
}

export function getCachedParagraphTranslation(text: string): string | null {
  hydrateCache()
  const norm = normalizeText(text)
  if (!norm) return null
  return paraCache.get(hashText(norm)) ?? null
}

export function isParagraphTranslating(text: string): boolean {
  const norm = normalizeText(text)
  if (!norm) return false
  return inFlightKeys.has(hashText(norm))
}

export interface TranslateProgress {
  completed: number
  total: number
  translatedCount: number
  lastPreview?: string
}

async function fetchBatchTranslations(
  texts: string[],
  signal?: AbortSignal,
): Promise<string[]> {
  const res = await fetch('/api/translate/batch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts }),
    signal,
  })
  if (!res.ok) return []
  const data = (await res.json()) as { translations?: string[] }
  return Array.isArray(data.translations) ? data.translations : []
}

/**
 * Translates an ordered array of English paragraphs to Chinese in small batches,
 * returning a Map from normalized English text -> Chinese translation.
 * Already-cached paragraphs are returned immediately without network calls.
 */
export async function translateParagraphsBatch(
  rawTexts: string[],
  onProgress?: (progress: TranslateProgress) => void,
  signal?: AbortSignal,
): Promise<{ results: Map<string, string>; newlyTranslated: number }> {
  hydrateCache()
  const results = new Map<string, string>()
  const pending: Array<{ norm: string; key: string }> = []
  const seenPending = new Set<string>()

  for (const raw of rawTexts) {
    const norm = normalizeText(raw)
    if (!norm) continue
    const key = hashText(norm)
    const cached = paraCache.get(key)
    if (cached) {
      results.set(norm, cached)
      continue
    }
    if (!seenPending.has(key) && !inFlightKeys.has(key)) {
      seenPending.add(key)
      pending.push({ norm, key })
    }
  }

  if (pending.length === 0) {
    onProgress?.({ completed: 0, total: 0, translatedCount: 0 })
    return { results, newlyTranslated: 0 }
  }

  pending.forEach((p) => inFlightKeys.add(p.key))
  notifyListeners()

  let completed = 0
  let newlyTranslated = 0
  const CHUNK_SIZE = 6

  try {
    for (let i = 0; i < pending.length; i += CHUNK_SIZE) {
      if (signal?.aborted) break
      const chunk = pending.slice(i, i + CHUNK_SIZE)
      let translations: string[] = []
      try {
        translations = await fetchBatchTranslations(
          chunk.map((c) => c.norm),
          signal,
        )
      } catch {
        break
      }

      const toPersist: Record<string, string> = {}
      let lastPreview: string | undefined

      for (let j = 0; j < chunk.length; j++) {
        const item = chunk[j]
        const zh = (translations[j] ?? '').trim()
        if (zh) {
          paraCache.set(item.key, zh)
          toPersist[item.key] = zh
          results.set(item.norm, zh)
          newlyTranslated++
          lastPreview = zh.slice(0, 26)
        }
      }

      if (Object.keys(toPersist).length > 0) {
        persistEntries(toPersist)
      }

      completed += chunk.length
      notifyListeners()
      onProgress?.({
        completed,
        total: pending.length,
        translatedCount: newlyTranslated,
        lastPreview,
      })
    }
  } finally {
    pending.forEach((p) => inFlightKeys.delete(p.key))
    notifyListeners()
  }

  return { results, newlyTranslated }
}

/**
 * Quietly prefetches Chinese translations for a handful of paragraphs (e.g. current + next 2).
 */
export async function prefetchParagraphTranslations(
  texts: Array<string | undefined>,
): Promise<Map<string, string>> {
  const valid = texts.filter((t): t is string => Boolean(t && t.trim()))
  if (valid.length === 0) return new Map()
  const { results } = await translateParagraphsBatch(valid)
  return results
}

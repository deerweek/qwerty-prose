import { useEffect, useState } from 'react'
import { lookupWordDefinition, type WordDefinition } from '../data/dictionary'

interface EcdictBundle {
  /** word -> [ipa, chineseMeaning] */
  w: Record<string, [string, string]>
  /** irregular inflected form -> base lemma in w */
  x: Record<string, string>
}

let ecdictData: EcdictBundle | null = null
let ecdictPromise: Promise<EcdictBundle | null> | null = null
const dictReadyListeners = new Set<() => void>()
const onlineUpdateListeners = new Set<() => void>()

const ONLINE_CACHE_KEY = 'qwerty_prose_zh_dict_cache_v3'
const onlineCache = new Map<string, WordDefinition | null>()
const inFlightWords = new Set<string>()
let onlineHydrated = false

function hydrateOnlineCache() {
  if (onlineHydrated || typeof window === 'undefined') return
  onlineHydrated = true
  try {
    const raw = localStorage.getItem(ONLINE_CACHE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Record<string, WordDefinition>
    for (const [k, v] of Object.entries(parsed)) {
      if (v && v.meaning) {
        onlineCache.set(k.toLowerCase(), v)
      }
    }
  } catch {
    // ignore storage parse error
  }
}

function persistOnlineEntries(entries: Record<string, WordDefinition>) {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(ONLINE_CACHE_KEY)
    const parsed: Record<string, WordDefinition> = raw ? JSON.parse(raw) : {}
    for (const [k, v] of Object.entries(entries)) {
      parsed[k.toLowerCase()] = v
    }
    // Keep up to 3,000 online-fetched words persisted locally
    const keys = Object.keys(parsed)
    if (keys.length > 3000) {
      for (const k of keys.slice(0, keys.length - 2800)) {
        delete parsed[k]
      }
    }
    localStorage.setItem(ONLINE_CACHE_KEY, JSON.stringify(parsed))
  } catch {
    // ignore quota errors
  }
}

function notifyOnlineListeners() {
  onlineUpdateListeners.forEach((cb) => cb())
}

export function getOnlineCachedCount(): number {
  hydrateOnlineCache()
  let count = 0
  onlineCache.forEach((v) => {
    if (v) count++
  })
  return count
}

export function isFullDictionaryLoaded(): boolean {
  return ecdictData !== null
}

export function preloadFullDictionary(): Promise<EcdictBundle | null> {
  hydrateOnlineCache()
  if (ecdictData) return Promise.resolve(ecdictData)
  if (ecdictPromise) return ecdictPromise

  ecdictPromise = fetch('/dict/ecdict-zh.json')
    .then((res) => {
      if (!res.ok) throw new Error(`dict ${res.status}`)
      return res.json() as Promise<EcdictBundle>
    })
    .then((data) => {
      ecdictData = data
      dictReadyListeners.forEach((cb) => cb())
      dictReadyListeners.clear()
      return data
    })
    .catch(() => null)

  return ecdictPromise
}

function normalizeToken(rawToken: string): string {
  return rawToken
    .replace(/[’‘]/g, "'")
    .replace(/^[^A-Za-z]+|[^A-Za-z']+$/g, '')
    .trim()
}

function parseRomanNumeral(word: string): number | null {
  const upper = word.toUpperCase()
  if (!/^[IVXLCDM]+$/.test(upper) || upper.length < 2) return null
  const vals: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }
  let total = 0
  for (let i = 0; i < upper.length; i++) {
    const cur = vals[upper[i]]
    const next = vals[upper[i + 1]] ?? 0
    total += cur < next ? -cur : cur
  }
  return total > 0 && total <= 500 ? total : null
}

function resolveInEcdict(dict: EcdictBundle, wordLower: string): [string, string] | null {
  const direct = dict.w[wordLower]
  if (direct) return direct

  const exch = dict.x[wordLower]
  if (exch && dict.w[exch]) return dict.w[exch]

  return null
}

function lookupInEcdict(rawClean: string): WordDefinition | null {
  if (!ecdictData) return null
  const dict = ecdictData
  const w = rawClean.toLowerCase()

  const hit = resolveInEcdict(dict, w)
  if (hit) return { word: rawClean, ipa: hit[0], meaning: hit[1] }

  if (w.endsWith("'s") && w.length > 3) {
    const base = lookupInEcdict(rawClean.slice(0, -2))
    if (base) return { ...base, word: rawClean }
  }
  if (w.endsWith("'") && w.length > 2) {
    const base = lookupInEcdict(rawClean.slice(0, -1))
    if (base) return { ...base, word: rawClean }
  }

  // Poetic elisions: turn'd -> turned / turn, wond'ring -> wondering, giv'n -> given
  if (w.endsWith("'d") && w.length > 3) {
    const stem = w.slice(0, -2)
    for (const cand of [`${stem}ed`, `${stem}d`, stem, `${stem}e`]) {
      const m = resolveInEcdict(dict, cand)
      if (m) return { word: rawClean, ipa: m[0], meaning: m[1] }
    }
  }
  if (w.endsWith("'st") && w.length > 4) {
    const stem = w.slice(0, -3)
    for (const cand of [stem, `${stem}e`, `${stem}est`]) {
      const m = resolveInEcdict(dict, cand)
      if (m) return { word: rawClean, ipa: m[0], meaning: m[1] }
    }
  }
  if (w.includes("'")) {
    const expandedE = w.replace(/'/g, 'e')
    const m = resolveInEcdict(dict, expandedE)
    if (m) return { word: rawClean, ipa: m[0], meaning: m[1] }
  }

  const rules: Array<[string, string[]]> = [
    ['ies', ['y']],
    ['es', ['', 'e']],
    ['s', ['']],
    ['ied', ['y']],
    ['ed', ['', 'e']],
    ['ing', ['', 'e']],
    ['eth', ['', 'e']],
    ['est', ['', 'e']],
    ['er', ['', 'e']],
    ['ly', ['', 'e']],
    ['ness', ['', 'y']],
    ['ment', ['', 'e']],
  ]

  for (const [suf, reps] of rules) {
    if (w.endsWith(suf) && w.length > suf.length + 2) {
      const stem = w.slice(0, -suf.length)
      for (const rep of reps) {
        const m = resolveInEcdict(dict, `${stem}${rep}`)
        if (m) return { word: rawClean, ipa: m[0], meaning: m[1] }
      }
      if (stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
        const m = resolveInEcdict(dict, stem.slice(0, -1))
        if (m) return { word: rawClean, ipa: m[0], meaning: m[1] }
      }
    }
  }

  const parts = w.split(/[-—–]+/).filter(Boolean)
  if (parts.length > 1) {
    const first = lookupInEcdict(parts[0])
    const last = lookupInEcdict(parts[parts.length - 1])
    if (first && last && parts[0] !== parts[parts.length - 1]) {
      return {
        word: rawClean,
        ipa: first.ipa,
        meaning: `${first.meaning.split(/[；  ]/)[0]} · ${last.meaning.split(/[；  ]/)[0]}`,
      }
    }
    if (first) return { word: rawClean, ipa: first.ipa, meaning: first.meaning }
    if (last) return { word: rawClean, ipa: last.ipa, meaning: last.meaning }
  }

  const romanVal = parseRomanNumeral(rawClean)
  if (romanVal !== null) {
    return { word: rawClean, ipa: '', meaning: `num. 罗马数字 ${romanVal}` }
  }

  return null
}

/**
 * Synchronous lookup across all local layers (Core + 33k ECDICT + Cached Online Chinese words).
 */
export function lookupLocalDefinition(rawToken: string): WordDefinition | null {
  hydrateOnlineCache()
  const clean = normalizeToken(rawToken)
  if (!clean) return null

  const core = lookupWordDefinition(clean)
  if (core) return core

  const ecdict = lookupInEcdict(clean)
  if (ecdict) return ecdict

  const key = clean.toLowerCase().replace(/'s$/, '')
  const cached = onlineCache.get(key)
  if (cached) return { ...cached, word: clean }

  return null
}

/**
 * Extracts all unique English words from one or more texts and reports which ones
 * are NOT yet covered by offline + cached online Chinese dictionaries.
 */
export function scanMissingWords(texts: string[]): {
  totalUnique: number
  missingWords: string[]
} {
  hydrateOnlineCache()
  const uniqueMap = new Map<string, string>()

  for (const text of texts) {
    if (!text) continue
    const matches = text.matchAll(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)
    for (const m of matches) {
      const clean = normalizeToken(m[0])
      if (!clean || clean.length < 2) continue
      const key = clean.toLowerCase().replace(/'s$/, '')
      if (!/^[a-z][a-z'\-]{1,36}$/.test(key)) continue
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, clean)
      }
    }
  }

  const missingWords: string[] = []
  for (const [key, display] of uniqueMap.entries()) {
    if (!lookupLocalDefinition(display) && !onlineCache.has(key)) {
      missingWords.push(key)
    }
  }

  return {
    totalUnique: uniqueMap.size,
    missingWords,
  }
}

export interface PrefetchProgress {
  completed: number
  total: number
  foundCount: number
  lastWord?: string
  lastMeaning?: string
}

async function fetchBatchFromServer(
  batch: string[],
  signal?: AbortSignal,
): Promise<Record<string, WordDefinition>> {
  const res = await fetch('/api/dict/batch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ words: batch }),
    signal,
  })
  if (!res.ok) return {}
  const data = (await res.json()) as { results?: Record<string, WordDefinition> }
  return data.results ?? {}
}

/**
 * Batch-fetches missing English words online via our Youdao EN->ZH API middleware,
 * immediately caches every result into memory + localStorage, and reports live progress.
 */
export async function prefetchWordsBatch(
  words: string[],
  onProgress?: (progress: PrefetchProgress) => void,
  signal?: AbortSignal,
): Promise<{ fetchedCount: number }> {
  hydrateOnlineCache()
  await preloadFullDictionary()

  const targets = Array.from(
    new Set(
      words
        .map((w) => w.trim().toLowerCase().replace(/'s$/, ''))
        .filter(
          (w) =>
            w.length >= 2 &&
            /^[a-z][a-z'\-]{1,36}$/.test(w) &&
            !lookupLocalDefinition(w) &&
            !onlineCache.has(w) &&
            !inFlightWords.has(w),
        ),
    ),
  )

  if (targets.length === 0) {
    onProgress?.({ completed: 0, total: 0, foundCount: 0 })
    return { fetchedCount: 0 }
  }

  targets.forEach((w) => inFlightWords.add(w))
  let completed = 0
  let foundCount = 0
  const CHUNK_SIZE = 16

  try {
    for (let i = 0; i < targets.length; i += CHUNK_SIZE) {
      if (signal?.aborted) break
      const chunk = targets.slice(i, i + CHUNK_SIZE)
      let results: Record<string, WordDefinition> = {}
      try {
        results = await fetchBatchFromServer(chunk, signal)
      } catch {
        // Network error / abort — stop gracefully without marking failed words permanently null
        break
      }

      const toPersist: Record<string, WordDefinition> = {}
      let lastWord: string | undefined
      let lastMeaning: string | undefined

      for (const w of chunk) {
        const hit = results[w]
        if (hit && hit.meaning) {
          onlineCache.set(w, hit)
          toPersist[w] = hit
          foundCount++
          lastWord = w
          lastMeaning = hit.meaning
        } else {
          onlineCache.set(w, null)
        }
      }

      if (Object.keys(toPersist).length > 0) {
        persistOnlineEntries(toPersist)
        notifyOnlineListeners()
      }

      completed += chunk.length
      onProgress?.({
        completed,
        total: targets.length,
        foundCount,
        lastWord,
        lastMeaning,
      })
    }
  } finally {
    targets.forEach((w) => inFlightWords.delete(w))
  }

  return { fetchedCount: foundCount }
}

/**
 * Automatically prefetches any missing words in the active + upcoming paragraphs
 * in the background so definitions are already warm in RAM before the cursor arrives!
 */
export async function prefetchParagraphsLookahead(texts: Array<string | undefined>): Promise<void> {
  await preloadFullDictionary()
  const validTexts = texts.filter((t): t is string => Boolean(t && t.trim()))
  if (validTexts.length === 0) return
  const { missingWords } = scanMissingWords(validTexts)
  if (missingWords.length === 0) return
  await prefetchWordsBatch(missingWords.slice(0, 48))
}

/**
 * 3-Tier Bilingual English-Chinese Dictionary Hook:
 * 1) Handcrafted core lexicon (~1,100 high-frequency words, 0ms instant)
 * 2) 33,467-word + 11,082-inflection offline MIT ECDICT Chinese dictionary (0ms once loaded)
 * 3) Real-time & pre-fetched Youdao EN->ZH online cache (persisted in localStorage)
 */
export function useWordDefinition(rawToken: string, enabled: boolean): WordDefinition | null {
  const cleanWord = normalizeToken(rawToken)
  const [, bump] = useState(0)

  useEffect(() => {
    if (!enabled) return
    const onReady = () => bump((n) => n + 1)
    if (!ecdictData) {
      dictReadyListeners.add(onReady)
      void preloadFullDictionary()
    }
    onlineUpdateListeners.add(onReady)
    return () => {
      dictReadyListeners.delete(onReady)
      onlineUpdateListeners.delete(onReady)
    }
  }, [enabled])

  const localHit = enabled && cleanWord ? lookupLocalDefinition(cleanWord) : null

  // Single-word live fallback if a word wasn't prefetched yet
  useEffect(() => {
    if (!enabled || !cleanWord || localHit || !ecdictData) return
    hydrateOnlineCache()
    const key = cleanWord.toLowerCase().replace(/'s$/, '')
    if (
      key.length < 2 ||
      !/^[a-z][a-z'\-]{1,36}$/.test(key) ||
      onlineCache.has(key) ||
      inFlightWords.has(key)
    ) {
      return
    }

    const controller = new AbortController()
    inFlightWords.add(key)
    fetch(`/api/dict?q=${encodeURIComponent(key)}`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<{ result?: WordDefinition | null }>) : null))
      .then((data) => {
        const hit = data?.result ?? null
        onlineCache.set(key, hit)
        if (hit && hit.meaning) {
          persistOnlineEntries({ [key]: hit })
          notifyOnlineListeners()
        }
      })
      .catch(() => {
        // ignore abort/offline
      })
      .finally(() => {
        inFlightWords.delete(key)
      })

    return () => {
      controller.abort()
    }
  }, [cleanWord, enabled, localHit])

  return localHit
}

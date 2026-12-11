/**
 * Shared EN->ZH online dictionary & paragraph translation API middleware.
 * Used identically by both Vite dev/preview (`vite.config.ts`) and the
 * standalone packaged production server (`server/standalone.mjs`).
 */

const serverDictCache = new Map()
const serverTranslateCache = new Map()

function cleanExplain(raw) {
  const normalized = String(raw || '')
    .replace(/\r?\n/g, '；')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!normalized) return ''
  const parts = normalized
    .split(/[;；]/)
    .map((p) => p.trim())
    .filter(Boolean)
  let out = ''
  for (const part of parts) {
    if (out && out.length + part.length + 1 > 52) break
    out = out ? `${out}；${part}` : part
  }
  const finalStr = out || normalized
  return finalStr.length > 60 ? `${finalStr.slice(0, 58).replace(/[，、；：]+$/, '')}…` : finalStr
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
}

export async function fetchYoudaoWord(rawWord) {
  const key = String(rawWord || '').trim().toLowerCase()
  if (!key || !/^[a-z][a-z'\-]{0,40}$/.test(key)) return null
  if (serverDictCache.has(key)) return serverDictCache.get(key) ?? null

  let ipa = ''
  let ukIpa = ''
  let meaning = ''

  // 1) Youdao jsonapi (US/UK IPA + EC Chinese senses + web_trans fallback)
  try {
    const res = await fetch(
      `https://dict.youdao.com/jsonapi?q=${encodeURIComponent(key)}`,
      { signal: AbortSignal.timeout(4500) },
    )
    if (res.ok) {
      const data = await res.json()
      const simpleEntry = data?.simple?.word?.[0]
      const entry = data?.ec?.word?.[0]
      const rawUs = entry?.usphone || simpleEntry?.usphone || entry?.phone || simpleEntry?.phone
      const rawUk = entry?.ukphone || simpleEntry?.ukphone
      if (rawUs) ipa = `/${String(rawUs).trim()}/`
      if (rawUk) ukIpa = `/${String(rawUk).trim()}/`
      if (entry) {
        const senses = []
        for (const item of entry.trs ?? []) {
          const line = item?.tr?.[0]?.l?.i?.[0]
          if (line && /[\u4e00-\u9fff]/.test(line)) {
            senses.push(line)
          }
          if (senses.length >= 2) break
        }
        if (senses.length > 0) {
          meaning = cleanExplain(senses.join('；'))
        }
      }
      if (!meaning) {
        const webVals = (data?.web_trans?.['web-translation']?.[0]?.trans ?? [])
          .map((t) => String(t?.value || '').trim())
          .filter((v) => v && /[\u4e00-\u9fff]/.test(v))
          .slice(0, 3)
        if (webVals.length > 0) {
          meaning = cleanExplain(webVals.join('；'))
        }
      }
    }
  } catch {
    // Fall through to suggest endpoint
  }

  // 2) Youdao suggest fallback
  if (!meaning) {
    try {
      const res = await fetch(
        `https://dict.youdao.com/suggest?num=1&ver=3.0&doctype=json&cache=false&le=en&q=${encodeURIComponent(key)}`,
        { signal: AbortSignal.timeout(4000) },
      )
      if (res.ok) {
        const data = await res.json()
        const first = data?.data?.entries?.[0]
        if (
          first?.explain &&
          String(first.entry || '').toLowerCase() === key &&
          /[\u4e00-\u9fff]/.test(first.explain)
        ) {
          meaning = cleanExplain(first.explain)
        }
      }
    } catch {
      // ignore
    }
  }

  if (!meaning) {
    serverDictCache.set(key, null)
    return null
  }

  const result = {
    word: rawWord,
    ipa,
    ...(ukIpa ? { ukIpa } : {}),
    meaning,
  }
  if (serverDictCache.size > 6000) {
    const firstKey = serverDictCache.keys().next().value
    if (firstKey) serverDictCache.delete(firstKey)
  }
  serverDictCache.set(key, result)
  return result
}

export async function translateParagraphEnToZh(rawText) {
  const text = String(rawText || '').trim()
  if (!text) return ''
  if (serverTranslateCache.has(text)) return serverTranslateCache.get(text) ?? ''

  let translated = ''

  // 1) Primary: Youdao Mobile Translate (~100-200ms in China, literary Chinese, preserves line breaks)
  try {
    const res = await fetch('https://m.youdao.com/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      },
      body: new URLSearchParams({ inputtext: text, type: 'EN2ZH_CN' }),
      signal: AbortSignal.timeout(5500),
    })
    if (res.ok) {
      const html = await res.text()
      const ulMatch = html.match(/<ul id="translateResult">([\s\S]*?)<\/ul>/)
      if (ulMatch) {
        const lines = [...ulMatch[1].matchAll(/<li>([\s\S]*?)<\/li>/g)]
          .map((m) => decodeHtmlEntities(m[1].replace(/<[^>]+>/g, '')).trim())
          .filter(Boolean)
        const candidate = lines.join('\n').trim()
        if (candidate && /[\u4e00-\u9fff]/.test(candidate)) {
          translated = candidate
        }
      }
    }
  } catch {
    // Fall through to Google fallback
  }

  // 2) Fallback: Google Translate gtx endpoint
  if (!translated) {
    try {
      const res = await fetch(
        'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
          body: new URLSearchParams({ q: text }),
          signal: AbortSignal.timeout(6500),
        },
      )
      if (res.ok) {
        const data = await res.json()
        const candidate = (data?.[0] ?? [])
          .map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : ''))
          .join('')
          .trim()
        if (candidate && /[\u4e00-\u9fff]/.test(candidate)) {
          translated = candidate
        }
      }
    } catch {
      // ignore
    }
  }

  if (translated) {
    if (serverTranslateCache.size > 4000) {
      const firstKey = serverTranslateCache.keys().next().value
      if (firstKey) serverTranslateCache.delete(firstKey)
    }
    serverTranslateCache.set(text, translated)
  }

  return translated
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > 2 * 1024 * 1024) {
        reject(new Error('Body too large'))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(payload))
}

/**
 * Handles `/api/health`, `/api/dict`, `/api/dict/batch`, `/api/translate`, `/api/translate/batch`.
 * Returns true if the request was handled, false otherwise.
 */
export function handleApiRequest(req, res, meta = {}) {
  const reqUrl = new URL(req.url || '/', 'http://localhost')
  const pathname = reqUrl.pathname

  if (req.method === 'GET' && pathname === '/api/health') {
    sendJson(res, 200, {
      ok: true,
      app: 'qwerty-prose',
      mode: meta.mode || 'dev',
      port: meta.port ?? null,
      pid: process.pid,
    })
    return true
  }

  if (req.method === 'GET' && (pathname === '/api/dict' || pathname === '/api/dict/')) {
    const q = reqUrl.searchParams.get('q') || ''
    void fetchYoudaoWord(q)
      .then((result) => sendJson(res, 200, { result }))
      .catch(() => sendJson(res, 200, { result: null }))
    return true
  }

  if (req.method === 'POST' && pathname === '/api/dict/batch') {
    void (async () => {
      try {
        const body = await readJsonBody(req)
        const unique = Array.from(
          new Set(
            (body?.words ?? [])
              .map((w) => String(w).trim().toLowerCase())
              .filter((w) => w.length >= 2 && /^[a-z][a-z'\-]{0,40}$/.test(w)),
          ),
        ).slice(0, 40)

        const results = {}
        const concurrency = 6
        let idx = 0

        await Promise.all(
          Array.from({ length: Math.min(concurrency, unique.length) }, async () => {
            while (idx < unique.length) {
              const cur = unique[idx++]
              const found = await fetchYoudaoWord(cur)
              if (found) results[cur] = found
            }
          }),
        )

        sendJson(res, 200, { results })
      } catch {
        sendJson(res, 400, { results: {} })
      }
    })()
    return true
  }

  if (req.method === 'GET' && (pathname === '/api/translate' || pathname === '/api/translate/')) {
    const q = reqUrl.searchParams.get('q') || ''
    void translateParagraphEnToZh(q)
      .then((translation) => sendJson(res, 200, { translation }))
      .catch(() => sendJson(res, 200, { translation: '' }))
    return true
  }

  if (req.method === 'POST' && pathname === '/api/translate/batch') {
    void (async () => {
      try {
        const body = await readJsonBody(req)
        const rawList = Array.isArray(body?.texts) ? body.texts : []
        const list = rawList.slice(0, 12).map((t) => String(t ?? '').slice(0, 2400))
        const translations = new Array(list.length).fill('')

        const concurrency = 4
        let idx = 0

        await Promise.all(
          Array.from({ length: Math.min(concurrency, list.length) }, async () => {
            while (idx < list.length) {
              const cur = idx++
              translations[cur] = await translateParagraphEnToZh(list[cur])
            }
          }),
        )

        sendJson(res, 200, { translations })
      } catch {
        sendJson(res, 400, { translations: [] })
      }
    })()
    return true
  }

  return false
}

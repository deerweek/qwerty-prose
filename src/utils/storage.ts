import {
  DEFAULT_SETTINGS,
  type Article,
  type ArticleProgressMap,
  type ErrorRecord,
  type PracticeSession,
  type Settings,
  type TextScope,
} from '../types'

const KEYS = {
  settings: 'qwerty_prose_en_settings_v2',
  customArticles: 'qwerty_prose_en_custom_articles_v2',
  sessions: 'qwerty_prose_en_sessions_v2',
  errors: 'qwerty_prose_en_errors_v2',
  progress: 'qwerty_prose_en_progress_v2',
  activeArticle: 'qwerty_prose_en_active_article_v2',
} as const

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore
  }
}

export function loadSettings(): Settings {
  const stored = safeRead<Partial<Settings>>(KEYS.settings, {})
  return { ...DEFAULT_SETTINGS, ...stored }
}

export function saveSettings(settings: Settings): void {
  safeWrite(KEYS.settings, settings)
}

export function loadCustomArticles(): Article[] {
  return safeRead<Article[]>(KEYS.customArticles, [])
}

export function saveCustomArticles(articles: Article[]): void {
  safeWrite(KEYS.customArticles, articles)
}

export function loadSessions(): PracticeSession[] {
  return safeRead<PracticeSession[]>(KEYS.sessions, [])
}

export function saveSessions(sessions: PracticeSession[]): void {
  safeWrite(KEYS.sessions, sessions.slice(0, 300))
}

export function loadErrorBook(): ErrorRecord[] {
  return safeRead<ErrorRecord[]>(KEYS.errors, [])
}

export function saveErrorBook(records: ErrorRecord[]): void {
  safeWrite(KEYS.errors, records.slice(0, 500))
}

export function loadProgress(): ArticleProgressMap {
  return safeRead<ArticleProgressMap>(KEYS.progress, {})
}

export function saveProgress(progress: ArticleProgressMap): void {
  safeWrite(KEYS.progress, progress)
}

export function loadActiveArticleState(): {
  articleId: string
  scope: TextScope
  paragraphIndex: number
} {
  const saved = safeRead<{ articleId?: string; scope?: TextScope; paragraphIndex?: number }>(
    KEYS.activeArticle,
    {},
  )
  return {
    articleId: saved.articleId || 'lit-gatsby',
    scope: saved.scope === 'full' ? 'full' : 'highlights',
    paragraphIndex: typeof saved.paragraphIndex === 'number' ? saved.paragraphIndex : 0,
  }
}

export function saveActiveArticleState(
  articleId: string,
  scope: TextScope,
  paragraphIndex: number,
): void {
  safeWrite(KEYS.activeArticle, { articleId, scope, paragraphIndex })
}

export function getProgressKey(articleId: string, scope: TextScope): string {
  return `${articleId}::${scope}`
}

export interface ExportPayload {
  version: number
  exportedAt: string
  settings: Settings
  customArticles: Article[]
  sessions: PracticeSession[]
  errors: ErrorRecord[]
  progress: ArticleProgressMap
}

export function exportAllData(): ExportPayload {
  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    settings: loadSettings(),
    customArticles: loadCustomArticles(),
    sessions: loadSessions(),
    errors: loadErrorBook(),
    progress: loadProgress(),
  }
}

export function importAllData(payload: Partial<ExportPayload>): boolean {
  if (!payload || typeof payload !== 'object') return false
  if (payload.settings) saveSettings({ ...DEFAULT_SETTINGS, ...payload.settings })
  if (Array.isArray(payload.customArticles)) saveCustomArticles(payload.customArticles)
  if (Array.isArray(payload.sessions)) saveSessions(payload.sessions)
  if (Array.isArray(payload.errors)) saveErrorBook(payload.errors)
  if (payload.progress && typeof payload.progress === 'object') saveProgress(payload.progress)
  return true
}

export function clearPracticeData(): void {
  localStorage.removeItem(KEYS.sessions)
  localStorage.removeItem(KEYS.errors)
  localStorage.removeItem(KEYS.progress)
}

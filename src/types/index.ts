export type ArticleLanguage = 'en' | 'code'
export type TextScope = 'highlights' | 'full'

export type ArticleCategory =
  | 'literature'
  | 'speech'
  | 'magazine'
  | 'exam'
  | 'daily'
  | 'tech'
  | 'custom'

export interface BookChapter {
  index: number
  title: string
  startParagraph: number
  paragraphCount: number
}

export interface ArticleParagraph {
  id: string
  text: string
  translation?: string
  chapterIndex?: number
  chapterTitle?: string
}

export interface FullTextSource {
  url: string
  totalWords: number
  totalParagraphs: number
  chapterCount: number
  editionNote?: string
}

export interface LoadedFullText {
  id: string
  totalWords: number
  totalParagraphs: number
  chapters: BookChapter[]
  paragraphs: ArticleParagraph[]
}

export interface Article {
  id: string
  title: string
  subtitle?: string
  author: string
  category: ArticleCategory
  language: ArticleLanguage
  description: string
  difficulty: '初级' | '中级' | '高级'
  /** Curated iconic highlights (always loaded instantly, usually with Chinese translations) */
  paragraphs: ArticleParagraph[]
  /** Optional chapter structure for imported multi-chapter novels */
  chapters?: BookChapter[]
  /** Optional lazy-loaded unabridged full text */
  fullTextSource?: FullTextSource
  isCustom?: boolean
  createdAt?: number
}

export type AccentType = 'en-US' | 'en-GB'
export type KeySoundProfile = 'thock' | 'clicky' | 'typewriter' | 'topre'
export type TypingMode = 'strict' | 'flow'
export type StrictErrorStrategy = 'retry-char' | 'reset-word'
export type DisplayEffect = 'typewriter' | 'classic'
export type SpotlightColor = 'indigo' | 'amber' | 'emerald' | 'rose'
export type CaretStyle = 'underline' | 'bar' | 'block'
export type FontFamilyChoice = 'mono' | 'sans' | 'serif'
export type StageWidth = 'narrow' | 'medium' | 'wide'
export type AppView = 'typing' | 'gallery' | 'analytics' | 'error-book'

export interface Settings {
  darkMode: boolean
  accent: AccentType
  keySoundEnabled: boolean
  keySoundProfile: KeySoundProfile
  keySoundVolume: number
  effectSoundEnabled: boolean
  effectSoundVolume: number
  wordPronounceOnFinish: boolean
  ttsAutoRead: boolean
  ttsRate: number
  ttsVolume: number
  typingMode: TypingMode
  strictErrorStrategy: StrictErrorStrategy
  displayEffect: DisplayEffect
  spotlightColor: SpotlightColor
  dictationMode: boolean
  showWordGloss: boolean
  showTranslationPanel: boolean
  showNextPreview: boolean
  includePunctuation: boolean
  smartPunctuation: boolean
  autoCase: boolean
  autoAdvanceParagraph: boolean
  fontSize: number
  translationFontSize: number
  lineHeight: number
  fontFamily: FontFamilyChoice
  caretStyle: CaretStyle
  stageWidth: StageWidth
}

export interface ErrorRecord {
  id: string
  /** Full English word where the mistake happened */
  word: string
  expectedChar: string
  typedChar: string
  context: string
  articleId: string
  articleTitle: string
  count: number
  lastSeen: number
}

export interface PracticeSession {
  id: string
  articleId: string
  articleTitle: string
  language: ArticleLanguage
  paragraphIndex: number
  paragraphCount: number
  isFullArticle: boolean
  durationSec: number
  totalInputs: number
  correctChars: number
  wordCount: number
  errorCount: number
  wpm: number
  accuracy: number
  timestamp: number
  wpmHistory: number[]
}

export interface ArticleProgressEntry {
  completedParagraphs: number[]
  lastParagraphIndex: number
  bestWpm: number
  bestAccuracy: number
  updatedAt: number
}

export type ArticleProgressMap = Record<string, ArticleProgressEntry>

export interface SummaryReport {
  article: Article
  scope: TextScope
  paragraphIndex: number
  totalParagraphs: number
  isFullArticle: boolean
  durationSec: number
  totalInputs: number
  correctChars: number
  wordCount: number
  errorCount: number
  wpm: number
  accuracy: number
  wpmHistory: number[]
  mistakeWords: Array<{ word: string; count: number }>
}

export const CATEGORY_LABELS: Record<ArticleCategory | 'all', string> = {
  all: '全部素材',
  literature: '经典名著',
  speech: '名家演讲',
  magazine: '外刊精读',
  exam: '考试阅读',
  daily: '日常精选',
  tech: '科技代码',
  custom: '我的导入',
}

export const DEFAULT_SETTINGS: Settings = {
  darkMode: false,
  accent: 'en-US',
  keySoundEnabled: true,
  keySoundProfile: 'thock',
  keySoundVolume: 0.7,
  effectSoundEnabled: true,
  effectSoundVolume: 0.65,
  wordPronounceOnFinish: false,
  ttsAutoRead: false,
  ttsRate: 0.95,
  ttsVolume: 0.85,
  typingMode: 'strict',
  strictErrorStrategy: 'retry-char',
  displayEffect: 'typewriter',
  spotlightColor: 'indigo',
  dictationMode: false,
  showWordGloss: true,
  showTranslationPanel: false,
  showNextPreview: true,
  includePunctuation: true,
  smartPunctuation: true,
  autoCase: true,
  autoAdvanceParagraph: false,
  fontSize: 28,
  translationFontSize: 16,
  lineHeight: 1.95,
  fontFamily: 'mono',
  caretStyle: 'underline',
  stageWidth: 'wide',
}

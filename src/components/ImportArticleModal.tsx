import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  CheckCircle2,
  CloudDownload,
  Languages,
  Loader2,
  Sparkles,
  Upload,
  X,
} from 'lucide-react'
import type { Article, ArticleLanguage, ArticleParagraph, BookChapter } from '../types'
import { countEnglishWords, detectEnglishType, splitEnglishIntoParagraphs } from '../utils/typing'
import {
  isFullDictionaryLoaded,
  preloadFullDictionary,
  prefetchWordsBatch,
  scanMissingWords,
} from '../utils/dictionaryService'
import {
  getCachedParagraphTranslation,
  translateParagraphsBatch,
} from '../utils/translationService'

export interface ImportEnrichmentStats {
  fetchedWordCount: number
  translatedParagraphCount: number
}

interface ImportArticleModalProps {
  isOpen: boolean
  onClose: () => void
  onImport: (article: Article, stats?: ImportEnrichmentStats) => void
}

function parseImportedNovel(
  rawText: string,
  maxChars: number,
  rawTranslation: string,
): { paragraphs: ArticleParagraph[]; chapters: BookChapter[] } {
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim()
  if (!normalized) return { paragraphs: [], chapters: [] }

  const chapterRegex =
    /(?:^|\n)[ \t]*((?:CHAPTER|PART|BOOK|ACT|CANTO|SECTION)\s+(?:[IVXLCDM]+|\d+|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN)[^\n]{0,60})[ \t]*(?:\n|$)/gi

  const matches = [...normalized.matchAll(chapterRegex)]
  if (matches.length >= 2 && normalized.length > 1500) {
    const paragraphs: ArticleParagraph[] = []
    const chapters: BookChapter[] = []
    let pCounter = 0

    for (let i = 0; i < matches.length; i++) {
      const m = matches[i]
      const chTitle = m[1].trim()
      const start = (m.index ?? 0) + m[0].length
      const end =
        i + 1 < matches.length ? (matches[i + 1].index ?? normalized.length) : normalized.length
      const chunk = normalized.slice(start, end).trim()
      if (chunk.length < 20) continue
      const segs = splitEnglishIntoParagraphs(chunk, maxChars)
      if (segs.length === 0) continue

      const startParagraph = pCounter
      const chapterIndex = chapters.length
      for (const seg of segs) {
        paragraphs.push({
          id: `imp-p-${pCounter + 1}`,
          text: seg.text,
          chapterIndex,
          chapterTitle: chTitle,
        })
        pCounter++
      }
      chapters.push({
        index: chapterIndex,
        title: chTitle,
        startParagraph,
        paragraphCount: segs.length,
      })
    }

    if (paragraphs.length > 0) {
      return { paragraphs, chapters }
    }
  }

  const flat = splitEnglishIntoParagraphs(normalized, maxChars, rawTranslation)
  return { paragraphs: flat, chapters: [] }
}

const SYNC_WORD_CAP = 60
const SYNC_TRANS_FULL_THRESHOLD = 16
const SYNC_TRANS_NOVEL_CAP = 12

interface StageProgress {
  stage: 'dict' | 'translate'
  completed: number
  total: number
  detail?: string
}

export const ImportArticleModal: React.FC<ImportArticleModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [rawText, setRawText] = useState('')
  const [rawTranslation, setRawTranslation] = useState('')
  const [maxChars, setMaxChars] = useState(280)
  const [langMode, setLangMode] = useState<ArticleLanguage | 'auto'>('auto')
  const [autoFetchDict, setAutoFetchDict] = useState(true)
  const [autoTranslate, setAutoTranslate] = useState(true)
  const [isDragging, setIsDragging] = useState(false)
  const [dictReady, setDictReady] = useState(() => isFullDictionaryLoaded())
  const [scanRevision, setScanRevision] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [stageProgress, setStageProgress] = useState<StageProgress | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!isOpen) return
    setScanRevision((r) => r + 1)
    if (isFullDictionaryLoaded()) {
      setDictReady(true)
      return
    }
    let cancelled = false
    void preloadFullDictionary().then((data) => {
      if (!cancelled && data) {
        setDictReady(true)
        setScanRevision((r) => r + 1)
      }
    })
    return () => {
      cancelled = true
    }
  }, [isOpen])

  const detectedType = useMemo(() => detectEnglishType(rawText), [rawText])
  const finalLang = langMode === 'auto' ? detectedType : langMode
  const parsed = useMemo(
    () => parseImportedNovel(rawText, maxChars, rawTranslation),
    [rawText, maxChars, rawTranslation],
  )
  const totalWords = useMemo(() => countEnglishWords(rawText), [rawText])

  // Real-time scan of missing words against offline + cached Chinese dictionary
  const dictScan = useMemo(() => {
    void scanRevision
    if (!rawText.trim() || finalLang === 'code' || !dictReady) {
      return { totalUnique: 0, missingWords: [] as string[] }
    }
    return scanMissingWords([rawText])
  }, [rawText, finalLang, dictReady, scanRevision])

  // Real-time count of paragraphs still missing Chinese translation
  const transScan = useMemo(() => {
    void scanRevision
    if (!rawText.trim() || finalLang === 'code') {
      return { total: 0, missingCount: 0, hasManual: false, immediateCount: 0 }
    }
    const hasManual = rawTranslation.trim().length > 0
    let missingCount = 0
    for (const p of parsed.paragraphs) {
      if (!p.translation?.trim() && !getCachedParagraphTranslation(p.text)) {
        missingCount++
      }
    }
    const cap =
      parsed.paragraphs.length <= SYNC_TRANS_FULL_THRESHOLD
        ? SYNC_TRANS_FULL_THRESHOLD
        : SYNC_TRANS_NOVEL_CAP
    return {
      total: parsed.paragraphs.length,
      missingCount,
      hasManual,
      immediateCount: Math.min(missingCount, cap),
    }
  }, [rawText, rawTranslation, finalLang, parsed.paragraphs, scanRevision])

  if (!isOpen) return null

  const loadFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : ''
      setRawText(content)
      if (!title) {
        setTitle(file.name.replace(/\.(txt|md|markdown)$/i, ''))
      }
    }
    reader.readAsText(file, 'utf-8')
  }

  const buildArticleObject = (transMap?: Map<string, string>): Article => {
    const cleanTitle =
      title.trim() ||
      parsed.paragraphs[0].text.split(/\s+/).slice(0, 5).join(' ') ||
      'Custom Passage'

    const enrichedParagraphs = parsed.paragraphs.map((p) => {
      if (p.translation?.trim()) return p
      const norm = p.text.replace(/\r\n/g, '\n').trim()
      const zh = transMap?.get(norm) ?? getCachedParagraphTranslation(norm) ?? undefined
      return zh ? { ...p, translation: zh } : p
    })

    return {
      id: `custom-${Date.now()}`,
      title: cleanTitle,
      author: author.trim() || '本地导入',
      category: 'custom',
      language: finalLang,
      difficulty: '中级',
      description:
        parsed.chapters.length > 0
          ? `本地导入长篇原著 · 共 ${parsed.chapters.length} 章 · ${totalWords.toLocaleString()} words`
          : enrichedParagraphs[0].text.slice(0, 88),
      paragraphs: enrichedParagraphs,
      chapters: parsed.chapters.length > 0 ? parsed.chapters : undefined,
      isCustom: true,
      createdAt: Date.now(),
    }
  }

  const finishAndReset = (article: Article, stats?: ImportEnrichmentStats) => {
    onImport(article, stats)
    setTitle('')
    setAuthor('')
    setRawText('')
    setRawTranslation('')
    setLangMode('auto')
    setIsProcessing(false)
    setStageProgress(null)
    onClose()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (parsed.paragraphs.length === 0 || isProcessing) return

    let missingWords: string[] = []
    if (finalLang === 'en' && autoFetchDict) {
      if (!isFullDictionaryLoaded()) {
        await preloadFullDictionary()
        setDictReady(true)
      }
      missingWords = scanMissingWords([rawText]).missingWords
    }

    const untranslatedParagraphs =
      finalLang === 'en' && autoTranslate && !transScan.hasManual
        ? parsed.paragraphs
            .filter((p) => !p.translation?.trim() && !getCachedParagraphTranslation(p.text))
            .map((p) => p.text)
        : []

    const transCap =
      parsed.paragraphs.length <= SYNC_TRANS_FULL_THRESHOLD
        ? SYNC_TRANS_FULL_THRESHOLD
        : SYNC_TRANS_NOVEL_CAP
    const immediateParas = untranslatedParagraphs.slice(0, transCap)

    if (missingWords.length === 0 && immediateParas.length === 0) {
      finishAndReset(buildArticleObject(), {
        fetchedWordCount: 0,
        translatedParagraphCount: 0,
      })
      return
    }

    const controller = new AbortController()
    abortRef.current = controller
    setIsProcessing(true)

    let fetchedWordCount = 0
    let translatedParagraphCount = 0
    let transMap = new Map<string, string>()

    // 1) Online word dictionary completion (US/UK IPA + Chinese meaning)
    if (missingWords.length > 0 && !controller.signal.aborted) {
      const immediateWords = missingWords.slice(0, SYNC_WORD_CAP)
      const backgroundWords = missingWords.slice(SYNC_WORD_CAP)
      setStageProgress({ stage: 'dict', completed: 0, total: immediateWords.length })

      const res = await prefetchWordsBatch(
        immediateWords,
        (prog) =>
          setStageProgress({
            stage: 'dict',
            completed: prog.completed,
            total: prog.total,
            detail:
              prog.lastWord && prog.lastMeaning
                ? `${prog.lastWord} → ${prog.lastMeaning}`
                : undefined,
          }),
        controller.signal,
      )
      fetchedWordCount = res.fetchedCount

      if (backgroundWords.length > 0 && !controller.signal.aborted) {
        void prefetchWordsBatch(backgroundWords)
      }
    }

    // 2) Online paragraph Chinese translation
    if (immediateParas.length > 0 && !controller.signal.aborted) {
      setStageProgress({ stage: 'translate', completed: 0, total: immediateParas.length })
      const res = await translateParagraphsBatch(
        immediateParas,
        (prog) =>
          setStageProgress({
            stage: 'translate',
            completed: prog.completed,
            total: prog.total,
            detail: prog.lastPreview ? `“${prog.lastPreview}…”` : undefined,
          }),
        controller.signal,
      )
      transMap = res.results
      translatedParagraphCount = res.newlyTranslated
    }

    if (controller.signal.aborted) {
      return
    }

    abortRef.current = null
    finishAndReset(buildArticleObject(transMap), {
      fetchedWordCount,
      translatedParagraphCount,
    })
  }

  const handleContinueInBackground = () => {
    if (!isProcessing || parsed.paragraphs.length === 0) return
    abortRef.current?.abort()
    abortRef.current = null

    const newArticle = buildArticleObject()
    if (finalLang === 'en' && autoFetchDict && dictScan.missingWords.length > 0) {
      void prefetchWordsBatch(dictScan.missingWords)
    }
    if (finalLang === 'en' && autoTranslate && !transScan.hasManual) {
      const remaining = parsed.paragraphs
        .filter((p) => !p.translation?.trim() && !getCachedParagraphTranslation(p.text))
        .slice(0, SYNC_TRANS_NOVEL_CAP)
        .map((p) => p.text)
      if (remaining.length > 0) {
        void translateParagraphsBatch(remaining)
      }
    }
    finishAndReset(newArticle)
  }

  const coveragePct =
    dictScan.totalUnique > 0
      ? Math.round(
          ((dictScan.totalUnique - dictScan.missingWords.length) / dictScan.totalUnique) * 100,
        )
      : 100

  const willFetchWords = finalLang === 'en' && autoFetchDict && dictScan.missingWords.length > 0
  const willTranslateParas =
    finalLang === 'en' && autoTranslate && !transScan.hasManual && transScan.immediateCount > 0

  const submitLabel = (() => {
    if (willFetchWords && willTranslateParas) {
      return `导入并补全 ${dictScan.missingWords.length} 词 + ${transScan.immediateCount} 段译文`
    }
    if (willTranslateParas) {
      return `导入并自动翻译 ${transScan.immediateCount} 段中文`
    }
    if (willFetchWords) {
      return `导入并自动补全 ${dictScan.missingWords.length} 个词`
    }
    return '导入并立即开始跟打'
  })()

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm dark:bg-black/60"
      onClick={() => {
        if (!isProcessing) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="导入本地英文小说或文章"
        onClick={(e) => e.stopPropagation()}
        className="qwerty-card qwerty-scroll animate-soft-in max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white/95 p-5 backdrop-blur-md dark:bg-gray-800/95"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-300">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                导入本地英文小说 / 文章
              </h2>
              <p className="text-xs text-gray-400">
                支持拖入 .txt / .md 原著，自动识别分章、在线补全生词词典并生成段落中文译文
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isProcessing}
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 disabled:opacity-40 dark:hover:bg-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                书名 / 标题 (Title)
              </label>
              <input
                type="text"
                value={title}
                disabled={isProcessing}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Call Me by Your Name"
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm text-gray-800 outline-none focus:border-indigo-400 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                作者 / 来源（选填）
              </label>
              <input
                type="text"
                value={author}
                disabled={isProcessing}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. André Aciman / Paul Graham"
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm text-gray-800 outline-none focus:border-indigo-400 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              />
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setIsDragging(false)
              const file = e.dataTransfer.files?.[0]
              if (file && !isProcessing) loadFile(file)
            }}
            className={`relative rounded-xl border-2 border-dashed transition-colors ${
              isDragging
                ? 'border-indigo-400 bg-indigo-50/50 dark:bg-indigo-500/10'
                : 'border-gray-200 dark:border-gray-700'
            }`}
          >
            <textarea
              rows={5}
              value={rawText}
              disabled={isProcessing}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your English book, article, or speech here — or drag & drop a .txt / .md file directly..."
              className="qwerty-scroll w-full resize-none rounded-xl bg-transparent p-3 font-mono text-sm leading-relaxed text-gray-800 outline-none placeholder:font-sans placeholder:text-gray-400 dark:text-gray-100"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-3.5 py-1.5 dark:border-gray-700/70">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 text-xs font-medium text-indigo-500 hover:text-indigo-600 dark:text-indigo-400"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>选择本地 .txt / .md 电子书文件</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.markdown,text/plain"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) loadFile(file)
                }}
              />
              <span className="font-mono text-xs text-gray-400">
                {parsed.chapters.length > 0 ? `${parsed.chapters.length} 章 · ` : ''}
                {parsed.paragraphs.length} 段 · {totalWords.toLocaleString()} words
              </span>
            </div>
          </div>

          {/* Unified Smart Enrichment Card: Missing Words + Paragraph Chinese Translation */}
          {finalLang === 'en' && parsed.paragraphs.length > 0 && (
            <div className="space-y-2.5 rounded-xl border border-indigo-100 bg-indigo-50/55 p-3 dark:border-indigo-500/25 dark:bg-indigo-500/10">
              {/* Row 1: Dictionary Scanner */}
              {dictScan.totalUnique > 0 &&
                (dictScan.missingWords.length === 0 ? (
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      词典已 100% 覆盖本文全部 {dictScan.totalUnique} 个唯一英文词（含音标与中文释义）
                    </span>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2 text-xs">
                      <CloudDownload className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-300" />
                      <div>
                        <div className="font-semibold text-gray-700 dark:text-gray-200">
                          词典覆盖 {coveragePct}% · 检测到{' '}
                          <span className="text-indigo-600 dark:text-indigo-300">
                            {dictScan.missingWords.length} 个未收录生词
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-gray-400">
                          {dictScan.missingWords.slice(0, 6).join(', ')}
                          {dictScan.missingWords.length > 6
                            ? ` 等 ${dictScan.missingWords.length} 词`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-label="自动联网补全生词词典"
                      aria-checked={autoFetchDict}
                      disabled={isProcessing}
                      onClick={() => setAutoFetchDict((v) => !v)}
                      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                        autoFetchDict ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`block h-4 w-4 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
                          autoFetchDict ? 'translate-x-4.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                ))}

              {/* Divider */}
              {dictScan.totalUnique > 0 && (
                <div className="h-px bg-indigo-100/90 dark:bg-indigo-500/20" />
              )}

              {/* Row 2: Automatic Paragraph Chinese Translation */}
              {transScan.hasManual ? (
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>已填写自定义中文译文，将直接使用你提供的译文</span>
                </div>
              ) : transScan.missingCount === 0 ? (
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>全部 {transScan.total} 段中文译文已命中本地缓存，导入即刻可用</span>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2 text-xs">
                    <Languages className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-300" />
                    <div>
                      <div className="font-semibold text-gray-700 dark:text-gray-200">
                        自动生成全文中文译文
                        <span className="ml-1.5 font-normal text-indigo-600 dark:text-indigo-300">
                          {transScan.total <= SYNC_TRANS_FULL_THRESHOLD
                            ? `（导入时翻译全部 ${transScan.missingCount} 段）`
                            : `（导入时先译前 ${transScan.immediateCount} 段，余下随跟打自动补全）`}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                        {autoTranslate
                          ? '译文会自动保存到本文及本地缓存，跟打时随时在右侧「全文译文」查看中英对照。'
                          : '已关闭导入时自动翻译；打开右侧「全文译文」抽屉时仍可一键翻译。'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-label="导入时自动翻译段落中文译文"
                    aria-checked={autoTranslate}
                    disabled={isProcessing}
                    onClick={() => setAutoTranslate((v) => !v)}
                    className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                      autoTranslate ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`block h-4 w-4 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
                        autoTranslate ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              )}

              {/* Live Progress Bar for Dict or Translation */}
              {isProcessing && stageProgress && (
                <div className="space-y-1.5 border-t border-indigo-100/90 pt-2 dark:border-indigo-500/20">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
                    <span className="flex min-w-0 items-center gap-1.5 truncate">
                      <Loader2 className="h-3 w-3 shrink-0 animate-spin" />
                      <span className="truncate">
                        {stageProgress.stage === 'dict'
                          ? `正在补全生词词典 (${stageProgress.completed} / ${stageProgress.total})`
                          : `正在自动翻译中文译文 (${stageProgress.completed} / ${stageProgress.total})`}
                        {stageProgress.detail ? ` · ${stageProgress.detail}` : ''}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono">
                      {stageProgress.total > 0
                        ? Math.round((stageProgress.completed / stageProgress.total) * 100)
                        : 0}
                      %
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-indigo-100 dark:bg-gray-700">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all duration-200"
                      style={{
                        width: `${
                          stageProgress.total > 0
                            ? Math.round((stageProgress.completed / stageProgress.total) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {parsed.chapters.length === 0 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                自定义中文参考译文（选填 · 留空则由上方开关自动在线翻译）
              </label>
              <textarea
                rows={2}
                value={rawTranslation}
                disabled={isProcessing}
                onChange={(e) => setRawTranslation(e.target.value)}
                placeholder="可选：如手头已有精校译文，可逐行粘贴；留空会自动翻译…"
                className="qwerty-scroll w-full resize-none rounded-xl border border-gray-200 bg-white p-2.5 text-xs leading-relaxed text-gray-700 outline-none focus:border-indigo-400 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 rounded-xl bg-gray-50/80 p-3 dark:bg-gray-900/60 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                文本类型
              </div>
              <div className="flex gap-1.5">
                {(
                  [
                    { id: 'en', label: '英文小说 / 文章' },
                    { id: 'code', label: '英文代码' },
                  ] as Array<{ id: ArticleLanguage; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setLangMode(opt.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      finalLang === opt.id
                        ? 'bg-indigo-500 text-white'
                        : 'bg-white text-gray-600 hover:bg-indigo-50 dark:bg-gray-800 dark:text-gray-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>自动分段目标字符数</span>
                <span className="font-mono font-semibold text-indigo-500">{maxChars} chars</span>
              </div>
              <input
                type="range"
                min={140}
                max={460}
                step={20}
                disabled={isProcessing}
                value={maxChars}
                onChange={(e) => setMaxChars(Number(e.target.value))}
                className="qwerty-range w-full"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-0.5">
            {isProcessing ? (
              <button
                type="button"
                onClick={handleContinueInBackground}
                className="rounded-xl bg-indigo-50 px-4 py-2 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-300"
              >
                转后台继续补全，先开始跟打
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
              >
                取消
              </button>
            )}

            <button
              type="submit"
              disabled={parsed.paragraphs.length === 0 || isProcessing}
              className="qwerty-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-5 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    {stageProgress?.stage === 'translate' ? '正在翻译中文…' : '正在补全词典…'}
                  </span>
                </>
              ) : willFetchWords || willTranslateParas ? (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>{submitLabel}</span>
                </>
              ) : (
                <span>{submitLabel}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

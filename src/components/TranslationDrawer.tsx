import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Languages, Loader2, Sparkles, Volume2, X } from 'lucide-react'
import type { Article, ArticleParagraph, BookChapter, TextScope } from '../types'
import {
  getCachedParagraphTranslation,
  isParagraphTranslating,
  prefetchParagraphTranslations,
  subscribeTranslationUpdates,
  translateParagraphsBatch,
  type TranslateProgress,
} from '../utils/translationService'

interface TranslationDrawerProps {
  isOpen: boolean
  article: Article
  paragraphs: ArticleParagraph[]
  chapters: BookChapter[]
  scope: TextScope
  paragraphIndex: number
  onSelectParagraph: (index: number) => void
  onSpeakParagraph: (text: string) => void
  onPatchCustomTranslations?: (articleId: string, translations: Map<string, string>) => void
  onClose: () => void
}

export const TranslationDrawer: React.FC<TranslationDrawerProps> = ({
  isOpen,
  article,
  paragraphs,
  chapters,
  scope,
  paragraphIndex,
  onSelectParagraph,
  onSpeakParagraph,
  onPatchCustomTranslations,
  onClose,
}) => {
  const activeCardRef = useRef<HTMLDivElement>(null)
  const [tick, setTick] = useState(0)
  const [batchProgress, setBatchProgress] = useState<TranslateProgress | null>(null)
  const [isBatchTranslating, setIsBatchTranslating] = useState(false)

  useEffect(() => {
    return subscribeTranslationUpdates(() => setTick((t) => t + 1))
  }, [])

  // Compute focused slice so huge books (e.g., 3,963-para Bible) stay instant & legible
  const { visibleItems, sectionLabel } = useMemo(() => {
    if (paragraphs.length === 0) {
      return { visibleItems: [] as Array<{ para: ArticleParagraph; globalIdx: number }>, sectionLabel: '' }
    }

    if (paragraphs.length <= 60) {
      return {
        visibleItems: paragraphs.map((para, globalIdx) => ({ para, globalIdx })),
        sectionLabel: scope === 'full' ? '全文中英对照' : `${article.title}`,
      }
    }

    if (chapters.length > 0) {
      const activeChapter =
        chapters.find(
          (ch) =>
            paragraphIndex >= ch.startParagraph &&
            paragraphIndex < ch.startParagraph + ch.paragraphCount,
        ) ?? chapters[0]
      const start = activeChapter.startParagraph
      const end = Math.min(paragraphs.length, start + activeChapter.paragraphCount)
      const items: Array<{ para: ArticleParagraph; globalIdx: number }> = []
      for (let i = start; i < end; i++) {
        items.push({ para: paragraphs[i], globalIdx: i })
      }
      return {
        visibleItems: items,
        sectionLabel: activeChapter.title,
      }
    }

    const start = Math.max(0, paragraphIndex - 5)
    const end = Math.min(paragraphs.length, paragraphIndex + 25)
    const items: Array<{ para: ArticleParagraph; globalIdx: number }> = []
    for (let i = start; i < end; i++) {
      items.push({ para: paragraphs[i], globalIdx: i })
    }
    return {
      visibleItems: items,
      sectionLabel: `第 ${start + 1} – ${end} 段`,
    }
  }, [paragraphs, chapters, paragraphIndex, scope, article.title])

  // Auto-scroll active paragraph into view when drawer opens or paragraph advances
  useEffect(() => {
    if (isOpen && activeCardRef.current) {
      activeCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [isOpen, paragraphIndex, article.id, scope])

  // Automatically translate active + next 2 paragraphs whenever drawer is open!
  useEffect(() => {
    if (!isOpen || article.language !== 'en') return
    const lookahead: string[] = []
    for (const offset of [0, 1, 2, -1]) {
      const p = paragraphs[paragraphIndex + offset]
      if (!p) continue
      if (!p.translation?.trim() && !getCachedParagraphTranslation(p.text)) {
        lookahead.push(p.text)
      }
    }
    if (lookahead.length === 0) return

    let cancelled = false
    void prefetchParagraphTranslations(lookahead).then((map) => {
      if (!cancelled && map.size > 0 && article.isCustom && onPatchCustomTranslations) {
        onPatchCustomTranslations(article.id, map)
      }
    })
    return () => {
      cancelled = true
    }
  }, [isOpen, article.id, article.language, article.isCustom, paragraphs, paragraphIndex, onPatchCustomTranslations])

  const missingVisibleTexts = useMemo(() => {
    void tick
    if (article.language !== 'en') return []
    const list: string[] = []
    for (const { para } of visibleItems) {
      if (!para.translation?.trim() && !getCachedParagraphTranslation(para.text)) {
        list.push(para.text)
      }
    }
    return list
  }, [visibleItems, article.language, tick])

  const handleTranslateAllVisible = async () => {
    if (isBatchTranslating || missingVisibleTexts.length === 0) return
    setIsBatchTranslating(true)
    setBatchProgress({ completed: 0, total: missingVisibleTexts.length, translatedCount: 0 })
    const { results } = await translateParagraphsBatch(missingVisibleTexts, (prog) => {
      setBatchProgress(prog)
    })
    if (results.size > 0 && article.isCustom && onPatchCustomTranslations) {
      onPatchCustomTranslations(article.id, results)
    }
    setIsBatchTranslating(false)
    setBatchProgress(null)
  }

  const handleTranslateSingle = async (text: string) => {
    const { results } = await translateParagraphsBatch([text])
    if (results.size > 0 && article.isCustom && onPatchCustomTranslations) {
      onPatchCustomTranslations(article.id, results)
    }
  }

  return (
    <aside
      aria-label="全文中英对照译文"
      className={`qwerty-card fixed bottom-4 right-4 top-[84px] z-40 flex w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-indigo-100/80 bg-white/94 backdrop-blur-xl transition-all duration-300 ease-out dark:border-gray-700/80 dark:bg-gray-900/94 ${
        isOpen
          ? 'pointer-events-auto translate-x-0 opacity-100'
          : 'pointer-events-none translate-x-[108%] opacity-0'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5 dark:border-gray-800">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-300">
            <Languages className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-gray-800 dark:text-gray-100">
              全文译文对照
            </h2>
            <p className="truncate text-[11px] text-gray-400">
              {sectionLabel || article.title} · Ctrl+Shift+V 收起
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="收起全文译文"
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Auto-translate missing paragraphs bar */}
      {article.language === 'en' && (missingVisibleTexts.length > 0 || isBatchTranslating) && (
        <div className="border-b border-indigo-100/80 bg-indigo-50/60 px-4 py-2.5 dark:border-indigo-500/20 dark:bg-indigo-500/10">
          {isBatchTranslating && batchProgress ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
                <span className="flex items-center gap-1.5">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  正在自动翻译 ({batchProgress.completed} / {batchProgress.total})
                </span>
                <span className="font-mono">
                  {batchProgress.total > 0
                    ? Math.round((batchProgress.completed / batchProgress.total) * 100)
                    : 0}
                  %
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-indigo-100 dark:bg-gray-700">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all duration-200"
                  style={{
                    width: `${
                      batchProgress.total > 0
                        ? Math.round((batchProgress.completed / batchProgress.total) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-indigo-700/85 dark:text-indigo-200">
                当前段已自动译出，本章尚有 {missingVisibleTexts.length} 段待译
              </span>
              <button
                type="button"
                onClick={handleTranslateAllVisible}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-500 px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-indigo-600"
              >
                <Sparkles className="h-3 w-3" />
                <span>一键翻译本章</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Bilingual paragraph cards */}
      <div className="qwerty-scroll flex-1 space-y-3 overflow-y-auto p-4">
        {visibleItems.map(({ para, globalIdx }) => {
          const active = globalIdx === paragraphIndex
          const resolvedTranslation =
            para.translation?.trim() || getCachedParagraphTranslation(para.text) || ''
          const translating = !resolvedTranslation && isParagraphTranslating(para.text)

          return (
            <div
              key={para.id}
              ref={active ? activeCardRef : undefined}
              onClick={() => onSelectParagraph(globalIdx)}
              className={`group cursor-pointer rounded-xl border p-3.5 transition-all ${
                active
                  ? 'border-indigo-300/90 bg-indigo-50/75 shadow-xs dark:border-indigo-500/45 dark:bg-indigo-500/12'
                  : 'border-gray-100 bg-white/70 hover:border-indigo-200/80 hover:bg-gray-50/80 dark:border-gray-800 dark:bg-gray-800/50 dark:hover:border-gray-700'
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    active
                      ? 'bg-indigo-500 text-white'
                      : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                  }`}
                >
                  第 {globalIdx + 1} 段{active ? ' · 当前' : ''}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onSpeakParagraph(para.text)
                  }}
                  title="朗读本段英文"
                  className="rounded-md p-1 text-gray-400 opacity-0 transition-all hover:bg-indigo-100 hover:text-indigo-600 group-hover:opacity-100 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-300"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {resolvedTranslation ? (
                <p className="whitespace-pre-line text-[13.5px] leading-[1.75] text-gray-700 dark:text-gray-200">
                  {resolvedTranslation}
                </p>
              ) : translating ? (
                <div className="flex items-center gap-1.5 text-xs text-indigo-500 dark:text-indigo-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>正在自动翻译中文译文…</span>
                </div>
              ) : article.language === 'en' ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    void handleTranslateSingle(para.text)
                  }}
                  className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-300"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>点击在线生成本段中文译文</span>
                </button>
              ) : (
                <p className="text-xs italic text-gray-400">代码片段无需中文译文</p>
              )}

              <p className="mt-2 border-t border-gray-100 pt-2 font-prose-mono text-[11.5px] leading-relaxed text-gray-400 dark:border-gray-700/70 dark:text-gray-500">
                {para.text}
              </p>
            </div>
          )
        })}
      </div>
    </aside>
  )
}

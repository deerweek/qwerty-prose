import React, { useMemo, useState } from 'react'
import { BookOpen, Check, List, Plus, Search, Sparkles, Volume2, X } from 'lucide-react'
import type { Article, ArticleParagraph, BookChapter, TextScope } from '../types'
import { countEnglishWords } from '../utils/typing'

interface ParagraphDrawerProps {
  isOpen: boolean
  article: Article
  paragraphs: ArticleParagraph[]
  chapters: BookChapter[]
  scope: TextScope
  paragraphIndex: number
  completedParagraphs: number[]
  onToggle: () => void
  onSelectParagraph: (index: number) => void
  onSwitchScope: (scope: TextScope) => void
  onSpeakParagraph: (text: string) => void
  onOpenImport: () => void
}

export const ParagraphDrawer: React.FC<ParagraphDrawerProps> = ({
  isOpen,
  article,
  paragraphs,
  chapters,
  scope,
  paragraphIndex,
  completedParagraphs,
  onToggle,
  onSelectParagraph,
  onSwitchScope,
  onSpeakParagraph,
  onOpenImport,
}) => {
  const hasMultipleChapters = chapters.length > 1
  const [drawerTab, setDrawerTab] = useState<'chapters' | 'paragraphs'>('chapters')
  const [chapterFilter, setChapterFilter] = useState('')

  const activeChapterIndex = paragraphs[paragraphIndex]?.chapterIndex ?? 0
  const activeChapter = chapters[activeChapterIndex]

  const filteredChapters = useMemo(() => {
    const q = chapterFilter.trim().toLowerCase()
    if (!q) return chapters
    return chapters.filter((c) => c.title.toLowerCase().includes(q))
  }, [chapters, chapterFilter])

  // In huge multi-chapter books, list paragraphs of the active chapter so scrolling stays instant
  const displayedParagraphs = useMemo(() => {
    if (!hasMultipleChapters || !activeChapter) {
      return paragraphs.map((p, idx) => ({ para: p, globalIdx: idx }))
    }
    const start = activeChapter.startParagraph
    const end = start + activeChapter.paragraphCount
    return paragraphs.slice(start, end).map((p, offset) => ({ para: p, globalIdx: start + offset }))
  }, [hasMultipleChapters, activeChapter, paragraphs])

  const effectiveTab = hasMultipleChapters ? drawerTab : 'paragraphs'

  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        title="展开章节与段落目录"
        aria-label="展开章节与段落目录"
        className="qwerty-card fixed left-0 top-1/2 z-30 -translate-y-1/2 rounded-r-xl bg-white px-2.5 py-3.5 text-indigo-500 transition-all duration-200 hover:bg-indigo-500 hover:pl-3.5 hover:text-white dark:bg-gray-800 dark:text-indigo-400 dark:hover:bg-indigo-500 dark:hover:text-white"
      >
        <List className="h-4 w-4" />
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-[2px] transition-opacity dark:bg-black/40"
          onClick={onToggle}
        />
      )}

      <aside
        aria-label="书籍章节与段落目录"
        className={`qwerty-card fixed bottom-0 left-0 top-0 z-50 flex w-88 max-w-[88vw] flex-col bg-white/95 backdrop-blur-md transition-transform duration-300 ease-out dark:bg-gray-900/95 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-gray-800 dark:text-gray-100">
              {article.title}
            </h2>
            <p className="mt-0.5 text-xs text-gray-400">
              {article.subtitle ? `${article.subtitle} · ` : ''}
              {hasMultipleChapters ? `${chapters.length} 章 · ` : ''}共 {paragraphs.length} 段
            </p>
          </div>
          <button
            type="button"
            onClick={onToggle}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Highlights vs Full Text switcher inside drawer */}
        {article.fullTextSource && (
          <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-gray-100 p-1 text-xs dark:bg-gray-800">
              <button
                type="button"
                onClick={() => onSwitchScope('highlights')}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 font-medium transition-colors ${
                  scope === 'highlights'
                    ? 'bg-white text-amber-600 shadow-xs dark:bg-gray-700 dark:text-amber-300'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>精选片段</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchScope('full')}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 font-medium transition-colors ${
                  scope === 'full'
                    ? 'bg-white text-emerald-600 shadow-xs dark:bg-gray-700 dark:text-emerald-300'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>完整全文</span>
              </button>
            </div>
          </div>
        )}

        {/* Chapters vs Current Chapter Paragraphs tabs */}
        {hasMultipleChapters && (
          <div className="flex border-b border-gray-100 px-4 pt-2 dark:border-gray-800">
            <button
              type="button"
              onClick={() => setDrawerTab('chapters')}
              className={`flex-1 border-b-2 pb-2 text-xs font-semibold transition-colors ${
                effectiveTab === 'chapters'
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-300'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              全书目录 ({chapters.length})
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab('paragraphs')}
              className={`flex-1 border-b-2 pb-2 text-xs font-semibold transition-colors ${
                effectiveTab === 'paragraphs'
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-300'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              本章段落 ({displayedParagraphs.length})
            </button>
          </div>
        )}

        {effectiveTab === 'chapters' ? (
          <div className="flex min-h-0 flex-1 flex-col p-4">
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={chapterFilter}
                onChange={(e) => setChapterFilter(e.target.value)}
                placeholder="筛选章节（如 Chapter V / Psalms / Inferno）…"
                className="w-full rounded-xl border border-gray-200 bg-gray-50/70 py-2 pl-8 pr-3 text-xs text-gray-700 outline-none focus:border-indigo-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
              />
            </div>

            <div className="qwerty-scroll flex-1 space-y-1.5 overflow-y-auto">
              {filteredChapters.map((ch) => {
                const active = ch.index === activeChapterIndex
                const doneInCh = completedParagraphs.filter(
                  (p) => p >= ch.startParagraph && p < ch.startParagraph + ch.paragraphCount,
                ).length
                const allDone = doneInCh >= ch.paragraphCount && ch.paragraphCount > 0

                return (
                  <button
                    key={ch.index}
                    type="button"
                    onClick={() => {
                      onSelectParagraph(ch.startParagraph)
                      onToggle()
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      active
                        ? 'border-indigo-200 bg-indigo-50/90 text-indigo-600 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300'
                        : 'border-gray-100 bg-white text-gray-700 hover:border-indigo-200 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800/60 dark:text-gray-300'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold">{ch.title}</div>
                      <div className="mt-0.5 text-[11px] text-gray-400">
                        共 {ch.paragraphCount} 段{doneInCh > 0 ? ` · 已完成 ${doneInCh}` : ''}
                      </div>
                    </div>
                    {allDone ? (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                        <Check className="h-3 w-3" />
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="qwerty-scroll flex-1 space-y-2.5 overflow-y-auto p-4">
            {hasMultipleChapters && activeChapter && (
              <div className="mb-1 rounded-lg bg-indigo-50/70 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                当前章节：{activeChapter.title}
              </div>
            )}
            {displayedParagraphs.map(({ para, globalIdx }) => {
              const active = globalIdx === paragraphIndex
              const completed = completedParagraphs.includes(globalIdx)
              return (
                <div
                  key={para.id}
                  onClick={() => {
                    onSelectParagraph(globalIdx)
                    onToggle()
                  }}
                  className={`group cursor-pointer rounded-xl border p-3.5 transition-all ${
                    active
                      ? 'border-indigo-200 bg-indigo-50/90 dark:border-indigo-500/40 dark:bg-indigo-500/15'
                      : 'border-gray-100 bg-white hover:border-indigo-200 hover:bg-gray-50/80 dark:border-gray-800 dark:bg-gray-800/60 dark:hover:border-gray-700'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                          completed
                            ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'
                            : active
                              ? 'bg-indigo-500 text-white'
                              : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                        }`}
                      >
                        {completed ? <Check className="h-3 w-3" /> : globalIdx + 1}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          active
                            ? 'text-indigo-600 dark:text-indigo-300'
                            : 'text-gray-600 dark:text-gray-300'
                        }`}
                      >
                        第 {globalIdx + 1} 段
                      </span>
                      <span className="font-mono text-[11px] text-gray-400">
                        {countEnglishWords(para.text)} words
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSpeakParagraph(para.text)
                      }}
                      title="朗读此段英文"
                      className="rounded-md p-1 text-gray-400 opacity-0 transition-all hover:bg-indigo-100 hover:text-indigo-600 group-hover:opacity-100 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-300"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="line-clamp-3 font-mono text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                    {para.text}
                  </p>
                </div>
              )
            })}
          </div>
        )}

        <div className="border-t border-gray-100 p-4 dark:border-gray-800">
          <button
            type="button"
            onClick={() => {
              onToggle()
              onOpenImport()
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-50 py-2.5 text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
          >
            <Plus className="h-4 w-4" />
            <span>导入英文原著 / 文章</span>
          </button>
        </div>
      </aside>
    </>
  )
}

import React, { useMemo, useState } from 'react'
import { BookOpen, CheckCircle2, Plus, Search, Sparkles, Trash2, X } from 'lucide-react'
import {
  CATEGORY_LABELS,
  type Article,
  type ArticleCategory,
  type ArticleProgressMap,
  type TextScope,
} from '../types'
import { countArticleWords } from '../utils/typing'
import { getProgressKey } from '../utils/storage'

interface ArticleGalleryProps {
  articles: Article[]
  activeArticleId: string
  activeScope: TextScope
  progressMap: ArticleProgressMap
  onSelectArticle: (articleId: string, scope: TextScope) => void
  onDeleteCustomArticle: (articleId: string) => void
  onOpenImport: () => void
  onClose: () => void
}

const CATEGORY_TABS: Array<{ id: ArticleCategory | 'all'; label: string; icon: string }> = [
  { id: 'all', label: '全部', icon: '📚' },
  { id: 'literature', label: '经典名著', icon: '📖' },
  { id: 'speech', label: '名家演讲', icon: '🎙️' },
  { id: 'magazine', label: '外刊精读', icon: '📰' },
  { id: 'exam', label: '考试阅读', icon: '🎓' },
  { id: 'daily', label: '日常精选', icon: '☀️' },
  { id: 'tech', label: '科技代码', icon: '💻' },
  { id: 'custom', label: '我的导入', icon: '📁' },
]

const DIFFICULTIES: Array<'全部' | '初级' | '中级' | '高级'> = ['全部', '初级', '中级', '高级']

function formatWordsCompact(count: number): string {
  if (count >= 10000) return `${(count / 10000).toFixed(1)}万词`
  return `${count.toLocaleString()} words`
}

const BookIllustration: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    className={`h-14 w-14 shrink-0 transition-transform duration-300 group-hover:scale-105 ${
      active ? 'opacity-45' : 'opacity-80 dark:opacity-55'
    }`}
    viewBox="0 0 72 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect
      x="12"
      y="20"
      width="10"
      height="36"
      rx="2"
      transform="rotate(14 12 20)"
      fill="#C7D2FE"
    />
    <rect x="26" y="12" width="12" height="44" rx="2" fill={active ? '#E0E7FF' : '#D1FAE5'} />
    <rect x="40" y="18" width="11" height="38" rx="2" fill={active ? '#DDD6FE' : '#FEF3C7'} />
    <rect x="53" y="15" width="10" height="41" rx="2" fill={active ? '#A5B4FC' : '#E0E7FF'} />
    <line x1="29" y1="22" x2="35" y2="22" stroke="white" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
    <line x1="43" y1="26" x2="48" y2="26" stroke="white" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
  </svg>
)

export const ArticleGallery: React.FC<ArticleGalleryProps> = ({
  articles,
  activeArticleId,
  activeScope,
  progressMap,
  onSelectArticle,
  onDeleteCustomArticle,
  onOpenImport,
  onClose,
}) => {
  const [activeCategory, setActiveCategory] = useState<ArticleCategory | 'all'>('all')
  const [difficulty, setDifficulty] = useState<'全部' | '初级' | '中级' | '高级'>('全部')
  const [onlyFullText, setOnlyFullText] = useState(false)
  const [query, setQuery] = useState('')

  const fullTextCount = useMemo(
    () => articles.filter((a) => Boolean(a.fullTextSource)).length,
    [articles],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return articles.filter((a) => {
      if (activeCategory !== 'all' && a.category !== activeCategory) return false
      if (difficulty !== '全部' && a.difficulty !== difficulty) return false
      if (onlyFullText && !a.fullTextSource) return false
      if (q) {
        const hay = `${a.title} ${a.subtitle ?? ''} ${a.author} ${a.description}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [articles, activeCategory, difficulty, onlyFullText, query])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-8 sm:px-10">
      {/* Top header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">英文书库与演讲厅</h1>
          <p className="mt-1 text-xs text-gray-400">
            收录 {articles.length} 部精选素材，其中 {fullTextCount} 部经典支持「精选片段 / 完整原著全文」自由切换，亦可导入本地整本英文小说 (.txt / .md)
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="返回跟打"
          className="rounded-xl p-2 text-gray-400 transition-colors hover:bg-white hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-200"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* Category tabs + Import CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200/70 pb-3 dark:border-gray-800">
        <div className="flex flex-wrap items-center gap-0.5 sm:gap-1">
          {CATEGORY_TABS.map((tab) => {
            const active = activeCategory === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`relative flex items-center gap-1.5 px-2.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-gray-600 hover:text-indigo-500 dark:text-gray-400 dark:hover:text-indigo-300'
                }`}
              >
                <span className="text-sm leading-none">{tab.icon}</span>
                <span>{tab.label}</span>
                {active && (
                  <span className="absolute bottom-[-13px] left-2 right-2 h-0.5 rounded-full bg-indigo-500" />
                )}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={onOpenImport}
          className="flex shrink-0 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3.5 py-2 text-xs font-medium text-indigo-600 transition-all hover:border-indigo-400 hover:bg-indigo-500 hover:text-white dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500 dark:hover:text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>导入本地小说 / 文章</span>
          <Sparkles className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Filter pills + Search */}
      <div className="mt-5 mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {DIFFICULTIES.map((diff) => {
            const active = difficulty === diff
            return (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficulty(diff)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-500/30'
                    : 'bg-white text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
              >
                {diff === '全部' ? '全部难度' : diff}
              </button>
            )
          })}

          <div className="mx-1 h-4 w-px bg-gray-200 dark:bg-gray-700" />

          <button
            type="button"
            onClick={() => setOnlyFullText((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
              onlyFullText
                ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                : 'bg-white text-emerald-600 ring-1 ring-emerald-200 hover:bg-emerald-50 dark:bg-gray-800 dark:text-emerald-400 dark:ring-emerald-500/30'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>仅看含完整全文 ({fullTextCount})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索书名、中文名或作者…"
            className="w-full rounded-xl border border-gray-200/80 bg-white py-2 pl-9 pr-3 text-sm text-gray-700 placeholder-gray-400 outline-none transition-colors focus:border-indigo-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:focus:border-indigo-500"
          />
        </div>
      </div>

      {/* 3-Column Card Grid */}
      {filtered.length === 0 ? (
        <div className="qwerty-card flex flex-1 flex-col items-center justify-center rounded-2xl bg-white py-16 text-center dark:bg-gray-800">
          <p className="text-base font-medium text-gray-500 dark:text-gray-400">
            {activeCategory === 'custom' ? '还没有导入本地小说或文章' : '没有找到匹配的素材'}
          </p>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-gray-400">
            支持导入任意本地正版英文小说或文章（如 Call Me by Your Name 等 .txt / .md 文件），自动识别章节并记忆进度
          </p>
          <button
            type="button"
            onClick={onOpenImport}
            className="qwerty-btn-primary mt-5 flex items-center gap-1.5 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-600"
          >
            <Plus className="h-4 w-4" />
            <span>立即导入小说 / 文章</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 pb-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => {
            const active = article.id === activeArticleId
            const hasFull = Boolean(article.fullTextSource)
            const highlightWords = countArticleWords(article.paragraphs)
            const hlProg = progressMap[getProgressKey(article.id, 'highlights')]
            const fullProg = progressMap[getProgressKey(article.id, 'full')]
            const hlDone = hlProg?.completedParagraphs.length ?? 0
            const fullDone = fullProg?.completedParagraphs.length ?? 0
            const allHlDone = hlDone >= article.paragraphs.length && article.paragraphs.length > 0

            return (
              <div
                key={article.id}
                onClick={() =>
                  onSelectArticle(
                    article.id,
                    active ? activeScope : hasFull && onlyFullText ? 'full' : 'highlights',
                  )
                }
                className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl p-5 transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-br from-indigo-400 to-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                    : 'qwerty-card bg-white text-gray-800 hover:-translate-y-0.5 dark:bg-gray-800 dark:text-gray-100'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3
                        className={`truncate text-[15px] font-bold ${
                          active ? 'text-white' : 'text-gray-800 dark:text-gray-100'
                        }`}
                      >
                        {article.title}
                      </h3>
                      {allHlDone && (
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-emerald-200' : 'text-emerald-500'
                          }`}
                        />
                      )}
                    </div>
                    <p
                      className={`mt-0.5 truncate text-xs ${
                        active ? 'text-indigo-100' : 'text-gray-400 dark:text-gray-400'
                      }`}
                    >
                      {article.subtitle ? `${article.subtitle} · ` : ''}
                      {article.author}
                    </p>
                  </div>

                  {article.isCustom ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onDeleteCustomArticle(article.id)
                      }}
                      title="删除此自定义书籍"
                      className={`rounded-lg p-1.5 transition-colors ${
                        active
                          ? 'text-indigo-100 hover:bg-white/20 hover:text-white'
                          : 'text-gray-300 hover:bg-rose-50 hover:text-rose-500 dark:text-gray-600 dark:hover:bg-rose-500/20 dark:hover:text-rose-400'
                      }`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : (
                    <BookIllustration active={active} />
                  )}
                </div>

                <p
                  className={`mt-2 line-clamp-2 text-xs leading-relaxed ${
                    active ? 'text-indigo-50/90' : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {article.description}
                </p>

                {/* Bottom Action Row: Direct Highlights vs Full Text Choice! */}
                {hasFull && article.fullTextSource ? (
                  <div className="mt-4 flex items-center gap-2 border-t border-current/10 pt-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectArticle(article.id, 'highlights')
                      }}
                      className={`flex flex-1 items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-medium transition-colors ${
                        active && activeScope === 'highlights'
                          ? 'bg-white text-indigo-600 shadow-xs'
                          : active
                            ? 'bg-white/15 text-white hover:bg-white/25'
                            : 'bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25'
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>精选 ({article.paragraphs.length}段)</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectArticle(article.id, 'full')
                      }}
                      className={`flex flex-1 items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-medium transition-colors ${
                        active && activeScope === 'full'
                          ? 'bg-white text-emerald-600 shadow-xs'
                          : active
                            ? 'bg-white/20 text-white hover:bg-white/30'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25'
                      }`}
                    >
                      <BookOpen className="h-3 w-3" />
                      <span>
                        打全文 · {formatWordsCompact(article.fullTextSource.totalWords)}
                        {fullDone > 0 ? ` (${fullDone}段)` : ''}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 flex items-center justify-between border-t border-current/10 pt-3 font-mono text-xs">
                    <span
                      className={`font-semibold ${
                        active ? 'text-white' : 'text-gray-700 dark:text-gray-200'
                      }`}
                    >
                      {formatWordsCompact(highlightWords)} · {article.paragraphs.length} 段
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-sans text-[11px] ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {CATEGORY_LABELS[article.category]} · {article.difficulty}
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

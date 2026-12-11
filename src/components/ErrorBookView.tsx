import React, { useMemo, useState } from 'react'
import { ArrowUpDown, BookMarked, Download, Sparkles, Trash2, Volume2, X } from 'lucide-react'
import type { ErrorRecord } from '../types'

interface ErrorBookViewProps {
  records: ErrorRecord[]
  onSpeakWord: (word: string) => void
  onDeleteRecord: (id: string) => void
  onPracticeErrors: (records: ErrorRecord[]) => void
  onClose: () => void
}

export const ErrorBookView: React.FC<ErrorBookViewProps> = ({
  records,
  onSpeakWord,
  onDeleteRecord,
  onPracticeErrors,
  onClose,
}) => {
  const [sortBy, setSortBy] = useState<'count' | 'recent'>('count')

  const sorted = useMemo(() => {
    const copy = [...records]
    if (sortBy === 'count') {
      copy.sort((a, b) => b.count - a.count || b.lastSeen - a.lastSeen)
    } else {
      copy.sort((a, b) => b.lastSeen - a.lastSeen)
    }
    return copy
  }, [records, sortBy])

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(sorted, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `qwerty-prose-error-words-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-8 sm:px-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">英文错词本</h1>
          <p className="mt-1 text-xs text-gray-400">
            自动汇总文章跟打中拼错或卡顿的完整英文单词与所在语境，支持点击听发音与一键专项强化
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

      <div className="qwerty-card mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-5 py-3.5 dark:bg-gray-800">
        <div className="flex items-center gap-4 text-xs font-medium text-gray-500 dark:text-gray-400">
          <span>共收录 {records.length} 个易错词</span>
          <button
            type="button"
            onClick={() => setSortBy((s) => (s === 'count' ? 'recent' : 'count'))}
            className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1 text-gray-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-300"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>{sortBy === 'count' ? '按错误次数降序' : '按最近发生排序'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {records.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => onPracticeErrors(sorted.slice(0, 14))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-300"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>生成错词专项跟打</span>
              </button>
              <button
                type="button"
                onClick={handleExport}
                className="qwerty-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-600"
              >
                <Download className="h-3.5 w-3.5" />
                <span>导出</span>
              </button>
            </>
          )}
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="qwerty-card flex flex-1 flex-col items-center justify-center rounded-2xl bg-white py-24 text-center dark:bg-gray-800">
          <BookMarked className="mb-3 h-10 w-10 text-indigo-300 dark:text-indigo-500/50" />
          <p className="text-base font-medium text-gray-500 dark:text-gray-300">错词本空空如也</p>
          <p className="mt-1.5 text-xs text-gray-400">保持精准输入，所有误打的英文单词都会自动收录在这里</p>
        </div>
      ) : (
        <div className="space-y-2.5 pb-8">
          {sorted.map((rec) => (
            <div
              key={rec.id}
              className="qwerty-card flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 transition-colors hover:bg-indigo-50/30 dark:bg-gray-800 dark:hover:bg-gray-800/80"
            >
              <div className="flex min-w-0 items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSpeakWord(rec.word)}
                  title={`朗读 ${rec.word}`}
                  className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3.5 py-2 font-mono text-base font-bold text-indigo-600 transition-colors hover:bg-indigo-500 hover:text-white dark:bg-indigo-500/20 dark:text-indigo-300 dark:hover:bg-indigo-500 dark:hover:text-white"
                >
                  <Volume2 className="h-4 w-4 shrink-0" />
                  <span>{rec.word}</span>
                </button>
                <div className="min-w-0">
                  <div className="truncate font-mono text-xs text-gray-600 dark:text-gray-300">
                    {rec.context}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                    <span>{rec.articleTitle}</span>
                    <span>·</span>
                    <span>
                      字母{' '}
                      <code className="rounded bg-gray-100 px-1.5 py-0.5 text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                        {rec.expectedChar === ' ' ? 'Space' : rec.expectedChar}
                      </code>{' '}
                      误打为{' '}
                      <code className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-500 dark:bg-rose-500/20">
                        {rec.typedChar === ' ' ? 'Space' : rec.typedChar}
                      </code>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="rounded-full bg-rose-50 px-3 py-1 font-mono text-xs font-semibold text-rose-500 dark:bg-rose-500/15 dark:text-rose-400">
                  错误 {rec.count} 次
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteRecord(rec.id)}
                  title="移除记录"
                  className="rounded-lg p-1.5 text-gray-300 transition-colors hover:bg-rose-50 hover:text-rose-500 dark:text-gray-600 dark:hover:bg-rose-500/20 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

import React, { useEffect, useRef } from 'react'
import { ArrowRight, Award, BookOpen, RotateCcw, Volume2, X } from 'lucide-react'
import type { SummaryReport } from '../types'
import { formatDuration, getPerformanceTitle } from '../utils/typing'

interface SummaryModalProps {
  report: SummaryReport | null
  hasNextParagraph: boolean
  onSpeakWord: (word: string) => void
  onNextParagraph: () => void
  onRetryParagraph: () => void
  onOpenGallery: () => void
  onClose: () => void
}

const SpeedSparkline: React.FC<{ data: number[] }> = ({ data }) => {
  const points = data.length >= 2 ? data : [data[0] ?? 0, data[0] ?? 0]
  const maxVal = Math.max(...points, 20)
  const minVal = Math.max(0, Math.min(...points) - 10)
  const range = Math.max(1, maxVal - minVal)
  const width = 420
  const height = 84
  const padX = 12
  const padY = 12

  const coords = points.map((val, i) => {
    const x = padX + (i / (points.length - 1)) * (width - padX * 2)
    const y = height - padY - ((val - minVal) / range) * (height - padY * 2)
    return { x, y, val }
  })

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ')
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - padY} L ${coords[0].x} ${height - padY} Z`

  return (
    <div className="rounded-xl bg-indigo-50/50 p-3.5 dark:bg-gray-900/60">
      <div className="mb-1.5 flex items-center justify-between text-xs text-gray-400">
        <span>WPM 速度节奏曲线</span>
        <span className="font-mono text-indigo-500">Peak {Math.max(...points)} WPM</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-20 w-full overflow-visible">
        <defs>
          <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#sparkFill)" />
        <path
          d={linePath}
          fill="none"
          stroke="#6366F1"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((c, idx) => (
          <circle
            key={idx}
            cx={c.x}
            cy={c.y}
            r={idx === coords.length - 1 ? 3.5 : 2}
            fill="#6366F1"
            opacity={idx === coords.length - 1 ? 1 : 0.65}
          />
        ))}
      </svg>
    </div>
  )
}

export const SummaryModal: React.FC<SummaryModalProps> = ({
  report,
  hasNextParagraph,
  onSpeakWord,
  onNextParagraph,
  onRetryParagraph,
  onOpenGallery,
  onClose,
}) => {
  const openedAtRef = useRef<number>(0)

  useEffect(() => {
    if (!report) return
    openedAtRef.current = performance.now()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      // Brief grace window prevents an accidental buffered Enter on the last char from skipping report
      if (performance.now() - openedAtRef.current < 160) return
      e.preventDefault()
      e.stopPropagation()
      if (hasNextParagraph) {
        onNextParagraph()
      } else {
        onOpenGallery()
      }
    }

    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
    }
  }, [report, hasNextParagraph, onNextParagraph, onOpenGallery])

  if (!report) return null

  const badge = getPerformanceTitle(report.accuracy, report.wpm)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm dark:bg-black/60"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="练习完成报告"
        onClick={(e) => e.stopPropagation()}
        className="qwerty-card animate-soft-in w-full max-w-lg rounded-2xl bg-white p-6 dark:bg-gray-800"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500 text-white shadow-md shadow-indigo-500/30">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                  {badge.label}
                </h2>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                  {report.isFullArticle
                    ? report.scope === 'full'
                      ? '全书完成'
                      : '精选完成'
                    : `${report.scope === 'full' ? '全文' : '精选'} · 第 ${report.paragraphIndex + 1} / ${report.totalParagraphs} 段`}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-gray-400">
                {report.article.title} · {badge.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 4 Clean KPI Cards */}
        <div className="mt-5 grid grid-cols-4 gap-2.5">
          {[
            { label: 'WPM', value: String(report.wpm), accent: true },
            { label: '正确率', value: `${report.accuracy}%`, accent: false },
            { label: '用时', value: formatDuration(report.durationSec), accent: false },
            { label: '词数', value: String(report.wordCount), accent: false },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-gray-50/90 px-2 py-3.5 text-center dark:bg-gray-900/60"
            >
              <div
                className={`font-mono text-xl font-bold tabular-nums ${
                  item.accent
                    ? 'text-indigo-500 dark:text-indigo-400'
                    : 'text-gray-700 dark:text-gray-200'
                }`}
              >
                {item.value}
              </div>
              <div className="mt-1 text-[11px] text-gray-400">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Speed Curve */}
        <div className="mt-4">
          <SpeedSparkline data={report.wpmHistory} />
        </div>

        {/* Mistake English Words Recap (clickable to pronounce!) */}
        {report.mistakeWords.length > 0 && (
          <div className="mt-4 rounded-xl border border-rose-100 bg-rose-50/50 p-3.5 dark:border-rose-500/20 dark:bg-rose-500/10">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-rose-600 dark:text-rose-400">
                本段易错单词（已收录至错词本 · 点击听发音）
              </span>
              <span className="text-rose-400">共 {report.errorCount} 次误触</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {report.mistakeWords.slice(0, 10).map((m) => (
                <button
                  key={m.word}
                  type="button"
                  onClick={() => onSpeakWord(m.word)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-medium text-gray-700 shadow-2xs transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-indigo-500/20"
                >
                  <Volume2 className="h-3 w-3 text-indigo-400" />
                  <span>{m.word}</span>
                  <span className="font-sans text-[10px] text-rose-500">×{m.count}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-[11px] text-gray-400">
            按 <kbd className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-600 dark:bg-gray-700 dark:text-gray-300">Enter</kbd>{' '}
            {hasNextParagraph ? '直接下一段' : '挑选下一篇'} ·{' '}
            <kbd className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-600 dark:bg-gray-700 dark:text-gray-300">Esc</kbd> 关闭
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onRetryParagraph}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
            >
              <RotateCcw className="h-4 w-4" />
              <span>再打一遍</span>
            </button>

            {hasNextParagraph ? (
              <button
                type="button"
                onClick={onNextParagraph}
                className="qwerty-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-indigo-600"
              >
                <span>继续下一段</span>
                <kbd className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[11px] font-normal">
                  Enter ↵
                </kbd>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenGallery}
                className="qwerty-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-indigo-600"
              >
                <BookOpen className="h-4 w-4" />
                <span>挑选下一篇英文文章</span>
                <kbd className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[11px] font-normal">
                  Enter ↵
                </kbd>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

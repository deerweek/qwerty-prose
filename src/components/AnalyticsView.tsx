import React, { useMemo } from 'react'
import { Activity, Clock, Flame, Target, Type, X } from 'lucide-react'
import type { PracticeSession } from '../types'
import { formatDuration } from '../utils/typing'

interface AnalyticsViewProps {
  sessions: PracticeSession[]
  onClose: () => void
}

function getDateKey(timestamp: number): string {
  const d = new Date(timestamp)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ sessions, onClose }) => {
  const stats = useMemo(() => {
    if (sessions.length === 0) {
      return {
        totalWords: 0,
        totalSeconds: 0,
        avgAccuracy: 100,
        bestWpm: 0,
        streakDays: 0,
      }
    }
    const totalWords = sessions.reduce((s, item) => s + item.wordCount, 0)
    const totalSeconds = sessions.reduce((s, item) => s + item.durationSec, 0)
    const avgAccuracy = Math.round(
      sessions.reduce((s, item) => s + item.accuracy, 0) / sessions.length,
    )
    const bestWpm = Math.max(...sessions.map((s) => s.wpm))

    const daySet = new Set(sessions.map((s) => getDateKey(s.timestamp)))
    let streak = 0
    const cursor = new Date()
    if (!daySet.has(getDateKey(cursor.getTime()))) {
      cursor.setDate(cursor.getDate() - 1)
    }
    while (daySet.has(getDateKey(cursor.getTime()))) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    }

    return { totalWords, totalSeconds, avgAccuracy, bestWpm, streakDays: streak }
  }, [sessions])

  const heatmapDays = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const s of sessions) {
      const k = getDateKey(s.timestamp)
      counts[k] = (counts[k] ?? 0) + s.wordCount
    }
    const today = new Date()
    const days: Array<{ key: string; words: number; level: number }> = []
    for (let i = 111; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(today.getDate() - i)
      const key = getDateKey(d.getTime())
      const words = counts[key] ?? 0
      const level = words === 0 ? 0 : words < 40 ? 1 : words < 120 ? 2 : words < 300 ? 3 : 4
      days.push({ key, words, level })
    }
    return days
  }, [sessions])

  const recent20 = useMemo(() => [...sessions].slice(0, 20).reverse(), [sessions])

  const renderTrendChart = () => {
    if (recent20.length < 2) {
      return (
        <div className="flex h-44 items-center justify-center text-xs text-gray-400">
          完成 2 次以上英文段落练习后自动绘制 WPM 与正确率趋势曲线
        </div>
      )
    }
    const w = 640
    const h = 160
    const padX = 24
    const padY = 18
    const maxWpm = Math.max(...recent20.map((s) => s.wpm), 40)

    const wpmPts = recent20.map((s, i) => ({
      x: padX + (i / (recent20.length - 1)) * (w - padX * 2),
      y: h - padY - (s.wpm / maxWpm) * (h - padY * 2),
      val: s.wpm,
    }))

    const accPts = recent20.map((s, i) => ({
      x: padX + (i / (recent20.length - 1)) * (w - padX * 2),
      y: h - padY - (s.accuracy / 100) * (h - padY * 2),
      val: s.accuracy,
    }))

    const wpmPath = wpmPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    const accPath = accPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="h-44 w-full overflow-visible">
        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = h - padY - ratio * (h - padY * 2)
          return (
            <line
              key={ratio}
              x1={padX}
              y1={y}
              x2={w - padX}
              y2={y}
              stroke="currentColor"
              className="text-gray-100 dark:text-gray-700"
              strokeDasharray="4 4"
            />
          )
        })}
        <path
          d={accPath}
          fill="none"
          stroke="#10B981"
          strokeWidth="2"
          strokeDasharray="5 4"
          strokeLinecap="round"
        />
        <path
          d={wpmPath}
          fill="none"
          stroke="#6366F1"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {wpmPts.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r="3.2" fill="#6366F1" />
        ))}
      </svg>
    )
  }

  const heatColor = (level: number) => {
    if (level === 0) return 'bg-gray-100 dark:bg-gray-700/60'
    if (level === 1) return 'bg-indigo-200 dark:bg-indigo-900/70'
    if (level === 2) return 'bg-indigo-300 dark:bg-indigo-700/80'
    if (level === 3) return 'bg-indigo-400 dark:bg-indigo-500'
    return 'bg-indigo-600 dark:bg-indigo-400'
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-8 sm:px-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">数据统计</h1>
          <p className="mt-1 text-xs text-gray-400">追踪你的英文打字速度（WPM）、准确率与每日坚持</p>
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

      {sessions.length === 0 ? (
        <div className="qwerty-card flex flex-1 flex-col items-center justify-center rounded-2xl bg-white py-24 text-center dark:bg-gray-800">
          <Activity className="mb-3 h-10 w-10 text-indigo-300 dark:text-indigo-500/50" />
          <p className="text-base font-medium text-gray-500 dark:text-gray-300">暂无练习数据</p>
          <p className="mt-1.5 text-xs text-gray-400">完成任意一段英文文章跟打后，这里会呈现你的 WPM 趋势与练习热力图</p>
        </div>
      ) : (
        <div className="space-y-6 pb-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              {
                icon: <Type className="h-4 w-4 text-indigo-500" />,
                label: '累计跟打英文词数',
                value: stats.totalWords.toLocaleString(),
              },
              {
                icon: <Clock className="h-4 w-4 text-sky-500" />,
                label: '累计专注时长',
                value: formatDuration(stats.totalSeconds),
              },
              {
                icon: <Target className="h-4 w-4 text-emerald-500" />,
                label: '平均正确率',
                value: `${stats.avgAccuracy}%`,
              },
              {
                icon: <Flame className="h-4 w-4 text-amber-500" />,
                label: '连续打卡天数',
                value: `${stats.streakDays} 天`,
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="qwerty-card rounded-2xl bg-white p-5 dark:bg-gray-800"
              >
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  {kpi.icon}
                  <span>{kpi.label}</span>
                </div>
                <div className="mt-2.5 font-mono text-2xl font-bold tabular-nums text-gray-800 dark:text-gray-100">
                  {kpi.value}
                </div>
              </div>
            ))}
          </div>

          <div className="qwerty-card rounded-2xl bg-white p-6 dark:bg-gray-800">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-700 dark:text-gray-200">
                近 16 周练习热力图
              </h2>
              <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                <span>少</span>
                {[0, 1, 2, 3, 4].map((lv) => (
                  <span key={lv} className={`h-3 w-3 rounded-[3px] ${heatColor(lv)}`} />
                ))}
                <span>多</span>
              </div>
            </div>
            <div className="grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto pb-1">
              {heatmapDays.map((d) => (
                <div
                  key={d.key}
                  title={`${d.key}：输入 ${d.words} words`}
                  className={`h-3.5 w-3.5 rounded-[3px] transition-transform hover:scale-125 ${heatColor(d.level)}`}
                />
              ))}
            </div>
          </div>

          <div className="qwerty-card rounded-2xl bg-white p-6 dark:bg-gray-800">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-gray-700 dark:text-gray-200">
                近期 WPM 与正确率趋势（最近 {recent20.length} 次）
              </h2>
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-4 rounded-full bg-indigo-500" />
                  WPM（峰值 {stats.bestWpm}）
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-0.5 w-4 border-t-2 border-dashed border-emerald-500" />
                  正确率 (%)
                </span>
              </div>
            </div>
            {renderTrendChart()}
          </div>

          <div className="qwerty-card rounded-2xl bg-white p-6 dark:bg-gray-800">
            <h2 className="mb-4 text-sm font-bold text-gray-700 dark:text-gray-200">最近练习记录</h2>
            <div className="divide-y divide-gray-100 dark:divide-gray-700/70">
              {sessions.slice(0, 12).map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-gray-700 dark:text-gray-200">
                      {s.articleTitle}
                    </span>
                    <span className="ml-2 text-xs text-gray-400">
                      Paragraph {s.paragraphIndex + 1}/{s.paragraphCount}
                    </span>
                  </div>
                  <div className="flex items-center gap-5 font-mono text-xs tabular-nums">
                    <span className="font-semibold text-indigo-500">{s.wpm} WPM</span>
                    <span className="text-emerald-600 dark:text-emerald-400">{s.accuracy}%</span>
                    <span className="text-gray-400">{formatDuration(s.durationSec)}</span>
                    <span className="hidden text-gray-400 sm:inline">
                      {new Date(s.timestamp).toLocaleString('zh-CN', {
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

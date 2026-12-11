import React from 'react'
import { X } from 'lucide-react'

interface FingerGuideModalProps {
  isOpen: boolean
  onClose: () => void
}

type FingerKey = 'lp' | 'lr' | 'lm' | 'li' | 'ri' | 'rm' | 'rr' | 'rp' | 'th'

const FINGER_COLORS: Record<FingerKey, { bg: string; label: string }> = {
  lp: { bg: 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30', label: '左小指' },
  lr: { bg: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30', label: '左无名指' },
  lm: { bg: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30', label: '左中指' },
  li: { bg: 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/30', label: '左食指' },
  ri: { bg: 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30', label: '右食指' },
  rm: { bg: 'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-500/20 dark:text-violet-300 dark:border-violet-500/30', label: '右中指' },
  rr: { bg: 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-500/20 dark:text-fuchsia-300 dark:border-fuchsia-500/30', label: '右无名指' },
  rp: { bg: 'bg-pink-100 text-pink-700 border-pink-200 dark:bg-pink-500/20 dark:text-pink-300 dark:border-pink-500/30', label: '右小指' },
  th: { bg: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600', label: '拇指' },
}

const ROWS: Array<Array<{ key: string; finger: FingerKey; wide?: string; bump?: boolean }>> = [
  [
    { key: '`', finger: 'lp' },
    { key: '1', finger: 'lp' },
    { key: '2', finger: 'lr' },
    { key: '3', finger: 'lm' },
    { key: '4', finger: 'li' },
    { key: '5', finger: 'li' },
    { key: '6', finger: 'ri' },
    { key: '7', finger: 'ri' },
    { key: '8', finger: 'rm' },
    { key: '9', finger: 'rr' },
    { key: '0', finger: 'rp' },
    { key: '-', finger: 'rp' },
    { key: '=', finger: 'rp' },
    { key: '⌫', finger: 'rp', wide: 'w-14' },
  ],
  [
    { key: 'Tab', finger: 'lp', wide: 'w-14' },
    { key: 'Q', finger: 'lp' },
    { key: 'W', finger: 'lr' },
    { key: 'E', finger: 'lm' },
    { key: 'R', finger: 'li' },
    { key: 'T', finger: 'li' },
    { key: 'Y', finger: 'ri' },
    { key: 'U', finger: 'ri' },
    { key: 'I', finger: 'rm' },
    { key: 'O', finger: 'rr' },
    { key: 'P', finger: 'rp' },
    { key: '[', finger: 'rp' },
    { key: ']', finger: 'rp' },
    { key: '\\', finger: 'rp' },
  ],
  [
    { key: 'Caps', finger: 'lp', wide: 'w-16' },
    { key: 'A', finger: 'lp' },
    { key: 'S', finger: 'lr' },
    { key: 'D', finger: 'lm' },
    { key: 'F', finger: 'li', bump: true },
    { key: 'G', finger: 'li' },
    { key: 'H', finger: 'ri' },
    { key: 'J', finger: 'ri', bump: true },
    { key: 'K', finger: 'rm' },
    { key: 'L', finger: 'rr' },
    { key: ';', finger: 'rp' },
    { key: "'", finger: 'rp' },
    { key: 'Enter', finger: 'rp', wide: 'w-16' },
  ],
  [
    { key: 'Shift', finger: 'lp', wide: 'w-20' },
    { key: 'Z', finger: 'lp' },
    { key: 'X', finger: 'lr' },
    { key: 'C', finger: 'lm' },
    { key: 'V', finger: 'li' },
    { key: 'B', finger: 'li' },
    { key: 'N', finger: 'ri' },
    { key: 'M', finger: 'ri' },
    { key: ',', finger: 'rm' },
    { key: '.', finger: 'rr' },
    { key: '/', finger: 'rp' },
    { key: 'Shift', finger: 'rp', wide: 'w-20' },
  ],
]

export const FingerGuideModal: React.FC<FingerGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm dark:bg-black/60"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="推荐打字指法图示"
        onClick={(e) => e.stopPropagation()}
        className="qwerty-card animate-soft-in w-full max-w-3xl rounded-2xl bg-white p-6 dark:bg-gray-800"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">推荐打字指法图示</h2>
            <p className="mt-0.5 text-xs text-gray-400">
              左右食指轻放于带凸点的 <strong className="text-indigo-500">F</strong> 与{' '}
              <strong className="text-indigo-500">J</strong> 基准键位，其余手指自然归位
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Keyboard Layout */}
        <div className="space-y-1.5 overflow-x-auto pb-2">
          {ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex justify-center gap-1.5">
              {row.map((cell, cIdx) => (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className={`relative flex h-11 items-center justify-center rounded-lg border font-mono text-xs font-semibold shadow-2xs ${
                    cell.wide ?? 'w-11'
                  } ${FINGER_COLORS[cell.finger].bg}`}
                >
                  <span>{cell.key}</span>
                  {cell.bump && (
                    <span className="absolute bottom-1.5 h-0.5 w-3 rounded-full bg-current opacity-80" />
                  )}
                </div>
              ))}
            </div>
          ))}
          <div className="flex justify-center pt-0.5">
            <div
              className={`flex h-10 w-64 items-center justify-center rounded-lg border text-xs font-semibold ${FINGER_COLORS.th.bg}`}
            >
              Space · 双手拇指
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 border-t border-gray-100 pt-4 dark:border-gray-700">
          {(Object.keys(FINGER_COLORS) as FingerKey[]).map((fk) => (
            <span
              key={fk}
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${FINGER_COLORS[fk].bg}`}
            >
              {FINGER_COLORS[fk].label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

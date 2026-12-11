import React from 'react'
import { formatDuration } from '../utils/typing'

interface StatusBarProps {
  elapsedSec: number
  totalInputs: number
  wpm: number
  correctInputs: number
  accuracy: number
  isActive: boolean
}

export const StatusBar: React.FC<StatusBarProps> = ({
  elapsedSec,
  totalInputs,
  wpm,
  correctInputs,
  accuracy,
  isActive,
}) => {
  const items = [
    { value: formatDuration(elapsedSec), label: '时间' },
    { value: String(totalInputs), label: '输入数' },
    { value: String(wpm), label: 'WPM', highlight: true },
    { value: String(correctInputs), label: '正确数' },
    { value: `${accuracy}%`, label: '正确率' },
  ]

  return (
    <section
      aria-label="实时练习数据"
      className={`qwerty-card mx-auto w-full max-w-2xl rounded-2xl bg-white/92 px-3 py-3.5 backdrop-blur-sm transition-all duration-300 dark:bg-gray-800/92 sm:px-5 sm:py-4 ${
        isActive ? 'opacity-70 hover:opacity-100' : 'opacity-85 hover:opacity-100'
      }`}
    >
      <div className="grid grid-cols-5 divide-x divide-gray-100 dark:divide-gray-700/80">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col items-center justify-center px-1">
            <span
              className={`font-mono text-base font-bold tabular-nums sm:text-lg ${
                item.highlight
                  ? 'text-indigo-500 dark:text-indigo-400'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              {item.value}
            </span>
            <span className="mt-0.5 text-[11px] text-gray-400 dark:text-gray-400">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

import React from 'react'

export const Footer: React.FC = () => {
  return (
    <footer className="mt-4 mb-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-4 text-xs text-gray-400 dark:text-gray-500">
      <div className="hidden items-center gap-3 sm:flex">
        <span>
          <kbd className="rounded bg-gray-200/70 px-1.5 py-0.5 font-mono text-[11px] text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            Esc
          </kbd>{' '}
          暂停
        </span>
        <span>
          <kbd className="rounded bg-gray-200/70 px-1.5 py-0.5 font-mono text-[11px] text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            Tab
          </kbd>{' '}
          默写提示
        </span>
        <span>
          <kbd className="rounded bg-gray-200/70 px-1.5 py-0.5 font-mono text-[11px] text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            Ctrl+V
          </kbd>{' '}
          默写
        </span>
        <span>
          <kbd className="rounded bg-gray-200/70 px-1.5 py-0.5 font-mono text-[11px] text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            Ctrl+Shift+V
          </kbd>{' '}
          全文译文
        </span>
        <span>
          <kbd className="rounded bg-gray-200/70 px-1.5 py-0.5 font-mono text-[11px] text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            Ctrl+J
          </kbd>{' '}
          朗读
        </span>
      </div>
      <span className="hidden text-gray-300 dark:text-gray-700 sm:inline">·</span>
      <span>@ Qwerty Prose · 沉浸式英文文章跟打</span>
      <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] text-indigo-400 dark:bg-gray-800 dark:text-indigo-400/80">
        English Edition
      </span>
    </footer>
  )
}

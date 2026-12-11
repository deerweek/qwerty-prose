import React, { useEffect, useRef, useState } from 'react'
import {
  AlignLeft,
  BookMarked,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Focus,
  Keyboard,
  Languages,
  Moon,
  PieChart,
  RotateCcw,
  Settings as SettingsIcon,
  ShieldCheck,
  Sun,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react'
import type {
  AccentType,
  Article,
  ArticleParagraph,
  BookChapter,
  KeySoundProfile,
  Settings,
  SpotlightColor,
  TextScope,
} from '../types'
import type { TypingStatus } from '../hooks/useTypingEngine'
import { soundEngine, speakEnglish } from '../utils/sound'
import { countEnglishWords } from '../utils/typing'
import { Logo } from './Logo'

interface HeaderProps {
  article: Article
  paragraphs: ArticleParagraph[]
  chapters: BookChapter[]
  scope: TextScope
  paragraphIndex: number
  completedParagraphs: number[]
  settings: Settings
  status: TypingStatus
  errorBookCount: number
  onUpdateSettings: (patch: Partial<Settings>) => void
  onSelectParagraph: (index: number) => void
  onSwitchScope: (scope: TextScope) => void
  onOpenGallery: () => void
  onOpenAnalytics: () => void
  onOpenErrorBook: () => void
  onOpenFingerGuide: () => void
  onOpenSettings: () => void
  onSpeakParagraph: () => void
  onStartOrPause: () => void
  onRestart: () => void
  onLogoClick: () => void
}

const SOUND_PROFILES: Array<{ id: KeySoundProfile; label: string }> = [
  { id: 'thock', label: '麻将红轴' },
  { id: 'clicky', label: '清脆青轴' },
  { id: 'typewriter', label: '复古打字机' },
  { id: 'topre', label: '柔和静电容' },
]

const SPOTLIGHT_SWATCHES: Array<{ id: SpotlightColor; label: string; dot: string }> = [
  { id: 'indigo', label: '靛蓝', dot: 'bg-indigo-500' },
  { id: 'amber', label: '琥珀金', dot: 'bg-amber-500' },
  { id: 'emerald', label: '翡翠绿', dot: 'bg-emerald-500' },
  { id: 'rose', label: '珊瑚玫', dot: 'bg-rose-500' },
]

export const Header: React.FC<HeaderProps> = ({
  article,
  paragraphs,
  chapters,
  scope,
  paragraphIndex,
  completedParagraphs,
  settings,
  status,
  errorBookCount,
  onUpdateSettings,
  onSelectParagraph,
  onSwitchScope,
  onOpenGallery,
  onOpenAnalytics,
  onOpenErrorBook,
  onOpenFingerGuide,
  onOpenSettings,
  onSpeakParagraph,
  onStartOrPause,
  onRestart,
  onLogoClick,
}) => {
  const [openMenu, setOpenMenu] = useState<
    'paragraph' | 'accent' | 'sound' | 'mode' | 'effect' | null
  >(null)
  const [chapterQuery, setChapterQuery] = useState('')
  const toolbarRef = useRef<HTMLDivElement>(null)

  const currentPara = paragraphs[paragraphIndex]
  const activeChapterIndex = currentPara?.chapterIndex ?? 0
  const hasMultipleChapters = chapters.length > 1

  const filteredChapters = chapterQuery.trim()
    ? chapters.filter((c) => c.title.toLowerCase().includes(chapterQuery.trim().toLowerCase()))
    : chapters

  // Show only the active chapter's paragraphs (prevents rendering 3,963 buttons in dropdown!)
  const visibleParagraphSlice = hasMultipleChapters
    ? paragraphs.slice(
        chapters[activeChapterIndex]?.startParagraph ?? 0,
        (chapters[activeChapterIndex]?.startParagraph ?? 0) +
          (chapters[activeChapterIndex]?.paragraphCount ?? 40),
      )
    : paragraphs
  const sliceOffset = hasMultipleChapters
    ? (chapters[activeChapterIndex]?.startParagraph ?? 0)
    : 0

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const isTyping = status === 'typing'

  const handleAccentSwitch = (accent: AccentType) => {
    onUpdateSettings({ accent })
    speakEnglish(accent === 'en-US' ? 'American English' : 'British English', accent, {
      rate: settings.ttsRate,
      volume: settings.ttsVolume,
    })
  }

  return (
    <header className="container z-30 mx-auto w-full max-w-7xl px-4 py-5 sm:px-8 lg:py-6">
      <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
        <Logo onClick={onLogoClick} />

        {/* Signature Qwerty Learner floating toolbar card */}
        <nav
          ref={toolbarRef}
          aria-label="主工具栏"
          className="qwerty-card flex flex-wrap items-center justify-center gap-1 rounded-2xl bg-white px-3 py-2.5 transition-colors duration-300 dark:bg-gray-800 sm:gap-1.5 sm:px-3.5 lg:flex-nowrap"
        >
          {/* Article Selector (opens English Article Gallery) */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null)
              onOpenGallery()
            }}
            title="切换英文文章库或导入自定义文章"
            className="max-w-[140px] truncate whitespace-nowrap rounded-lg px-2 py-1 text-[14px] font-medium text-gray-700 transition-colors hover:bg-indigo-400 hover:text-white dark:text-gray-200 dark:hover:bg-indigo-500 sm:max-w-[165px]"
          >
            {article.title}
          </button>

          {/* Chapter / Paragraph Selector Popover */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setChapterQuery('')
                setOpenMenu((m) => (m === 'paragraph' ? null : 'paragraph'))
              }}
              className="flex max-w-[130px] items-center gap-0.5 whitespace-nowrap rounded-lg px-2 py-1 text-[14px] font-medium text-gray-700 transition-colors hover:bg-indigo-400 hover:text-white dark:text-gray-200 dark:hover:bg-indigo-500"
            >
              <span className="truncate">
                {hasMultipleChapters && currentPara?.chapterTitle
                  ? currentPara.chapterTitle.split('·')[0].trim()
                  : `第 ${paragraphIndex + 1} 段`}
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" />
            </button>

            {openMenu === 'paragraph' && (
              <div className="qwerty-card animate-soft-in absolute left-0 top-full z-40 mt-2.5 w-80 overflow-hidden rounded-xl bg-white p-2.5 dark:bg-gray-800">
                {article.fullTextSource && (
                  <div className="mb-2 grid grid-cols-2 gap-1 rounded-lg bg-gray-100 p-0.5 text-xs dark:bg-gray-900/70">
                    <button
                      type="button"
                      onClick={() => onSwitchScope('highlights')}
                      className={`rounded-md py-1 font-medium transition-colors ${
                        scope === 'highlights'
                          ? 'bg-white text-indigo-600 shadow-2xs dark:bg-gray-700 dark:text-indigo-300'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      精选片段 ({article.paragraphs.length} 段)
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchScope('full')}
                      className={`rounded-md py-1 font-medium transition-colors ${
                        scope === 'full'
                          ? 'bg-white text-emerald-600 shadow-2xs dark:bg-gray-700 dark:text-emerald-300'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      完整全文 ({article.fullTextSource.chapterCount} 章)
                    </button>
                  </div>
                )}

                {hasMultipleChapters ? (
                  <>
                    <input
                      type="text"
                      value={chapterQuery}
                      onChange={(e) => setChapterQuery(e.target.value)}
                      placeholder={`搜索章节（共 ${chapters.length} 章）…`}
                      className="mb-2 w-full rounded-lg border border-gray-200 bg-gray-50/70 px-2.5 py-1.5 text-xs text-gray-700 outline-none focus:border-indigo-400 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                    />
                    <div className="qwerty-scroll max-h-64 space-y-1 overflow-y-auto">
                      {filteredChapters.map((ch) => {
                        const active = ch.index === activeChapterIndex
                        return (
                          <button
                            key={ch.index}
                            type="button"
                            onClick={() => {
                              onSelectParagraph(ch.startParagraph)
                              setOpenMenu(null)
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                              active
                                ? 'bg-indigo-50 font-semibold text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300'
                                : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700/60'
                            }`}
                          >
                            <span className="truncate">{ch.title}</span>
                            <span className="shrink-0 font-mono text-[11px] opacity-60">
                              {ch.paragraphCount} 段
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mb-1.5 flex items-center justify-between px-2 py-1 text-xs font-medium text-gray-400 dark:text-gray-500">
                      <span>共 {paragraphs.length} 段</span>
                      <span>
                        已完成 {completedParagraphs.length}/{paragraphs.length}
                      </span>
                    </div>
                    <div className="qwerty-scroll max-h-72 space-y-1 overflow-y-auto">
                      {visibleParagraphSlice.map((para, localIdx) => {
                        const idx = sliceOffset + localIdx
                        const active = idx === paragraphIndex
                        const done = completedParagraphs.includes(idx)
                        return (
                          <button
                            key={para.id}
                            type="button"
                            onClick={() => {
                              onSelectParagraph(idx)
                              setOpenMenu(null)
                            }}
                            className={`flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                              active
                                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300'
                                : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700/60'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                                done
                                  ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'
                                  : active
                                    ? 'bg-indigo-500 text-white'
                                    : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                              }`}
                            >
                              {done ? <Check className="h-3 w-3" /> : idx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-medium">Paragraph {idx + 1}</span>
                                <span className="text-xs opacity-60">
                                  {countEnglishWords(para.text)} words
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-xs text-gray-400 dark:text-gray-400">
                                {para.text}
                              </p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* US / UK Accent & Pronunciation Popover (Signature Qwerty Learner `美音` button!) */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'accent' ? null : 'accent'))}
              title="口音与朗读设置（Ctrl + J 朗读整段）"
              className="whitespace-nowrap rounded-lg px-2 py-1 text-[14px] font-medium text-gray-700 transition-colors hover:bg-indigo-400 hover:text-white dark:text-gray-200 dark:hover:bg-indigo-500"
            >
              {settings.accent === 'en-US' ? '美音' : '英音'}
            </button>

            {openMenu === 'accent' && (
              <div className="qwerty-card animate-soft-in absolute right-0 top-full z-40 mt-2.5 w-68 rounded-xl bg-white p-4 dark:bg-gray-800 sm:left-0 sm:right-auto">
                <div className="space-y-3.5 text-sm">
                  <div>
                    <div className="mb-1.5 text-xs font-medium text-gray-400">英语发音口音</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: 'en-US', label: '美音 (US)' },
                          { id: 'en-GB', label: '英音 (UK)' },
                        ] as Array<{ id: AccentType; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleAccentSwitch(opt.id)}
                          className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                            settings.accent === opt.id
                              ? 'bg-indigo-500 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 dark:text-gray-200">打完单词即时发音</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.wordPronounceOnFinish}
                      onClick={() =>
                        onUpdateSettings({
                          wordPronounceOnFinish: !settings.wordPronounceOnFinish,
                        })
                      }
                      className={`relative h-5 w-9 rounded-full transition-colors ${
                        settings.wordPronounceOnFinish
                          ? 'bg-indigo-500'
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`block h-4 w-4 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
                          settings.wordPronounceOnFinish ? 'translate-x-4.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 dark:text-gray-200">切段自动朗读</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.ttsAutoRead}
                      onClick={() => onUpdateSettings({ ttsAutoRead: !settings.ttsAutoRead })}
                      className={`relative h-5 w-9 rounded-full transition-colors ${
                        settings.ttsAutoRead ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`block h-4 w-4 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
                          settings.ttsAutoRead ? 'translate-x-4.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>朗读语速</span>
                      <span className="font-mono font-medium text-indigo-500">
                        {settings.ttsRate.toFixed(2)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={1.4}
                      step={0.05}
                      value={settings.ttsRate}
                      onChange={(e) => onUpdateSettings({ ttsRate: Number(e.target.value) })}
                      className="qwerty-range w-full"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSpeakParagraph()
                      setOpenMenu(null)
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-50 py-2 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-300 dark:hover:bg-indigo-500/30"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>朗读整段原文 (Ctrl + J)</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mx-0.5 hidden h-5 w-px bg-gray-200 dark:bg-gray-700 sm:block" />

          {/* 9+ Crisp Indigo Icon Buttons */}
          <div className="flex shrink-0 items-center gap-0.5">
            {/* 1. Sound Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'sound' ? null : 'sound'))}
                title="按键音与音效设置"
                className={`rounded-lg p-1.5 transition-colors hover:bg-indigo-400 hover:text-white ${
                  settings.keySoundEnabled || settings.effectSoundEnabled
                    ? 'text-indigo-500 dark:text-indigo-400'
                    : 'text-gray-400 dark:text-gray-500'
                }`}
              >
                {settings.keySoundEnabled ? (
                  <Volume2 className="h-[18px] w-[18px]" />
                ) : (
                  <VolumeX className="h-[18px] w-[18px]" />
                )}
              </button>

              {openMenu === 'sound' && (
                <div className="qwerty-card animate-soft-in absolute right-0 top-full z-40 mt-2.5 w-64 rounded-xl bg-white p-4 dark:bg-gray-800">
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700 dark:text-gray-200">开关按键音</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.keySoundEnabled}
                        onClick={() =>
                          onUpdateSettings({ keySoundEnabled: !settings.keySoundEnabled })
                        }
                        className={`relative h-5 w-9 rounded-full transition-colors ${
                          settings.keySoundEnabled ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                      >
                        <span
                          className={`block h-4 w-4 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
                            settings.keySoundEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>

                    {settings.keySoundEnabled && (
                      <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                        {SOUND_PROFILES.map((item) => {
                          const active = settings.keySoundProfile === item.id
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                onUpdateSettings({ keySoundProfile: item.id })
                                soundEngine.playKey(item.id, settings.keySoundVolume)
                              }}
                              className={`rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
                                active
                                  ? 'bg-indigo-500 text-white'
                                  : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                              }`}
                            >
                              {item.label}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t border-gray-100 pt-2.5 dark:border-gray-700">
                      <span className="text-gray-700 dark:text-gray-200">开关效果音</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.effectSoundEnabled}
                        onClick={() =>
                          onUpdateSettings({ effectSoundEnabled: !settings.effectSoundEnabled })
                        }
                        className={`relative h-5 w-9 rounded-full transition-colors ${
                          settings.effectSoundEnabled
                            ? 'bg-indigo-500'
                            : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                      >
                        <span
                          className={`block h-4 w-4 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
                            settings.effectSoundEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 1.5. Auto-Case Quick Toggle (Aa) */}
            <button
              type="button"
              onClick={() => onUpdateSettings({ autoCase: !settings.autoCase })}
              title={
                settings.autoCase
                  ? '自动大小写：已开启（免按 Shift，自动匹配原文大小写）'
                  : '自动大小写：已关闭（严格区分大小写）'
              }
              className={`rounded-lg px-1.5 py-1 font-mono text-[13px] font-bold leading-none transition-colors hover:bg-indigo-400 hover:text-white ${
                settings.autoCase
                  ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/25 dark:text-indigo-300'
                  : 'text-gray-400 dark:text-gray-500'
              }`}
            >
              Aa
            </button>

            {/* 1.6. Display Effect & Spotlight Accent Popover (Typewriter vs Classic) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'effect' ? null : 'effect'))}
                title={
                  settings.displayEffect === 'typewriter'
                    ? '打击效果：打字机聚焦（点击切换或调色）'
                    : '打击效果：经典段落（点击切换为打字机）'
                }
                className={`rounded-lg p-1.5 transition-colors hover:bg-indigo-400 hover:text-white ${
                  settings.displayEffect === 'typewriter'
                    ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/25 dark:text-indigo-300'
                    : 'text-indigo-500 dark:text-indigo-400'
                }`}
              >
                {settings.displayEffect === 'typewriter' ? (
                  <Focus className="h-[18px] w-[18px]" />
                ) : (
                  <AlignLeft className="h-[18px] w-[18px]" />
                )}
              </button>

              {openMenu === 'effect' && (
                <div className="qwerty-card animate-soft-in absolute right-0 top-full z-40 mt-2.5 w-64 rounded-xl bg-white p-3 dark:bg-gray-800">
                  <div className="mb-2 px-1 text-xs font-medium text-gray-400">打击视觉效果</div>
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ displayEffect: 'typewriter' })}
                      className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                        settings.displayEffect === 'typewriter'
                          ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300'
                          : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700/60'
                      }`}
                    >
                      <Focus className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <div className="text-xs font-semibold">机械打字机聚焦（整词）</div>
                        <div className="mt-0.5 text-[11px] text-gray-400">
                          当前整个单词居中放大高亮，前后单词渐淡滑移
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ displayEffect: 'classic' })}
                      className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                        settings.displayEffect === 'classic'
                          ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300'
                          : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700/60'
                      }`}
                    >
                      <AlignLeft className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <div className="text-xs font-semibold">经典段落平铺</div>
                        <div className="mt-0.5 text-[11px] text-gray-400">
                          整段多行阅读视角，已打单词变绿推进
                        </div>
                      </div>
                    </button>
                  </div>

                  {settings.displayEffect === 'typewriter' && (
                    <div className="mt-3 border-t border-gray-100 pt-2.5 dark:border-gray-700">
                      <div className="mb-2 px-1 text-[11px] font-medium text-gray-400">
                        打字机焦点强调色
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {SPOTLIGHT_SWATCHES.map((sw) => {
                          const active = settings.spotlightColor === sw.id
                          return (
                            <button
                              key={sw.id}
                              type="button"
                              onClick={() => onUpdateSettings({ spotlightColor: sw.id })}
                              className={`flex flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] transition-colors ${
                                active
                                  ? 'bg-gray-100 font-semibold text-gray-800 dark:bg-gray-700 dark:text-gray-100'
                                  : 'text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-700/50'
                              }`}
                            >
                              <span
                                className={`h-3.5 w-3.5 rounded-full ${sw.dot} ${
                                  active ? 'ring-2 ring-offset-2 ring-indigo-400 dark:ring-offset-gray-800' : ''
                                }`}
                              />
                              <span>{sw.label}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 2. Typing Mode Popover (Strict vs Flow + Strict Sub-Strategy) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'mode' ? null : 'mode'))}
                title={
                  settings.typingMode === 'strict'
                    ? settings.strictErrorStrategy === 'reset-word'
                      ? '当前：严格纠错 · 错词重打（错键重置本词从头敲）'
                      : '当前：严格纠错 · 原地改错（错键卡停并震动）'
                    : '当前：自由流式模式（可 Backspace 回退）'
                }
                className="rounded-lg p-1.5 text-indigo-500 transition-colors hover:bg-indigo-400 hover:text-white dark:text-indigo-400"
              >
                {settings.typingMode === 'strict' ? (
                  <ShieldCheck className="h-[18px] w-[18px]" />
                ) : (
                  <Waves className="h-[18px] w-[18px]" />
                )}
              </button>

              {openMenu === 'mode' && (
                <div className="qwerty-card animate-soft-in absolute right-0 top-full z-40 mt-2.5 w-72 rounded-xl bg-white p-2.5 dark:bg-gray-800">
                  <div className="mb-1.5 px-2 text-xs font-medium text-gray-400">跟打纠错模式</div>
                  <div
                    className={`mb-1.5 rounded-xl p-2 transition-colors ${
                      settings.typingMode === 'strict'
                        ? 'bg-indigo-50/85 ring-1 ring-indigo-200/80 dark:bg-indigo-500/15 dark:ring-indigo-500/30'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-700/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ typingMode: 'strict' })}
                      className="flex w-full flex-col text-left"
                    >
                      <span
                        className={`text-sm font-medium ${
                          settings.typingMode === 'strict'
                            ? 'text-indigo-600 dark:text-indigo-300'
                            : 'text-gray-700 dark:text-gray-200'
                        }`}
                      >
                        严格纠错（Qwerty 风格）
                      </span>
                      <span className="mt-0.5 text-xs text-gray-400">
                        错字母即停并轻震提醒，绝不串行，可选错词重打
                      </span>
                    </button>

                    {/* Nested Strict Strategy Switcher */}
                    <div className="mt-2 grid grid-cols-2 gap-1.5 border-t border-indigo-100/90 pt-2 dark:border-indigo-500/20">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSettings({
                            typingMode: 'strict',
                            strictErrorStrategy: 'retry-char',
                          })
                          setOpenMenu(null)
                        }}
                        className={`rounded-lg px-2 py-1.5 text-left transition-all ${
                          settings.typingMode === 'strict' &&
                          settings.strictErrorStrategy === 'retry-char'
                            ? 'bg-indigo-500 text-white shadow-xs'
                            : 'bg-white/90 text-gray-600 hover:bg-indigo-100/70 dark:bg-gray-800/80 dark:text-gray-300 dark:hover:bg-gray-700'
                        }`}
                      >
                        <div className="text-[11px] font-semibold">原地改错</div>
                        <div
                          className={`mt-0.5 text-[10px] ${
                            settings.typingMode === 'strict' &&
                            settings.strictErrorStrategy === 'retry-char'
                              ? 'text-indigo-100'
                              : 'text-gray-400'
                          }`}
                        >
                          按对当前字母继续
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSettings({
                            typingMode: 'strict',
                            strictErrorStrategy: 'reset-word',
                          })
                          setOpenMenu(null)
                        }}
                        className={`rounded-lg px-2 py-1.5 text-left transition-all ${
                          settings.typingMode === 'strict' &&
                          settings.strictErrorStrategy === 'reset-word'
                            ? 'bg-indigo-500 text-white shadow-xs'
                            : 'bg-white/90 text-gray-600 hover:bg-indigo-100/70 dark:bg-gray-800/80 dark:text-gray-300 dark:hover:bg-gray-700'
                        }`}
                      >
                        <div className="text-[11px] font-semibold">错词重打</div>
                        <div
                          className={`mt-0.5 text-[10px] ${
                            settings.typingMode === 'strict' &&
                            settings.strictErrorStrategy === 'reset-word'
                              ? 'text-indigo-100'
                              : 'text-gray-400'
                          }`}
                        >
                          字母错重打，标点原地改
                        </div>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSettings({ typingMode: 'flow' })
                      setOpenMenu(null)
                    }}
                    className={`flex w-full flex-col rounded-xl px-2.5 py-2 text-left transition-colors ${
                      settings.typingMode === 'flow'
                        ? 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-500/30'
                        : 'text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-700/60'
                    }`}
                  >
                    <span className="text-sm font-medium">自由流式（Monkeytype 风格）</span>
                    <span className="mt-0.5 text-xs text-gray-400">
                      连续推进标红错字，随时按 Backspace 修正
                    </span>
                  </button>

                  {/* Punctuation Typing Toggle */}
                  <div className="mt-2 flex items-center justify-between gap-2.5 border-t border-gray-100 px-2 pt-2.5 dark:border-gray-700">
                    <div>
                      <div className="text-xs font-medium text-gray-700 dark:text-gray-200">
                        敲击标点符号
                      </div>
                      <div className="mt-0.5 text-[10px] leading-snug text-gray-400">
                        {settings.includePunctuation
                          ? '已开启（错打标点仅原地改错，不重置整词）'
                          : '已关闭（自动跳过逗号、句号、引号等标点）'}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-label="是否敲击标点符号"
                      aria-checked={settings.includePunctuation}
                      onClick={() =>
                        onUpdateSettings({ includePunctuation: !settings.includePunctuation })
                      }
                      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                        settings.includePunctuation
                          ? 'bg-indigo-500'
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`block h-4 w-4 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
                          settings.includePunctuation ? 'translate-x-4.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Dictation / Blind Mode */}
            <button
              type="button"
              onClick={() => onUpdateSettings({ dictationMode: !settings.dictationMode })}
              title="开关默写模式（Ctrl + V，看中文默写英文，按住 Tab 偷看）"
              className={`rounded-lg p-1.5 transition-colors hover:bg-indigo-400 hover:text-white ${
                settings.dictationMode
                  ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/25 dark:text-indigo-300'
                  : 'text-gray-400 hover:text-white dark:text-gray-400'
              }`}
            >
              {settings.dictationMode ? (
                <EyeOff className="h-[18px] w-[18px]" />
              ) : (
                <Eye className="h-[18px] w-[18px]" />
              )}
            </button>

            {/* 4. Full Article Bilingual Translation Drawer Toggle */}
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ showTranslationPanel: !settings.showTranslationPanel })
              }
              title="开关右侧全文中英译文抽屉（Ctrl + Shift + V）"
              className={`rounded-lg p-1.5 transition-colors hover:bg-indigo-400 hover:text-white ${
                settings.showTranslationPanel
                  ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/25 dark:text-indigo-300'
                  : 'text-indigo-500 dark:text-indigo-400'
              }`}
            >
              <Languages className="h-[18px] w-[18px]" />
            </button>

            {/* 5. English Error Word Book */}
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null)
                onOpenErrorBook()
              }}
              title="查看英文错词本"
              className="relative rounded-lg p-1.5 text-indigo-500 transition-colors hover:bg-indigo-400 hover:text-white dark:text-indigo-400"
            >
              <BookMarked className="h-[18px] w-[18px]" />
              {errorBookCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                  {errorBookCount > 99 ? '99' : errorBookCount}
                </span>
              )}
            </button>

            {/* 6. Analytics */}
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null)
                onOpenAnalytics()
              }}
              title="查看练习数据统计"
              className="rounded-lg p-1.5 text-indigo-500 transition-colors hover:bg-indigo-400 hover:text-white dark:text-indigo-400"
            >
              <PieChart className="h-[18px] w-[18px]" />
            </button>

            {/* 7. Dark Mode */}
            <button
              type="button"
              onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
              title="开关深色模式"
              className="rounded-lg p-1.5 text-indigo-500 transition-colors hover:bg-indigo-400 hover:text-white dark:text-indigo-400"
            >
              {settings.darkMode ? (
                <Moon className="h-[18px] w-[18px]" />
              ) : (
                <Sun className="h-[18px] w-[18px]" />
              )}
            </button>

            {/* 8. Finger Placement Guide */}
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null)
                onOpenFingerGuide()
              }}
              title="标准打字指法图示"
              className="rounded-lg p-1.5 text-indigo-500 transition-colors hover:bg-indigo-400 hover:text-white dark:text-indigo-400"
            >
              <Keyboard className="h-[18px] w-[18px]" />
            </button>

            {/* 9. Settings Modal */}
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null)
                onOpenSettings()
              }}
              title="打开设置对话框"
              className="rounded-lg p-1.5 text-indigo-500 transition-colors hover:bg-indigo-400 hover:text-white dark:text-indigo-400"
            >
              <SettingsIcon className="h-[18px] w-[18px]" />
            </button>
          </div>

          {/* Primary Start / Pause + Hover Restart */}
          <div className="group relative ml-1">
            <button
              type="button"
              onClick={onStartOrPause}
              className={`w-20 rounded-lg px-4 py-1.5 text-sm font-medium text-white transition-all duration-200 active:scale-95 ${
                isTyping
                  ? 'bg-gray-400 hover:bg-gray-500 dark:bg-gray-600 dark:hover:bg-gray-500'
                  : 'qwerty-btn-primary bg-indigo-500 hover:bg-indigo-600'
              }`}
            >
              {isTyping ? 'Pause' : 'Start'}
            </button>

            {(status === 'typing' || status === 'paused') && (
              <div className="pointer-events-none absolute right-0 top-full pt-1.5 opacity-0 transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100">
                <button
                  type="button"
                  onClick={onRestart}
                  className="qwerty-card flex w-24 items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-medium text-gray-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restart</span>
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

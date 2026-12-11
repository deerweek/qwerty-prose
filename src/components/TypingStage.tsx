import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { AlignLeft, ArrowRight, BookOpen, Focus, Languages, Loader2, RotateCcw, Sparkles, Volume2 } from 'lucide-react'
import type { Article, ArticleParagraph, DisplayEffect, Settings, TextScope } from '../types'
import type { CharResult, StrictErrorState, TypingStatus } from '../hooks/useTypingEngine'
import { countEnglishWords, extractWordAt, tokenizeEnglishText } from '../utils/typing'
import { useWordDefinition } from '../utils/dictionaryService'
import { TypewriterRibbon } from './TypewriterRibbon'

interface TypingStageProps {
  article: Article
  paragraphs: ArticleParagraph[]
  scope: TextScope
  isLoadingFullText: boolean
  paragraphIndex: number
  settings: Settings
  status: TypingStatus
  cursor: number
  typedChars: Record<number, CharResult>
  strictError: StrictErrorState | null
  isPeeking: boolean
  isModalOpen: boolean
  onFocusStart: () => void
  onSelectParagraph: (index: number) => void
  onSwitchScope: (scope: TextScope) => void
  onSwitchDisplayEffect: (effect: DisplayEffect) => void
  onToggleTranslationPanel: () => void
  onSpeakParagraph: () => void
  onSpeakWord: (word: string) => void
  onRestart: () => void
  onInputText: (text: string) => void
  onBackspace: () => void
  onEnterKey: () => void
  onIdleTriggerKey: (key: string) => boolean
}

const WIDTH_CLASSES: Record<Settings['stageWidth'], string> = {
  narrow: 'max-w-3xl',
  medium: 'max-w-4xl',
  wide: 'max-w-5xl',
}

export const TypingStage: React.FC<TypingStageProps> = ({
  article,
  paragraphs,
  scope,
  isLoadingFullText,
  paragraphIndex,
  settings,
  status,
  cursor,
  typedChars,
  strictError,
  isPeeking,
  isModalOpen,
  onFocusStart,
  onSelectParagraph,
  onSwitchScope,
  onSwitchDisplayEffect,
  onToggleTranslationPanel,
  onSpeakParagraph,
  onSpeakWord,
  onRestart,
  onInputText,
  onBackspace,
  onEnterKey,
  onIdleTriggerKey,
}) => {
  const paragraph = paragraphs[paragraphIndex] ?? paragraphs[0]
  const nextParagraph = paragraphs[paragraphIndex + 1]
  const targetText = paragraph?.text ?? ''

  const tokens = useMemo(() => tokenizeEnglishText(targetText), [targetText])
  const totalWords = useMemo(() => countEnglishWords(targetText), [targetText])
  const completedWords = useMemo(
    () => countEnglishWords(targetText.slice(0, cursor)),
    [targetText, cursor],
  )

  // Current word lookup for Classic Mode live word-gloss bar
  const classicActiveWord = useMemo(() => {
    if (!targetText) return ''
    const safeIdx = Math.min(cursor, targetText.length - 1)
    let w = extractWordAt(targetText, safeIdx)
    if (w === 'Space' && safeIdx > 0) {
      w = extractWordAt(targetText, safeIdx - 1)
    }
    return w
  }, [targetText, cursor])

  const classicActiveDef = useWordDefinition(
    classicActiveWord,
    settings.displayEffect === 'classic' && settings.showWordGloss,
  )

  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const activeCharRef = useRef<HTMLSpanElement>(null)

  const focusInput = () => {
    if (!isModalOpen) {
      inputRef.current?.focus({ preventScroll: true })
    }
  }

  useEffect(() => {
    if (!isModalOpen && status !== 'completed') {
      const id = window.setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true })
      }, 20)
      return () => window.clearTimeout(id)
    }
  }, [isModalOpen, status, article.id, paragraphIndex, settings.displayEffect])

  // Smooth auto-scroll in Classic Prose mode
  useLayoutEffect(() => {
    if (settings.displayEffect !== 'classic') return
    const activeEl = activeCharRef.current
    const containerEl = containerRef.current
    if (!activeEl || !containerEl) return

    const charRect = activeEl.getBoundingClientRect()
    const containerRect = containerEl.getBoundingClientRect()
    const relTop = charRect.top - containerRect.top + containerEl.scrollTop

    const desiredTop = relTop - containerEl.clientHeight * 0.36
    if (
      relTop < containerEl.scrollTop + 28 ||
      relTop + charRect.height > containerEl.scrollTop + containerEl.clientHeight - 36
    ) {
      containerEl.scrollTo({
        top: Math.max(0, desiredTop),
        behavior: 'smooth',
      })
    }
  }, [
    cursor,
    article.id,
    paragraphIndex,
    settings.displayEffect,
    settings.fontSize,
    settings.lineHeight,
    settings.stageWidth,
  ])

  const fontClass =
    article.language === 'code' || settings.fontFamily === 'mono'
      ? 'font-prose-mono'
      : settings.fontFamily === 'serif'
        ? 'font-prose-serif'
        : 'font-prose-sans'

  const progress =
    targetText.length > 0 ? Math.min(100, Math.round((cursor / targetText.length) * 100)) : 0
  const isBlurred = status === 'idle' || status === 'paused'
  const accentTag = settings.accent === 'en-GB' ? 'UK' : 'US'

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (!val) return
    e.target.value = ''
    onInputText(val)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return

    if (status === 'idle' || status === 'paused') {
      const consumed = onIdleTriggerKey(e.key)
      if (consumed) {
        e.preventDefault()
      }
      return
    }

    if (e.key === 'Backspace') {
      e.preventDefault()
      onBackspace()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      onEnterKey()
    } else if (e.key === 'Tab') {
      e.preventDefault()
    }
  }

  const renderCaretClasses = (isError: boolean) => {
    if (isError) {
      return 'bg-rose-100 text-rose-600 border-b-2 border-rose-500 rounded-sm dark:bg-rose-500/25 dark:text-rose-400'
    }
    if (settings.caretStyle === 'block') {
      return 'bg-indigo-500 text-white rounded-sm dark:bg-indigo-500 dark:text-white'
    }
    if (settings.caretStyle === 'bar') {
      return 'border-l-[2.5px] border-indigo-500 bg-indigo-50/70 text-gray-800 dark:bg-indigo-500/15 dark:text-gray-100'
    }
    return 'border-b-2 border-indigo-500 bg-indigo-50/90 text-gray-800 rounded-t-sm dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-gray-100'
  }

  return (
    <div
      className={`mx-auto flex w-full flex-1 flex-col items-center justify-center px-4 sm:px-8 ${WIDTH_CLASSES[settings.stageWidth]}`}
      onClick={() => {
        focusInput()
        if (status === 'idle' || status === 'paused') {
          onFocusStart()
        }
      }}
    >
      {/* Hidden zero-latency English keyboard input */}
      <input
        ref={inputRef}
        type="text"
        aria-label="English typing input"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        className="pointer-events-none fixed left-0 top-0 h-1 w-1 opacity-0"
      />

      {/* Top Meta Row + Full/Highlights Switcher + Display Effect Switcher + Translation Drawer */}
      <div className="mb-3.5 flex w-full flex-wrap items-center justify-between gap-2.5 text-sm">
        <div className="flex min-w-0 items-center gap-2 text-gray-400 dark:text-gray-500">
          <span className="truncate font-medium text-gray-600 dark:text-gray-300">
            {article.title}
            {paragraph?.chapterTitle ? ` · ${paragraph.chapterTitle}` : ` · ${article.author}`}
          </span>
          <span className="shrink-0 whitespace-nowrap rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs font-medium text-indigo-500 dark:bg-indigo-500/15 dark:text-indigo-300">
            {paragraphIndex + 1} / {paragraphs.length}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onSpeakParagraph()
              focusInput()
            }}
            title="朗读整段英文原文 (Ctrl + J)"
            className="shrink-0 rounded-md p-1 text-gray-400 transition-colors hover:bg-indigo-50 hover:text-indigo-500 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-300"
          >
            <Volume2 className="h-4 w-4" />
          </button>
          {cursor > 0 && status === 'typing' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onRestart()
                focusInput()
              }}
              title="重打本段"
              className="shrink-0 rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Full Text vs Highlights 1-click switcher (shown whenever this classic has an unabridged full text!) */}
          {article.fullTextSource && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="inline-flex shrink-0 items-center rounded-xl bg-white/90 p-0.5 shadow-xs ring-1 ring-gray-200/75 dark:bg-gray-800/90 dark:ring-gray-700/80"
            >
              <button
                type="button"
                onClick={() => {
                  onSwitchScope('highlights')
                  focusInput()
                }}
                className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium transition-all ${
                  scope === 'highlights'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-gray-500 hover:text-amber-600 dark:text-gray-400 dark:hover:text-amber-300'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>精选</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSwitchScope('full')
                  focusInput()
                }}
                className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium transition-all ${
                  scope === 'full'
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'text-gray-500 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-300'
                }`}
              >
                {isLoadingFullText ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <BookOpen className="h-3 w-3" />
                )}
                <span>全文</span>
              </button>
            </div>
          )}

          {/* Sleek inline Display Effect segmented pill */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="inline-flex shrink-0 items-center rounded-xl bg-white/90 p-0.5 shadow-xs ring-1 ring-gray-200/75 dark:bg-gray-800/90 dark:ring-gray-700/80"
          >
            <button
              type="button"
              onClick={() => {
                onSwitchDisplayEffect('typewriter')
                focusInput()
              }}
              className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                settings.displayEffect === 'typewriter'
                  ? 'bg-indigo-500 text-white shadow-xs'
                  : 'text-gray-500 hover:text-indigo-500 dark:text-gray-400 dark:hover:text-indigo-300'
              }`}
            >
              <Focus className="h-3 w-3" />
              <span>打字机</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSwitchDisplayEffect('classic')
                focusInput()
              }}
              className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                settings.displayEffect === 'classic'
                  ? 'bg-indigo-500 text-white shadow-xs'
                  : 'text-gray-500 hover:text-indigo-500 dark:text-gray-400 dark:hover:text-indigo-300'
              }`}
            >
              <AlignLeft className="h-3 w-3" />
              <span>经典段落</span>
            </button>
          </div>

          {/* On-demand Full Article Bilingual Translation Drawer trigger */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onToggleTranslationPanel()
              focusInput()
            }}
            title="展开/收起右侧全文译文对照 (Ctrl + Shift + V)"
            className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all ${
              settings.showTranslationPanel
                ? 'bg-indigo-500 text-white shadow-xs'
                : 'bg-white/90 text-gray-500 shadow-xs ring-1 ring-gray-200/75 hover:text-indigo-500 dark:bg-gray-800/90 dark:text-gray-300 dark:ring-gray-700/80 dark:hover:text-indigo-300'
            }`}
          >
            <Languages className="h-3.5 w-3.5" />
            <span>全文译文</span>
          </button>

          {settings.showNextPreview && nextParagraph && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSelectParagraph(paragraphIndex + 1)
              }}
              title={`跳至第 ${paragraphIndex + 2} 段`}
              className="group hidden items-center gap-1 whitespace-nowrap rounded-xl bg-white/75 px-2.5 py-1.5 text-xs text-gray-400 ring-1 ring-gray-200/60 transition-all hover:text-indigo-500 hover:ring-indigo-200 dark:bg-gray-800/70 dark:text-gray-400 dark:ring-gray-700/70 dark:hover:text-indigo-300 sm:inline-flex"
            >
              <span>下一段</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Typing Surface (Typewriter Spotlight OR Classic Paragraph) */}
      <div className="relative w-full">
        <div
          className={`w-full transition-all duration-300 ${
            isBlurred ? 'select-none blur-[5px] opacity-75' : 'select-none'
          }`}
        >
          {settings.displayEffect === 'typewriter' ? (
            <TypewriterRibbon
              article={article}
              targetText={targetText}
              cursor={cursor}
              typedChars={typedChars}
              strictError={strictError}
              status={status}
              settings={settings}
              isPeeking={isPeeking}
              onSpeakWord={(w) => {
                onSpeakWord(w)
                focusInput()
              }}
            />
          ) : (
            <div className="flex w-full flex-col items-center">
              <div
                ref={containerRef}
                className="qwerty-scroll relative max-h-[46vh] min-h-[200px] w-full overflow-y-auto rounded-2xl bg-white/80 px-6 py-6 shadow-[0_6px_26px_-8px_rgba(99,102,241,0.08)] ring-1 ring-indigo-100/70 dark:bg-gray-800/55 dark:shadow-none dark:ring-gray-700/60 sm:px-9 sm:py-7"
              >
                <div
                  className={`${fontClass} whitespace-pre-wrap text-left tracking-[0.015em]`}
                  style={{
                    fontSize: `${settings.fontSize}px`,
                    lineHeight: settings.lineHeight,
                  }}
                >
                  {tokens.map((token) => {
                    const tokenEnd = token.startIndex + token.text.length
                    const isTokenActive =
                      status === 'typing' && cursor >= token.startIndex && cursor < tokenEnd
                    const tokenHasStrictErr =
                      strictError !== null &&
                      strictError.index >= token.startIndex &&
                      strictError.index < tokenEnd

                    if (token.isNewline) {
                      const idx = token.startIndex
                      const isCurrent = idx === cursor && status !== 'completed'
                      const isPast = idx < cursor
                      const result = typedChars[idx]
                      const isStrictErr =
                        isCurrent && strictError !== null && strictError.index === idx
                      const nlClass = isPast
                        ? result && !result.correct
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-green-600 dark:text-green-400'
                        : isCurrent
                          ? renderCaretClasses(isStrictErr)
                          : 'text-gray-300 dark:text-gray-600'

                      return (
                        <React.Fragment key={idx}>
                          <span
                            ref={isCurrent ? activeCharRef : undefined}
                            className={`inline-flex items-center px-0.5 text-[0.65em] align-middle ${nlClass}`}
                          >
                            ↵
                          </span>
                          {'\n'}
                        </React.Fragment>
                      )
                    }

                    if (!token.isWord) {
                      const idx = token.startIndex
                      const isCurrent = idx === cursor && status !== 'completed'
                      const isPast = idx < cursor
                      const result = typedChars[idx]
                      const isStrictErr =
                        isCurrent && strictError !== null && strictError.index === idx
                      const spClass = isPast
                        ? result && !result.correct
                          ? 'bg-rose-100 text-rose-500 rounded-sm dark:bg-rose-500/25 dark:text-rose-400'
                          : 'text-green-600 dark:text-green-400'
                        : isCurrent
                          ? renderCaretClasses(isStrictErr)
                          : 'text-gray-400 dark:text-gray-500'

                      return (
                        <span
                          key={isStrictErr ? `${idx}-err-${strictError.token}` : idx}
                          ref={isCurrent ? activeCharRef : undefined}
                          className={`inline transition-colors duration-75 ${spClass} ${
                            isStrictErr ? 'inline-block animate-qwerty-shake' : ''
                          }`}
                        >
                          {isCurrent || (isPast && result && !result.correct) ? (
                            <span className="inline-block min-w-[0.38em] text-center opacity-55">
                              ·
                            </span>
                          ) : (
                            token.text
                          )}
                        </span>
                      )
                    }

                    const cleanWord = token.text.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '')

                    return (
                      <span
                        key={
                          tokenHasStrictErr
                            ? `w-${token.startIndex}-err-${strictError.token}`
                            : `w-${token.startIndex}`
                        }
                        onClick={(e) => {
                          if (status === 'typing' && cleanWord && article.language === 'en') {
                            e.stopPropagation()
                            onSpeakWord(cleanWord)
                            focusInput()
                          }
                        }}
                        title={
                          status === 'typing' && cleanWord && article.language === 'en'
                            ? `点击发音：${cleanWord}`
                            : undefined
                        }
                        className={`inline-block whitespace-nowrap rounded-md transition-colors duration-100 ${
                          tokenHasStrictErr && strictError?.resetWord
                            ? 'bg-rose-50/90 px-0.5 -mx-0.5 ring-1 ring-rose-300/70 dark:bg-rose-500/20 dark:ring-rose-500/40'
                            : isTokenActive && article.language === 'en'
                              ? 'bg-indigo-50/70 px-0.5 -mx-0.5 dark:bg-indigo-500/15'
                              : ''
                        } ${
                          status === 'typing' && cleanWord && article.language === 'en'
                            ? 'cursor-pointer hover:bg-indigo-50/80 dark:hover:bg-indigo-500/15'
                            : ''
                        } ${tokenHasStrictErr ? 'animate-qwerty-shake' : ''}`}
                      >
                        {Array.from(token.text).map((char, offset) => {
                          const idx = token.startIndex + offset
                          const isCurrent = idx === cursor && status !== 'completed'
                          const isPast = idx < cursor
                          const result = typedChars[idx]
                          const isStrictErr =
                            isCurrent && strictError !== null && strictError.index === idx
                          const isAlpha = /[A-Za-z]/.test(char)
                          const isSkippedPunct =
                            article.language === 'en' &&
                            !settings.includePunctuation &&
                            !/[A-Za-z0-9\s]/.test(char)
                          const isDictationHidden =
                            settings.dictationMode &&
                            isAlpha &&
                            !isPast &&
                            !isPeeking &&
                            status === 'typing'

                          let charClass = 'text-gray-600 dark:text-gray-300'
                          if (isSkippedPunct) {
                            charClass = 'text-gray-300 dark:text-gray-600'
                          } else if (isPast) {
                            charClass =
                              result && !result.correct
                                ? 'text-rose-600 bg-rose-50 rounded-sm dark:text-rose-400 dark:bg-rose-500/20'
                                : 'text-emerald-600 dark:text-emerald-400'
                          } else if (isCurrent) {
                            charClass = renderCaretClasses(isStrictErr)
                          }

                          return (
                            <span
                              key={idx}
                              ref={isCurrent ? activeCharRef : undefined}
                              className={`inline transition-colors duration-75 ${charClass}`}
                            >
                              {isDictationHidden ? (
                                <span className="mx-[1px] inline-block border-b-2 border-gray-300 text-transparent dark:border-gray-600">
                                  {char}
                                </span>
                              ) : (
                                char
                              )}
                            </span>
                          )
                        })}
                      </span>
                    )
                  })}
                </div>
              </div>

              {/* Current word phonetic & Chinese gloss right beneath Classic Paragraph */}
              {settings.showWordGloss && (
                <div className="mt-4 flex min-h-[34px] items-center justify-center px-4">
                  {classicActiveDef ? (
                    <div
                      key={classicActiveDef.word}
                      className="animate-soft-in flex flex-wrap items-center justify-center gap-2.5 text-sm"
                    >
                      <span className="font-mono text-sm font-semibold text-gray-700 dark:text-gray-200">
                        {classicActiveDef.word}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onSpeakWord(classicActiveDef.word)
                          focusInput()
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/18 dark:text-indigo-300 dark:hover:bg-indigo-500/30"
                      >
                        <span>
                          {(() => {
                            const shownIpa =
                              settings.accent === 'en-GB' && classicActiveDef.ukIpa
                                ? classicActiveDef.ukIpa
                                : classicActiveDef.ipa
                            return shownIpa ? `${accentTag} ${shownIpa}` : `${accentTag} 朗读`
                          })()}
                        </span>
                        <Volume2 className="h-3 w-3 opacity-80" />
                      </button>
                      <span
                        className="font-medium text-gray-600 dark:text-gray-300"
                        style={{ fontSize: `${settings.translationFontSize}px` }}
                      >
                        {classicActiveDef.meaning}
                      </span>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Idle / Paused Crisp Overlay Prompt */}
        {isBlurred && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center">
            <div className="rounded-2xl bg-white/75 px-7 py-4 text-center shadow-lg shadow-indigo-500/10 backdrop-blur-md dark:bg-gray-900/75">
              <p className="text-xl font-semibold tracking-wide text-gray-800 dark:text-gray-100 sm:text-2xl">
                {status === 'paused' ? '按任意键继续' : '按任意键开始'}
              </p>
              <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                {settings.autoCase
                  ? '自动大小写已开启（免按 Shift）· 点击任意区域或按任意键开始'
                  : '严格区分大小写 · 点击任意区域或按任意键开始'}
              </p>
            </div>
          </div>
        )}
      </div>

      {settings.dictationMode && status === 'typing' && (
        <p className="mt-2 text-xs text-indigo-400 dark:text-indigo-300/80">
          默写模式已开启（看下方单词词义默写）· 按住{' '}
          <kbd className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono dark:bg-indigo-500/20">
            Tab
          </kbd>{' '}
          临时查看英文原文
        </p>
      )}

      {/* Minimal Qwerty Progress Bar */}
      <div className="mt-4 flex w-full flex-col items-center gap-1.5">
        <div className="h-1.5 w-1/3 min-w-[180px] max-w-xs overflow-hidden rounded-full bg-indigo-100 dark:bg-gray-800">
          <div
            className="h-full rounded-full bg-indigo-400 transition-all duration-200 ease-out dark:bg-indigo-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-gray-400 dark:text-gray-500">
          <span>
            {completedWords} / {totalWords} words
          </span>
          <span>·</span>
          <span>{progress}%</span>
          {settings.autoCase && (
            <>
              <span>·</span>
              <span className="font-sans text-[11px] text-indigo-400 dark:text-indigo-300/90">
                Aa 自动大小写
              </span>
            </>
          )}
          {settings.typingMode === 'strict' && settings.strictErrorStrategy === 'reset-word' && (
            <>
              <span>·</span>
              <span className="font-sans text-[11px] text-rose-400 dark:text-rose-300/90">
                ↺ 错词重打
              </span>
            </>
          )}
          {!settings.includePunctuation && article.language === 'en' && (
            <>
              <span>·</span>
              <span className="font-sans text-[11px] text-amber-500 dark:text-amber-300/90">
                免打标点
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

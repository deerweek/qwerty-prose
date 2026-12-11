import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Volume2 } from 'lucide-react'
import type { Article, Settings, SpotlightColor } from '../types'
import type { CharResult, StrictErrorState, TypingStatus } from '../hooks/useTypingEngine'
import { useWordDefinition } from '../utils/dictionaryService'

interface TypewriterRibbonProps {
  article: Article
  targetText: string
  cursor: number
  typedChars: Record<number, CharResult>
  strictError: StrictErrorState | null
  status: TypingStatus
  settings: Settings
  isPeeking: boolean
  onSpeakWord: (word: string) => void
}

interface WordUnit {
  index: number
  wordText: string
  wordStart: number
  wordEnd: number
  trailingSep: string
  unitEnd: number
  cleanWord: string
}

function buildWordUnits(text: string): WordUnit[] {
  const units: WordUnit[] = []
  let i = 0
  let idx = 0

  while (i < text.length && (text[i] === ' ' || text[i] === '\t' || text[i] === '\n')) {
    i++
  }

  while (i < text.length) {
    const wordStart = i
    while (i < text.length && text[i] !== ' ' && text[i] !== '\t' && text[i] !== '\n') {
      i++
    }
    const wordEnd = i
    const wordText = text.slice(wordStart, wordEnd)

    const sepStart = i
    while (i < text.length && (text[i] === ' ' || text[i] === '\t' || text[i] === '\n')) {
      i++
    }
    const trailingSep = text.slice(sepStart, i)
    const cleanWord = wordText.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '')

    if (wordText.length > 0) {
      units.push({
        index: idx++,
        wordText,
        wordStart,
        wordEnd,
        trailingSep,
        unitEnd: i,
        cleanWord,
      })
    }
  }

  return units
}

const ACCENT_THEMES: Record<
  SpotlightColor,
  {
    activeUntyped: string
    activeCurrent: string
    activeCaret: string
    activeTyped: string
    spacePill: string
    pedestal: string
    halo: string
    ring: string
    tick: string
    pointer: string
    readerPill: string
    ipaBadge: string
    glowShadow: string
  }
> = {
  indigo: {
    activeUntyped: 'text-indigo-500/80 dark:text-indigo-300/75',
    activeCurrent: 'text-indigo-600 dark:text-indigo-200',
    activeCaret: 'border-b-[3px] border-indigo-500 dark:border-indigo-400',
    activeTyped: 'text-emerald-600 dark:text-emerald-400',
    spacePill:
      'border-indigo-400/70 bg-indigo-50 text-indigo-500 dark:border-indigo-400/50 dark:bg-indigo-500/25 dark:text-indigo-200',
    pedestal:
      'border-indigo-200/85 bg-white/94 shadow-[0_16px_40px_-10px_rgba(99,102,241,0.24)] dark:border-indigo-400/30 dark:bg-gray-800/90 dark:shadow-[0_18px_42px_-10px_rgba(99,102,241,0.34)]',
    halo: 'bg-indigo-400/22 dark:bg-indigo-500/25',
    ring: 'border-indigo-400/55 dark:border-indigo-400/45',
    tick: 'bg-indigo-500 dark:bg-indigo-400',
    pointer: 'border-b-indigo-500 dark:border-b-indigo-400',
    readerPill:
      'bg-indigo-100/95 text-indigo-700 ring-1 ring-indigo-300/60 dark:bg-indigo-500/25 dark:text-indigo-200 dark:ring-indigo-400/40',
    ipaBadge:
      'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-500/18 dark:text-indigo-300 dark:hover:bg-indigo-500/30',
    glowShadow: '0 6px 22px rgba(99, 102, 241, 0.24)',
  },
  amber: {
    activeUntyped: 'text-amber-600/80 dark:text-amber-300/80',
    activeCurrent: 'text-amber-600 dark:text-amber-200',
    activeCaret: 'border-b-[3px] border-amber-500 dark:border-amber-400',
    activeTyped: 'text-emerald-600 dark:text-emerald-400',
    spacePill:
      'border-amber-400/70 bg-amber-50 text-amber-600 dark:border-amber-400/50 dark:bg-amber-500/25 dark:text-amber-200',
    pedestal:
      'border-amber-200/90 bg-white/94 shadow-[0_16px_40px_-10px_rgba(245,158,11,0.24)] dark:border-amber-400/30 dark:bg-gray-800/90 dark:shadow-[0_18px_42px_-10px_rgba(245,158,11,0.30)]',
    halo: 'bg-amber-400/22 dark:bg-amber-500/22',
    ring: 'border-amber-400/55 dark:border-amber-400/45',
    tick: 'bg-amber-500 dark:bg-amber-400',
    pointer: 'border-b-amber-500 dark:border-b-amber-400',
    readerPill:
      'bg-amber-100/95 text-amber-800 ring-1 ring-amber-300/70 dark:bg-amber-500/25 dark:text-amber-200 dark:ring-amber-400/40',
    ipaBadge:
      'bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/18 dark:text-amber-300 dark:hover:bg-amber-500/30',
    glowShadow: '0 6px 22px rgba(245, 158, 11, 0.26)',
  },
  emerald: {
    activeUntyped: 'text-emerald-600/75 dark:text-emerald-300/75',
    activeCurrent: 'text-emerald-600 dark:text-emerald-200',
    activeCaret: 'border-b-[3px] border-emerald-500 dark:border-emerald-400',
    activeTyped: 'text-teal-600 dark:text-teal-300',
    spacePill:
      'border-emerald-400/70 bg-emerald-50 text-emerald-600 dark:border-emerald-400/50 dark:bg-emerald-500/25 dark:text-emerald-200',
    pedestal:
      'border-emerald-200/90 bg-white/94 shadow-[0_16px_40px_-10px_rgba(16,185,129,0.22)] dark:border-emerald-400/30 dark:bg-gray-800/90 dark:shadow-[0_18px_42px_-10px_rgba(16,185,129,0.30)]',
    halo: 'bg-emerald-400/22 dark:bg-emerald-500/22',
    ring: 'border-emerald-400/55 dark:border-emerald-400/45',
    tick: 'bg-emerald-500 dark:bg-emerald-400',
    pointer: 'border-b-emerald-500 dark:border-b-emerald-400',
    readerPill:
      'bg-emerald-100/95 text-emerald-800 ring-1 ring-emerald-300/70 dark:bg-emerald-500/25 dark:text-emerald-200 dark:ring-emerald-400/40',
    ipaBadge:
      'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/18 dark:text-emerald-300 dark:hover:bg-emerald-500/30',
    glowShadow: '0 6px 22px rgba(16, 185, 129, 0.25)',
  },
  rose: {
    activeUntyped: 'text-rose-500/80 dark:text-rose-300/75',
    activeCurrent: 'text-rose-600 dark:text-rose-200',
    activeCaret: 'border-b-[3px] border-rose-500 dark:border-rose-400',
    activeTyped: 'text-emerald-600 dark:text-emerald-400',
    spacePill:
      'border-rose-400/70 bg-rose-50 text-rose-500 dark:border-rose-400/50 dark:bg-rose-500/25 dark:text-rose-200',
    pedestal:
      'border-rose-200/90 bg-white/94 shadow-[0_16px_40px_-10px_rgba(244,63,94,0.22)] dark:border-rose-400/30 dark:bg-gray-800/90 dark:shadow-[0_18px_42px_-10px_rgba(244,63,94,0.30)]',
    halo: 'bg-rose-400/22 dark:bg-rose-500/22',
    ring: 'border-rose-400/55 dark:border-rose-400/45',
    tick: 'bg-rose-500 dark:bg-rose-400',
    pointer: 'border-b-rose-500 dark:border-b-rose-400',
    readerPill:
      'bg-rose-100/95 text-rose-700 ring-1 ring-rose-300/70 dark:bg-rose-500/25 dark:text-rose-200 dark:ring-rose-400/40',
    ipaBadge:
      'bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-500/18 dark:text-rose-300 dark:hover:bg-rose-500/30',
    glowShadow: '0 6px 22px rgba(244, 63, 94, 0.25)',
  },
}

function getWordOpacity(dist: number): number {
  if (dist === 0) return 1
  const abs = Math.abs(dist)
  if (dist < 0) {
    const map = [1, 0.34, 0.2, 0.12, 0.08]
    return map[Math.min(abs, 4)]
  }
  const map = [1, 0.44, 0.29, 0.18, 0.11, 0.07]
  return map[Math.min(abs, 5)]
}

export const TypewriterRibbon: React.FC<TypewriterRibbonProps> = ({
  article,
  targetText,
  cursor,
  typedChars,
  strictError,
  status,
  settings,
  isPeeking,
  onSpeakWord,
}) => {
  const units = useMemo(() => buildWordUnits(targetText), [targetText])
  const theme = ACCENT_THEMES[settings.spotlightColor]

  // Generous readable Article Reader size (20–24px) + Hero Typewriter Word (46–54px)
  const readerFont = Math.min(26, Math.max(19, Math.round(settings.fontSize * 0.76)))
  const heroFont = Math.min(56, Math.max(38, Math.round(settings.fontSize * 1.65)))
  const sideFont = Math.min(26, Math.max(18, Math.round(settings.fontSize * 0.8)))
  const pedestalH = Math.round(heroFont * 1.84)
  const stageH = Math.round(pedestalH + 40)

  const isCompleted = status === 'completed'

  const activeUnitIdx = useMemo(() => {
    if (units.length === 0) return 0
    if (isCompleted) return units.length - 1
    const found = units.findIndex((u) => cursor >= u.wordStart && cursor < u.unitEnd)
    if (found !== -1) return found
    if (cursor < units[0].wordStart) return 0
    return units.length - 1
  }, [units, cursor, isCompleted])

  const activeUnit = units[activeUnitIdx]
  const isWaitingSeparator =
    !isCompleted &&
    activeUnit !== undefined &&
    cursor >= activeUnit.wordEnd &&
    cursor < activeUnit.unitEnd
  const isWaitingNewline = isWaitingSeparator && targetText[cursor] === '\n'
  const isErrorInActiveUnit =
    strictError !== null &&
    activeUnit !== undefined &&
    strictError.index >= activeUnit.wordStart &&
    strictError.index < activeUnit.unitEnd

  // 2-tier hybrid dictionary lookup (0ms offline + cached online fallback for rare literary words)
  const activeDef = useWordDefinition(
    activeUnit?.wordText ?? '',
    settings.showWordGloss && Boolean(activeUnit),
  )

  const fontClass =
    article.language === 'code' || settings.fontFamily === 'mono'
      ? 'font-prose-mono'
      : settings.fontFamily === 'serif'
        ? 'font-prose-serif'
        : 'font-prose-sans'

  const readerFontClass =
    article.language === 'code'
      ? 'font-prose-mono'
      : settings.fontFamily === 'serif'
        ? 'font-prose-serif'
        : 'font-prose-sans'

  const unitRefs = useRef<Array<HTMLDivElement | null>>([])
  const readerScrollRef = useRef<HTMLDivElement>(null)
  const readerActiveWordRef = useRef<HTMLSpanElement>(null)

  const [measure, setMeasure] = useState<{ centerOffset: number; pedestalWidth: number }>({
    centerOffset: 0,
    pedestalWidth: 180,
  })
  const [enableMotion, setEnableMotion] = useState(false)

  const measureActiveWord = useCallback(() => {
    const el = unitRefs.current[activeUnitIdx]
    if (!el) return
    const centerOffset = el.offsetLeft + el.offsetWidth / 2
    const pedestalWidth = Math.max(76, el.offsetWidth + 36)
    setMeasure({ centerOffset, pedestalWidth })
  }, [activeUnitIdx])

  useEffect(() => {
    setEnableMotion(false)
  }, [article.id, targetText])

  useLayoutEffect(() => {
    measureActiveWord()
    if (!enableMotion) {
      const raf = window.requestAnimationFrame(() => setEnableMotion(true))
      return () => window.cancelAnimationFrame(raf)
    }
  }, [measureActiveWord, targetText, settings.fontSize, settings.fontFamily, enableMotion])

  // Keep the active word calmly centered inside the Article Reader card on long paragraphs
  useLayoutEffect(() => {
    const activeEl = readerActiveWordRef.current
    const scrollEl = readerScrollRef.current
    if (!activeEl || !scrollEl) return
    const activeRect = activeEl.getBoundingClientRect()
    const scrollRect = scrollEl.getBoundingClientRect()
    const relTop = activeRect.top - scrollRect.top + scrollEl.scrollTop
    if (
      relTop < scrollEl.scrollTop + 18 ||
      relTop + activeRect.height > scrollEl.scrollTop + scrollEl.clientHeight - 20
    ) {
      scrollEl.scrollTo({
        top: Math.max(0, relTop - scrollEl.clientHeight * 0.35),
        behavior: 'smooth',
      })
    }
  }, [activeUnitIdx, article.id, targetText])

  useEffect(() => {
    window.addEventListener('resize', measureActiveWord)
    let cancelled = false
    document.fonts?.ready.then(() => {
      if (!cancelled) measureActiveWord()
    })
    return () => {
      cancelled = true
      window.removeEventListener('resize', measureActiveWord)
    }
  }, [measureActiveWord])

  const accentTag = settings.accent === 'en-GB' ? 'UK' : 'US'

  return (
    <div className="flex w-full flex-col items-center">
      {/* ZONE 1: GENEROUS, HIGH-LEGIBILITY ARTICLE READING CANVAS */}
      <div
        ref={readerScrollRef}
        className="qwerty-scroll mb-4 max-h-[27vh] w-full overflow-y-auto rounded-2xl bg-white/80 px-6 py-4.5 shadow-[0_6px_26px_-8px_rgba(99,102,241,0.08)] ring-1 ring-indigo-100/70 transition-colors duration-300 dark:bg-gray-800/55 dark:shadow-none dark:ring-gray-700/60 sm:px-8 sm:py-5"
      >
        <div
          className={`${readerFontClass} text-left leading-[1.85] tracking-[0.01em]`}
          style={{ fontSize: `${readerFont}px` }}
        >
          {units.map((u, idx) => {
            const isActive = idx === activeUnitIdx && !isCompleted
            const isPast = idx < activeUnitIdx || isCompleted
            const hideInDictation =
              settings.dictationMode && !isPast && !isPeeking && status === 'typing'

            return (
              <React.Fragment key={u.index}>
                <span
                  ref={isActive ? readerActiveWordRef : undefined}
                  onClick={(e) => {
                    if (status === 'typing' && u.cleanWord && article.language === 'en') {
                      e.stopPropagation()
                      onSpeakWord(u.cleanWord)
                    }
                  }}
                  title={
                    status === 'typing' && u.cleanWord && article.language === 'en'
                      ? `点击发音：${u.cleanWord}`
                      : undefined
                  }
                  className={`inline-block rounded-md px-1 py-0.5 transition-all duration-150 ${
                    isActive
                      ? `font-semibold ${theme.readerPill}`
                      : isPast
                        ? 'text-emerald-600/75 dark:text-emerald-400/70'
                        : 'text-gray-700 dark:text-gray-200'
                  } ${
                    status === 'typing' && u.cleanWord && article.language === 'en'
                      ? 'cursor-pointer hover:bg-indigo-50/90 dark:hover:bg-indigo-500/15'
                      : ''
                  }`}
                >
                  {hideInDictation ? (
                    <span className="border-b-2 border-dashed border-gray-300 text-transparent dark:border-gray-600">
                      {u.wordText}
                    </span>
                  ) : (
                    u.wordText
                  )}
                </span>
                {u.trailingSep.includes('\n') ? <br /> : u.trailingSep ? ' ' : ''}
              </React.Fragment>
            )
          })}
        </div>
      </div>

      {/* ZONE 2: WHOLE-WORD MECHANICAL TYPEWRITER CARRIAGE STAGE */}
      <div
        className="relative w-full overflow-hidden rounded-3xl"
        style={{ height: `${stageH}px` }}
      >
        <div className="pointer-events-none absolute left-8 right-8 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-gray-200/80 to-transparent dark:via-gray-700/55" />

        <div
          style={{ width: `${Math.min(420, measure.pedestalWidth + 90)}px` }}
          className={`pointer-events-none absolute left-1/2 top-1/2 h-28 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl transition-all duration-300 ${
            isErrorInActiveUnit ? 'bg-rose-500/30' : theme.halo
          }`}
        />

        {status === 'typing' && activeUnitIdx > 0 && !isErrorInActiveUnit && (
          <div
            key={`word-ring-${activeUnitIdx}`}
            style={{ width: `${measure.pedestalWidth}px`, height: `${pedestalH}px` }}
            className={`animate-typewriter-ring pointer-events-none absolute left-1/2 top-1/2 rounded-2xl border-2 ${theme.ring}`}
          />
        )}

        <div
          key={isErrorInActiveUnit ? `ped-err-${strictError.token}` : 'ped-ok'}
          style={{
            width: `${measure.pedestalWidth}px`,
            height: `${pedestalH}px`,
            transition: enableMotion
              ? 'width 210ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms ease, background-color 150ms ease'
              : 'none',
          }}
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl border backdrop-blur-md ${
            isErrorInActiveUnit
              ? 'animate-qwerty-shake border-rose-400/85 bg-rose-50/90 shadow-[0_14px_34px_-8px_rgba(244,63,94,0.34)] dark:border-rose-500/60 dark:bg-rose-950/50'
              : theme.pedestal
          }`}
        >
          <span
            key={`tick-t-${activeUnitIdx}`}
            className={`animate-typewriter-tick absolute left-1/2 top-1.5 h-2 w-[2.5px] -translate-x-1/2 rounded-full ${
              isErrorInActiveUnit ? 'bg-rose-500' : theme.tick
            }`}
          />
          <span
            key={`tick-b-${activeUnitIdx}`}
            className={`animate-typewriter-tick absolute bottom-1.5 left-1/2 h-2 w-[2.5px] -translate-x-1/2 rounded-full ${
              isErrorInActiveUnit ? 'bg-rose-500' : theme.tick
            }`}
          />

          {isErrorInActiveUnit && strictError?.resetWord ? (
            <span className="animate-soft-in absolute -bottom-3.5 left-1/2 flex h-6 -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-rose-400 bg-rose-50 px-2.5 font-sans text-[11px] font-semibold text-rose-600 shadow-sm backdrop-blur-sm dark:border-rose-500/70 dark:bg-rose-950/90 dark:text-rose-200">
              <span>↺ 重打本词</span>
            </span>
          ) : (
            isWaitingSeparator && (
              <span
                className={`animate-soft-in absolute -bottom-3.5 left-1/2 flex h-6 -translate-x-1/2 items-center gap-1 rounded-full border px-2.5 font-mono text-[11px] font-semibold shadow-sm backdrop-blur-sm ${
                  isErrorInActiveUnit
                    ? 'border-rose-400 bg-rose-100 text-rose-600 dark:bg-rose-500/30 dark:text-rose-200'
                    : theme.spacePill
                }`}
              >
                <span>{isWaitingNewline ? 'Enter ↵' : 'Space ␣'}</span>
              </span>
            )
          )}
        </div>

        {/* Horizontal Gliding Whole-Word Ribbon */}
        <div className="typewriter-ribbon-mask relative h-full w-full">
          <div
            className="absolute inset-y-0 left-1/2 inline-flex items-center gap-7 whitespace-nowrap will-change-transform sm:gap-9"
            style={{
              transform: `translate3d(${-measure.centerOffset}px, 0, 0)`,
              transition: enableMotion
                ? 'transform 230ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'none',
            }}
          >
            {units.map((unit, uIdx) => {
              const dist = uIdx - activeUnitIdx
              const isCurrentWord = dist === 0 && !isCompleted
              const isPastWord = uIdx < activeUnitIdx || isCompleted
              const wordOpacity = getWordOpacity(isCompleted ? dist - 1 : dist)

              return (
                <div
                  key={unit.index}
                  ref={(el) => {
                    unitRefs.current[uIdx] = el
                  }}
                  onClick={(e) => {
                    if (status === 'typing' && unit.cleanWord && article.language === 'en') {
                      e.stopPropagation()
                      onSpeakWord(unit.cleanWord)
                    }
                  }}
                  title={
                    status === 'typing' && unit.cleanWord && article.language === 'en'
                      ? `点击听发音：${unit.cleanWord}`
                      : undefined
                  }
                  style={{
                    fontSize: `${isCurrentWord ? heroFont : sideFont}px`,
                    lineHeight: 1.15,
                    opacity: wordOpacity,
                    textShadow: isCurrentWord
                      ? isErrorInActiveUnit
                        ? '0 6px 20px rgba(244, 63, 94, 0.35)'
                        : theme.glowShadow
                      : 'none',
                    transition: enableMotion
                      ? 'opacity 200ms ease-out, color 150ms ease'
                      : 'none',
                  }}
                  className={`relative inline-flex select-none items-baseline ${fontClass} ${
                    isCurrentWord
                      ? 'px-2.5 font-semibold tracking-[0.02em]'
                      : 'px-0.5 font-normal tracking-[0.01em] text-gray-500 dark:text-gray-400'
                  } ${
                    status === 'typing' && unit.cleanWord && article.language === 'en'
                      ? 'cursor-pointer'
                      : ''
                  }`}
                >
                  <span
                    key={
                      isCurrentWord && isErrorInActiveUnit && strictError
                        ? `word-err-${strictError.token}`
                        : isCurrentWord
                          ? `word-cur-${unit.index}`
                          : 'word-side'
                    }
                    className={`inline-flex items-baseline ${
                      isCurrentWord
                        ? isErrorInActiveUnit
                          ? 'animate-qwerty-shake'
                          : 'animate-word-bloom'
                        : ''
                    }`}
                  >
                    {Array.from(unit.wordText).map((char, offset) => {
                      const charIdx = unit.wordStart + offset
                      const isCharPast = charIdx < cursor
                      const isCharCurrent = charIdx === cursor && !isCompleted
                      const result = typedChars[charIdx]
                      const isCharStrictErr =
                        isCharCurrent && strictError !== null && strictError.index === charIdx
                      const isWordResetFlash =
                        isCurrentWord && isErrorInActiveUnit && Boolean(strictError?.resetWord)
                      const isAlpha = /[A-Za-z]/.test(char)
                      const isSkippedPunct =
                        article.language === 'en' &&
                        !settings.includePunctuation &&
                        !/[A-Za-z0-9\s]/.test(char)
                      const isDictationHidden =
                        settings.dictationMode &&
                        isAlpha &&
                        !isCharPast &&
                        !isPeeking &&
                        status === 'typing'

                      let charClass = ''
                      if (isSkippedPunct) {
                        charClass = isCurrentWord
                          ? 'text-gray-300 font-normal dark:text-gray-600'
                          : 'text-gray-300/70 dark:text-gray-600/70'
                      } else if (isCurrentWord) {
                        if (isWordResetFlash) {
                          charClass = isCharCurrent
                            ? 'text-rose-600 border-b-[3px] border-rose-500 dark:text-rose-300 dark:border-rose-400'
                            : 'text-rose-400/85 dark:text-rose-400/75'
                        } else if (isCharPast) {
                          charClass =
                            result && !result.correct
                              ? 'text-rose-500 dark:text-rose-400'
                              : theme.activeTyped
                        } else if (isCharCurrent) {
                          charClass = isCharStrictErr
                            ? 'text-rose-500 border-b-[3px] border-rose-500 dark:text-rose-400'
                            : `${theme.activeCurrent} ${theme.activeCaret}`
                        } else {
                          charClass = theme.activeUntyped
                        }
                      } else if (isPastWord && result && !result.correct) {
                        charClass = 'text-rose-400 dark:text-rose-400'
                      }

                      return (
                        <span
                          key={charIdx}
                          className={`inline-block transition-colors duration-75 ${charClass}`}
                        >
                          {isDictationHidden ? (
                            <span
                              className={`mx-[1.5px] inline-block border-b-2 text-transparent ${
                                isCurrentWord
                                  ? 'border-current opacity-85'
                                  : 'border-gray-300 dark:border-gray-600'
                              }`}
                            >
                              {char}
                            </span>
                          ) : (
                            char
                          )}
                        </span>
                      )
                    })}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Moving Mechanical Carriage Scale */}
      <div className="relative flex h-3.5 w-full max-w-xl items-start justify-center overflow-hidden">
        <div
          className="h-2 w-full opacity-40 dark:opacity-30"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(148,163,184,0.65) 0px, rgba(148,163,184,0.65) 1px, transparent 1px, transparent 14px)',
            backgroundPositionX: `calc(50% - ${Math.round(measure.centerOffset * 0.4)}px)`,
            transition: enableMotion
              ? 'background-position-x 230ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'none',
            WebkitMaskImage:
              'linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%)',
            maskImage:
              'linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%)',
          }}
        />
        <div
          className={`pointer-events-none absolute left-1/2 top-0 h-0 w-0 -translate-x-1/2 border-x-[4px] border-b-[5px] border-x-transparent ${
            isErrorInActiveUnit ? 'border-b-rose-500' : theme.pointer
          }`}
        />
      </div>

      {/* ZONE 2.5: CURRENT WORD PHONETIC + CHINESE DEFINITION (Fixed height, zero jump!) */}
      {settings.showWordGloss && (
        <div className="mt-2.5 flex min-h-[34px] items-center justify-center px-4">
          {activeDef ? (
            <div
              key={activeUnit?.index}
              className="animate-soft-in flex flex-wrap items-center justify-center gap-2.5 text-sm"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  if (activeUnit?.cleanWord) onSpeakWord(activeUnit.cleanWord)
                }}
                title={`点击朗读 ${activeDef.word}`}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-xs font-medium transition-colors ${theme.ipaBadge}`}
              >
                <span>
                  {(() => {
                    const shownIpa =
                      settings.accent === 'en-GB' && activeDef.ukIpa
                        ? activeDef.ukIpa
                        : activeDef.ipa
                    return shownIpa ? `${accentTag} ${shownIpa}` : `${accentTag} 朗读`
                  })()}
                </span>
                <Volume2 className="h-3 w-3 opacity-80" />
              </button>
              <span
                className="font-medium text-gray-600 dark:text-gray-300"
                style={{ fontSize: `${settings.translationFontSize}px` }}
              >
                {activeDef.meaning}
              </span>
            </div>
          ) : (
            <span className="text-xs text-gray-300 dark:text-gray-600">
              {activeUnit?.cleanWord || ''}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

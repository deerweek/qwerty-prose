import { useCallback, useEffect, useRef, useState } from 'react'
import type { Article, ArticleParagraph, Settings } from '../types'
import { soundEngine, speakEnglish } from '../utils/sound'
import {
  calculateAccuracy,
  calculateWpm,
  countEnglishWords,
  extractJustCompletedWord,
  extractWordAt,
  matchCharacter,
} from '../utils/typing'

export type TypingStatus = 'idle' | 'typing' | 'paused' | 'completed'

export interface CharResult {
  typed: string
  correct: boolean
  skipped?: boolean
}

function isSkippablePunctuation(ch: string): boolean {
  return !/[A-Za-z0-9\s]/.test(ch)
}

function isWordAlnum(ch: string): boolean {
  return /[A-Za-z0-9]/.test(ch)
}

export interface StrictErrorState {
  index: number
  typed: string
  token: number
  resetWord?: boolean
  wordStart?: number
}

export interface TypingEngineResult {
  status: TypingStatus
  cursor: number
  typedChars: Record<number, CharResult>
  strictError: StrictErrorState | null
  elapsedSec: number
  totalInputs: number
  correctInputs: number
  errorCount: number
  wpm: number
  accuracy: number
  wpmHistory: number[]
  start: () => void
  pause: () => void
  resume: () => void
  restart: () => void
  handleInputText: (rawText: string) => void
  handleBackspace: () => void
  handleEnterKey: () => void
  handleIdleTriggerKey: (key: string) => boolean
}

interface UseTypingEngineProps {
  article: Article
  paragraphs: ArticleParagraph[]
  scopeKey: string
  paragraphIndex: number
  settings: Settings
  onErrorLogged: (payload: {
    word: string
    expectedChar: string
    typedChar: string
    context: string
    articleId: string
    articleTitle: string
  }) => void
  onParagraphComplete: (metrics: {
    durationSec: number
    totalInputs: number
    correctChars: number
    wordCount: number
    errorCount: number
    wpm: number
    accuracy: number
    wpmHistory: number[]
    mistakeWords: Array<{ word: string; count: number }>
  }) => void
}

export function useTypingEngine({
  article,
  paragraphs,
  scopeKey,
  paragraphIndex,
  settings,
  onErrorLogged,
  onParagraphComplete,
}: UseTypingEngineProps): TypingEngineResult {
  const paragraph = paragraphs[paragraphIndex] ?? paragraphs[0]
  const targetText = paragraph?.text ?? ''

  const [status, setStatus] = useState<TypingStatus>('idle')
  const [cursor, setCursor] = useState(0)
  const [typedChars, setTypedChars] = useState<Record<number, CharResult>>({})
  const [strictError, setStrictError] = useState<StrictErrorState | null>(null)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [totalInputs, setTotalInputs] = useState(0)
  const [correctInputs, setCorrectInputs] = useState(0)
  const [errorCount, setErrorCount] = useState(0)
  const [wpmHistory, setWpmHistory] = useState<number[]>([])

  const statusRef = useRef<TypingStatus>('idle')
  const cursorRef = useRef(0)
  const typedCharsRef = useRef<Record<number, CharResult>>({})
  const totalInputsRef = useRef(0)
  const correctInputsRef = useRef(0)
  const errorCountRef = useRef(0)
  const mistakeWordsRef = useRef<Record<string, number>>({})
  const elapsedMsRef = useRef(0)
  const lastTickRef = useRef<number | null>(null)
  const wpmHistoryRef = useRef<number[]>([])
  const lastSampleSecRef = useRef(0)
  const errorTokenRef = useRef(0)
  const errorFlashTimerRef = useRef<number | null>(null)
  const completedFiredRef = useRef(false)

  const settingsRef = useRef(settings)
  settingsRef.current = settings
  const articleRef = useRef(article)
  articleRef.current = article
  const targetTextRef = useRef(targetText)
  targetTextRef.current = targetText
  const onErrorLoggedRef = useRef(onErrorLogged)
  onErrorLoggedRef.current = onErrorLogged
  const onParagraphCompleteRef = useRef(onParagraphComplete)
  onParagraphCompleteRef.current = onParagraphComplete

  const advanceSkippedPunctuation = useCallback(
    (text: string, startIdx: number, prevWasSpace: boolean): number => {
      if (articleRef.current.language !== 'en' || settingsRef.current.includePunctuation) {
        return startIdx
      }
      let idx = startIdx
      let skippedAny = false
      while (idx < text.length) {
        const ch = text[idx]
        if (isSkippablePunctuation(ch)) {
          typedCharsRef.current[idx] = { typed: ch, correct: true, skipped: true }
          skippedAny = true
          idx++
        } else if (skippedAny && prevWasSpace && ch === ' ') {
          // Collapse duplicate space after a standalone skipped punctuation token (e.g., "word — next")
          typedCharsRef.current[idx] = { typed: ch, correct: true, skipped: true }
          idx++
        } else {
          break
        }
      }
      return idx
    },
    [],
  )

  const resetState = useCallback(
    (nextStatus: TypingStatus = 'idle') => {
      statusRef.current = nextStatus
      typedCharsRef.current = {}
      const startCursor = advanceSkippedPunctuation(targetTextRef.current, 0, true)
      cursorRef.current = startCursor
      totalInputsRef.current = 0
      correctInputsRef.current = 0
      errorCountRef.current = 0
      mistakeWordsRef.current = {}
      elapsedMsRef.current = 0
      lastTickRef.current = nextStatus === 'typing' ? performance.now() : null
      wpmHistoryRef.current = []
      lastSampleSecRef.current = 0
      completedFiredRef.current = false
      if (errorFlashTimerRef.current !== null) {
        window.clearTimeout(errorFlashTimerRef.current)
        errorFlashTimerRef.current = null
      }

      setStatus(nextStatus)
      setCursor(startCursor)
      setTypedChars({ ...typedCharsRef.current })
      setStrictError(null)
      setElapsedSec(0)
      setTotalInputs(0)
      setCorrectInputs(0)
      setErrorCount(0)
      setWpmHistory([])
    },
    [advanceSkippedPunctuation],
  )

  useEffect(() => {
    resetState('idle')
  }, [article.id, scopeKey, paragraphIndex, resetState])

  useEffect(() => {
    setStrictError(null)
  }, [settings.typingMode, settings.strictErrorStrategy])

  useEffect(() => {
    return () => {
      if (errorFlashTimerRef.current !== null) {
        window.clearTimeout(errorFlashTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (status !== 'typing') {
      lastTickRef.current = null
      return
    }
    lastTickRef.current = performance.now()
    const interval = window.setInterval(() => {
      const now = performance.now()
      if (lastTickRef.current !== null) {
        elapsedMsRef.current += now - lastTickRef.current
      }
      lastTickRef.current = now
      const sec = elapsedMsRef.current / 1000
      setElapsedSec(sec)

      if (sec >= 1.5 && sec - lastSampleSecRef.current >= 2) {
        lastSampleSecRef.current = sec
        const currentCorrect = Object.values(typedCharsRef.current).filter(
          (c) => c.correct && !c.skipped,
        ).length
        const currentWpm = calculateWpm(currentCorrect, sec)
        wpmHistoryRef.current = [...wpmHistoryRef.current, currentWpm]
        setWpmHistory(wpmHistoryRef.current)
      }
    }, 200)

    return () => {
      window.clearInterval(interval)
    }
  }, [status])

  const getCurrentElapsedSec = useCallback(() => {
    let ms = elapsedMsRef.current
    if (statusRef.current === 'typing' && lastTickRef.current !== null) {
      ms += performance.now() - lastTickRef.current
    }
    return ms / 1000
  }, [])

  const start = useCallback(() => {
    if (statusRef.current === 'completed') {
      resetState('typing')
      return
    }
    statusRef.current = 'typing'
    lastTickRef.current = performance.now()
    setStatus('typing')
  }, [resetState])

  const pause = useCallback(() => {
    if (statusRef.current !== 'typing') return
    if (lastTickRef.current !== null) {
      elapsedMsRef.current += performance.now() - lastTickRef.current
      lastTickRef.current = null
    }
    statusRef.current = 'paused'
    setStatus('paused')
    setElapsedSec(elapsedMsRef.current / 1000)
  }, [])

  const resume = useCallback(() => {
    if (statusRef.current !== 'paused' && statusRef.current !== 'idle') return
    statusRef.current = 'typing'
    lastTickRef.current = performance.now()
    setStatus('typing')
  }, [])

  const restart = useCallback(() => {
    resetState('typing')
  }, [resetState])

  const finishParagraph = useCallback(() => {
    if (completedFiredRef.current) return
    completedFiredRef.current = true

    const rawSec = getCurrentElapsedSec()
    const finalSec = Math.max(1, rawSec)
    elapsedMsRef.current = finalSec * 1000
    lastTickRef.current = null
    statusRef.current = 'completed'
    setStatus('completed')
    setElapsedSec(finalSec)

    const finalCorrect = Object.values(typedCharsRef.current).filter(
      (c) => c.correct && !c.skipped,
    ).length

    // Use rawSec floored at 0.4s so even quick drills compute realistic non-zero WPM
    const finalWpm = Math.round(finalCorrect / 5 / (Math.max(0.4, rawSec) / 60))
    const finalAccuracy = calculateAccuracy(correctInputsRef.current, totalInputsRef.current)
    const finalHistory =
      wpmHistoryRef.current.length > 0
        ? [...wpmHistoryRef.current, finalWpm]
        : [Math.max(1, Math.round(finalWpm * 0.88)), finalWpm]

    const mistakeWords = Object.entries(mistakeWordsRef.current)
      .map(([word, count]) => ({ word, count }))
      .sort((a, b) => b.count - a.count)

    onParagraphCompleteRef.current({
      durationSec: finalSec,
      totalInputs: totalInputsRef.current,
      correctChars: finalCorrect,
      wordCount: countEnglishWords(targetTextRef.current),
      errorCount: errorCountRef.current,
      wpm: finalWpm,
      accuracy: finalAccuracy,
      wpmHistory: finalHistory,
      mistakeWords,
    })
  }, [getCurrentElapsedSec])

  const extractSentenceContext = useCallback((text: string, idx: number): string => {
    // Grab surrounding ~5 words for clean English reading context
    const startIdx = Math.max(0, idx - 22)
    const endIdx = Math.min(text.length, idx + 26)
    const prefix = startIdx > 0 ? '…' : ''
    const suffix = endIdx < text.length ? '…' : ''
    return `${prefix}${text.slice(startIdx, endIdx).replace(/\n/g, ' ↵ ').trim()}${suffix}`
  }, [])

  const advanceAutoIndent = useCallback((text: string, nextCursor: number): number => {
    if (articleRef.current.language !== 'code') return nextCursor
    let idx = nextCursor
    while (idx < text.length && (text[idx] === ' ' || text[idx] === '\t')) {
      typedCharsRef.current[idx] = { typed: text[idx], correct: true }
      idx++
    }
    return idx
  }, [])

  const processChars = useCallback(
    (chars: string) => {
      const text = targetTextRef.current
      if (!text || !chars) return
      if (statusRef.current === 'completed') return

      if (statusRef.current !== 'typing') {
        statusRef.current = 'typing'
        lastTickRef.current = performance.now()
        setStatus('typing')
      }

      const cfg = settingsRef.current
      const mode = cfg.typingMode
      let hadCorrect = false
      let hadError = false
      let latestStrictError: StrictErrorState | null = null
      let wordToSpeak = ''

      for (const ch of Array.from(chars)) {
        const idx = cursorRef.current
        if (idx >= text.length) break

        const expected = text[idx]
        const isMatch = matchCharacter(expected, ch, {
          smartPunctuation: cfg.smartPunctuation,
          autoCase: cfg.autoCase,
        })

        totalInputsRef.current += 1

        if (mode === 'strict') {
          if (isMatch) {
            correctInputsRef.current += 1
            typedCharsRef.current[idx] = { typed: ch, correct: true }
            if (cfg.wordPronounceOnFinish && articleRef.current.language === 'en') {
              if (/[\s.,!?;:]/.test(expected) && idx > 0 && /[A-Za-z]/.test(text[idx - 1])) {
                wordToSpeak = extractJustCompletedWord(text, idx)
              }
            }
            let nextIdx = idx + 1
            if (expected === '\n') {
              nextIdx = advanceAutoIndent(text, nextIdx)
            }
            nextIdx = advanceSkippedPunctuation(text, nextIdx, /\s/.test(expected))
            cursorRef.current = nextIdx
            hadCorrect = true
            latestStrictError = null
          } else {
            errorCountRef.current += 1
            hadError = true
            errorTokenRef.current += 1
            const word = extractWordAt(text, idx)
            mistakeWordsRef.current[word] = (mistakeWordsRef.current[word] ?? 0) + 1
            onErrorLoggedRef.current({
              word,
              expectedChar: expected,
              typedChar: ch,
              context: extractSentenceContext(text, idx),
              articleId: articleRef.current.id,
              articleTitle: articleRef.current.title,
            })

            // Only reset the word on actual alphanumeric letter/digit mistakes;
            // whitespace & punctuation mistakes always stay in place (retry-char) so
            // mistyping a comma/period/quote never wipes out a cleanly typed word!
            if (cfg.strictErrorStrategy === 'reset-word' && isWordAlnum(expected)) {
              let wordStart = idx
              while (wordStart > 0 && !/\s/.test(text[wordStart - 1])) {
                wordStart--
              }
              // Keep leading opening quotes/brackets intact instead of forcing re-entry
              while (wordStart < idx && !isWordAlnum(text[wordStart])) {
                wordStart++
              }
              for (let k = wordStart; k <= idx; k++) {
                delete typedCharsRef.current[k]
              }
              cursorRef.current = wordStart
              latestStrictError = {
                index: wordStart,
                typed: ch,
                token: errorTokenRef.current,
                resetWord: true,
                wordStart,
              }
            } else {
              latestStrictError = {
                index: idx,
                typed: ch,
                token: errorTokenRef.current,
                resetWord: false,
              }
            }
            break
          }
        } else {
          if (isMatch) {
            correctInputsRef.current += 1
            typedCharsRef.current[idx] = { typed: ch, correct: true }
            hadCorrect = true
            if (cfg.wordPronounceOnFinish && articleRef.current.language === 'en') {
              if (/[\s.,!?;:]/.test(expected) && idx > 0 && /[A-Za-z]/.test(text[idx - 1])) {
                wordToSpeak = extractJustCompletedWord(text, idx)
              }
            }
          } else {
            errorCountRef.current += 1
            typedCharsRef.current[idx] = { typed: ch, correct: false }
            hadError = true
            const word = extractWordAt(text, idx)
            mistakeWordsRef.current[word] = (mistakeWordsRef.current[word] ?? 0) + 1
            onErrorLoggedRef.current({
              word,
              expectedChar: expected,
              typedChar: ch,
              context: extractSentenceContext(text, idx),
              articleId: articleRef.current.id,
              articleTitle: articleRef.current.title,
            })
          }
          let nextIdx = idx + 1
          if (expected === '\n') {
            nextIdx = advanceAutoIndent(text, nextIdx)
          }
          nextIdx = advanceSkippedPunctuation(text, nextIdx, /\s/.test(expected))
          cursorRef.current = nextIdx
        }
      }

      setCursor(cursorRef.current)
      setTypedChars({ ...typedCharsRef.current })
      setTotalInputs(totalInputsRef.current)
      setCorrectInputs(correctInputsRef.current)
      setErrorCount(errorCountRef.current)

      if (errorFlashTimerRef.current !== null) {
        window.clearTimeout(errorFlashTimerRef.current)
        errorFlashTimerRef.current = null
      }
      setStrictError(latestStrictError)
      if (latestStrictError?.resetWord) {
        const capturedToken = latestStrictError.token
        errorFlashTimerRef.current = window.setTimeout(() => {
          setStrictError((cur) => (cur && cur.token === capturedToken ? null : cur))
          errorFlashTimerRef.current = null
        }, 620)
      }

      if (hadError && cfg.effectSoundEnabled) {
        soundEngine.playError(cfg.effectSoundVolume)
      } else if (hadCorrect && cfg.keySoundEnabled) {
        soundEngine.playKey(cfg.keySoundProfile, cfg.keySoundVolume)
      }

      if (wordToSpeak) {
        speakEnglish(wordToSpeak, cfg.accent, { rate: cfg.ttsRate, volume: cfg.ttsVolume })
      }

      if (cursorRef.current >= text.length) {
        finishParagraph()
      }
    },
    [advanceAutoIndent, advanceSkippedPunctuation, extractSentenceContext, finishParagraph],
  )

  // If the user switches off punctuation mid-paragraph while sitting on punctuation, advance smoothly
  useEffect(() => {
    if (article.language !== 'en' || settings.includePunctuation) return
    if (statusRef.current === 'completed') return
    const text = targetTextRef.current
    const cur = cursorRef.current
    if (cur >= text.length) return
    const prevWasSpace = cur === 0 || /\s/.test(text[cur - 1])
    const nextIdx = advanceSkippedPunctuation(text, cur, prevWasSpace)
    if (nextIdx !== cur) {
      cursorRef.current = nextIdx
      setCursor(nextIdx)
      setTypedChars({ ...typedCharsRef.current })
      setStrictError(null)
      if (nextIdx >= text.length && statusRef.current === 'typing') {
        finishParagraph()
      }
    }
  }, [settings.includePunctuation, article.language, advanceSkippedPunctuation, finishParagraph])

  const handleInputText = useCallback(
    (rawText: string) => {
      if (!rawText) return
      processChars(rawText)
    },
    [processChars],
  )

  const handleEnterKey = useCallback(() => {
    const text = targetTextRef.current
    if (statusRef.current === 'idle' || statusRef.current === 'paused') {
      start()
      return
    }
    if (statusRef.current !== 'typing') return
    if (text[cursorRef.current] === '\n') {
      processChars('\n')
    }
  }, [processChars, start])

  const handleBackspace = useCallback(() => {
    if (statusRef.current !== 'typing') return
    const cfg = settingsRef.current

    if (cfg.typingMode === 'strict') {
      setStrictError(null)
      if (cfg.keySoundEnabled) {
        soundEngine.playKey(cfg.keySoundProfile, cfg.keySoundVolume * 0.7)
      }
      return
    }

    if (cursorRef.current <= 0) return
    let nextIdx = cursorRef.current - 1
    // First clear any auto-skipped punctuation immediately behind the cursor
    while (nextIdx > 0 && typedCharsRef.current[nextIdx]?.skipped) {
      delete typedCharsRef.current[nextIdx]
      nextIdx--
    }
    if (typedCharsRef.current[nextIdx]?.skipped) return
    delete typedCharsRef.current[nextIdx]
    cursorRef.current = nextIdx
    setCursor(nextIdx)
    setTypedChars({ ...typedCharsRef.current })
    if (cfg.keySoundEnabled) {
      soundEngine.playKey(cfg.keySoundProfile, cfg.keySoundVolume * 0.7)
    }
  }, [])

  const handleIdleTriggerKey = useCallback(
    (key: string): boolean => {
      if (statusRef.current !== 'idle' && statusRef.current !== 'paused') return false
      if (key === ' ' || key === 'Enter') {
        start()
        return true
      }
      if (key.length === 1) {
        const expected = targetTextRef.current[cursorRef.current]
        const cfg = settingsRef.current
        const matchesFirst =
          expected !== undefined &&
          matchCharacter(expected, key, {
            smartPunctuation: cfg.smartPunctuation,
            autoCase: cfg.autoCase,
          })
        start()
        return !matchesFirst
      }
      return false
    },
    [start],
  )

  const netCorrectChars = Object.values(typedChars).filter((c) => c.correct && !c.skipped).length
  const wpm = calculateWpm(netCorrectChars, elapsedSec)
  const accuracy = calculateAccuracy(correctInputs, totalInputs)

  return {
    status,
    cursor,
    typedChars,
    strictError,
    elapsedSec,
    totalInputs,
    correctInputs: netCorrectChars,
    errorCount,
    wpm,
    accuracy,
    wpmHistory,
    start,
    pause,
    resume,
    restart,
    handleInputText,
    handleBackspace,
    handleEnterKey,
    handleIdleTriggerKey,
  }
}

import { useCallback, useEffect, useMemo, useState } from 'react'
import { BUILTIN_ARTICLES } from './data/articles'
import {
  type AppView,
  type Article,
  type ArticleProgressMap,
  type ErrorRecord,
  type LoadedFullText,
  type PracticeSession,
  type Settings,
  type SummaryReport,
  type TextScope,
} from './types'
import {
  clearPracticeData,
  getProgressKey,
  loadActiveArticleState,
  loadCustomArticles,
  loadErrorBook,
  loadProgress,
  loadSessions,
  loadSettings,
  saveActiveArticleState,
  saveCustomArticles,
  saveErrorBook,
  saveProgress,
  saveSessions,
  saveSettings,
} from './utils/storage'
import { getCachedFullText, loadFullTextBook } from './utils/bookLoader'
import {
  prefetchParagraphsLookahead,
  preloadFullDictionary,
} from './utils/dictionaryService'
import {
  getCachedParagraphTranslation,
  prefetchParagraphTranslations,
} from './utils/translationService'
import { soundEngine, speakEnglish, stopSpeaking } from './utils/sound'
import { useTypingEngine } from './hooks/useTypingEngine'
import { Header } from './components/Header'
import { TypingStage } from './components/TypingStage'
import { StatusBar } from './components/StatusBar'
import { ParagraphDrawer } from './components/ParagraphDrawer'
import { TranslationDrawer } from './components/TranslationDrawer'
import { Footer } from './components/Footer'
import { ArticleGallery } from './components/ArticleGallery'
import {
  ImportArticleModal,
  type ImportEnrichmentStats,
} from './components/ImportArticleModal'
import { SettingsModal } from './components/SettingsModal'
import { SummaryModal } from './components/SummaryModal'
import { AnalyticsView } from './components/AnalyticsView'
import { ErrorBookView } from './components/ErrorBookView'
import { FingerGuideModal } from './components/FingerGuideModal'

export function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [customArticles, setCustomArticles] = useState<Article[]>(() => loadCustomArticles())
  const [sessions, setSessions] = useState<PracticeSession[]>(() => loadSessions())
  const [errorBook, setErrorBook] = useState<ErrorRecord[]>(() => loadErrorBook())
  const [progressMap, setProgressMap] = useState<ArticleProgressMap>(() => loadProgress())

  const allArticles = useMemo(
    () => [...customArticles, ...BUILTIN_ARTICLES],
    [customArticles],
  )

  const initialSelection = useMemo(() => loadActiveArticleState(), [])
  const [activeArticleId, setActiveArticleId] = useState<string>(initialSelection.articleId)
  const [textScope, setTextScope] = useState<TextScope>(initialSelection.scope)
  const [paragraphIndex, setParagraphIndex] = useState<number>(initialSelection.paragraphIndex)

  const [loadedBook, setLoadedBook] = useState<LoadedFullText | null>(null)
  const [isLoadingFullText, setIsLoadingFullText] = useState(false)

  const [view, setView] = useState<AppView>('typing')
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [isFingerGuideOpen, setIsFingerGuideOpen] = useState(false)
  const [summaryReport, setSummaryReport] = useState<SummaryReport | null>(null)
  const [isPeeking, setIsPeeking] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const activeArticle = useMemo(() => {
    return allArticles.find((a) => a.id === activeArticleId) ?? BUILTIN_ARTICLES[0]
  }, [allArticles, activeArticleId])

  const effectiveScope: TextScope =
    textScope === 'full' && activeArticle.fullTextSource ? 'full' : 'highlights'

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 2600)
  }, [])

  // Lazily load unabridged full-text JSON whenever Full Text mode is active
  useEffect(() => {
    if (effectiveScope !== 'full' || !activeArticle.fullTextSource) {
      setIsLoadingFullText(false)
      return
    }
    const url = activeArticle.fullTextSource.url
    const cached = getCachedFullText(url)
    if (cached) {
      setLoadedBook(cached)
      setIsLoadingFullText(false)
      return
    }

    let cancelled = false
    setIsLoadingFullText(true)
    loadFullTextBook(url)
      .then((book) => {
        if (!cancelled) {
          setLoadedBook(book)
          setIsLoadingFullText(false)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsLoadingFullText(false)
          setTextScope('highlights')
          showToast('全文资源加载失败，已自动切回精选片段')
        }
      })

    return () => {
      cancelled = true
    }
  }, [effectiveScope, activeArticle, showToast])

  const activeParagraphs = useMemo(() => {
    if (effectiveScope === 'full' && loadedBook && loadedBook.id === activeArticle.id) {
      return loadedBook.paragraphs
    }
    return activeArticle.paragraphs
  }, [effectiveScope, loadedBook, activeArticle])

  const activeChapters = useMemo(() => {
    if (effectiveScope === 'full' && loadedBook && loadedBook.id === activeArticle.id) {
      return loadedBook.chapters
    }
    return activeArticle.chapters ?? []
  }, [effectiveScope, loadedBook, activeArticle])

  const safeParagraphIndex = Math.min(
    Math.max(0, paragraphIndex),
    Math.max(0, activeParagraphs.length - 1),
  )

  // Preload 33k+ offline Chinese dictionary silently in background on startup
  useEffect(() => {
    void preloadFullDictionary()
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode)
  }, [settings.darkMode])

  useEffect(() => {
    if (isLoadingFullText) return
    saveActiveArticleState(activeArticle.id, effectiveScope, safeParagraphIndex)
  }, [activeArticle.id, effectiveScope, safeParagraphIndex, isLoadingFullText])

  useEffect(() => {
    stopSpeaking()
  }, [activeArticle.id, effectiveScope, safeParagraphIndex, view])

  const handlePatchCustomTranslations = useCallback(
    (articleId: string, translations: Map<string, string>) => {
      if (translations.size === 0) return
      setCustomArticles((prev) => {
        let changed = false
        const next = prev.map((art) => {
          if (art.id !== articleId) return art
          let artChanged = false
          const nextParas = art.paragraphs.map((p) => {
            if (p.translation?.trim()) return p
            const norm = p.text.replace(/\r\n/g, '\n').trim()
            const zh = translations.get(norm)
            if (zh) {
              artChanged = true
              return { ...p, translation: zh }
            }
            return p
          })
          if (!artChanged) return art
          changed = true
          return { ...art, paragraphs: nextParas }
        })
        if (changed) {
          saveCustomArticles(next)
          return next
        }
        return prev
      })
    },
    [],
  )

  // Automatically lookahead-prefetch missing rare words AND missing paragraph translations!
  useEffect(() => {
    if (view !== 'typing' || activeArticle.language !== 'en') return
    const curPara = activeParagraphs[safeParagraphIndex]
    const nextPara = activeParagraphs[safeParagraphIndex + 1]

    if (settings.showWordGloss) {
      void prefetchParagraphsLookahead([curPara?.text, nextPara?.text])
    }

    // For custom articles (or whenever Full Translation panel is open), proactively translate
    // current + next paragraph in the background so bilingual translations are ready at 0ms!
    if (activeArticle.isCustom || settings.showTranslationPanel) {
      const missingParas = [curPara, nextPara]
        .filter(
          (p): p is NonNullable<typeof p> =>
            Boolean(p && !p.translation?.trim() && !getCachedParagraphTranslation(p.text)),
        )
        .map((p) => p.text)
      if (missingParas.length > 0) {
        void prefetchParagraphTranslations(missingParas).then((map) => {
          if (map.size > 0 && activeArticle.isCustom) {
            handlePatchCustomTranslations(activeArticle.id, map)
          }
        })
      }
    }
  }, [
    view,
    activeArticle.id,
    activeArticle.language,
    activeArticle.isCustom,
    settings.showWordGloss,
    settings.showTranslationPanel,
    activeParagraphs,
    safeParagraphIndex,
    handlePatchCustomTranslations,
  ])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      saveSettings(next)
      return next
    })
  }, [])

  const speakWord = useCallback(
    (word: string) => {
      speakEnglish(word, settings.accent, {
        rate: settings.ttsRate,
        volume: settings.ttsVolume,
      })
    },
    [settings.accent, settings.ttsRate, settings.ttsVolume],
  )

  const speakCurrentParagraph = useCallback(() => {
    const para = activeParagraphs[safeParagraphIndex]
    if (!para) return
    speakEnglish(para.text, settings.accent, {
      rate: settings.ttsRate,
      volume: settings.ttsVolume,
    })
  }, [activeParagraphs, safeParagraphIndex, settings.accent, settings.ttsRate, settings.ttsVolume])

  const handleErrorLogged = useCallback(
    (payload: {
      word: string
      expectedChar: string
      typedChar: string
      context: string
      articleId: string
      articleTitle: string
    }) => {
      setErrorBook((prev) => {
        const key = `${payload.articleId}::${payload.word.toLowerCase()}`
        const existingIdx = prev.findIndex((r) => r.id === key)
        let next: ErrorRecord[]
        if (existingIdx >= 0) {
          next = prev.map((r, i) =>
            i === existingIdx
              ? {
                  ...r,
                  expectedChar: payload.expectedChar,
                  typedChar: payload.typedChar,
                  context: payload.context,
                  count: r.count + 1,
                  lastSeen: Date.now(),
                }
              : r,
          )
        } else {
          next = [
            {
              id: key,
              word: payload.word,
              expectedChar: payload.expectedChar,
              typedChar: payload.typedChar,
              context: payload.context,
              articleId: payload.articleId,
              articleTitle: payload.articleTitle,
              count: 1,
              lastSeen: Date.now(),
            },
            ...prev,
          ]
        }
        saveErrorBook(next)
        return next
      })
    },
    [],
  )

  const handleParagraphComplete = useCallback(
    (metrics: {
      durationSec: number
      totalInputs: number
      correctChars: number
      wordCount: number
      errorCount: number
      wpm: number
      accuracy: number
      wpmHistory: number[]
      mistakeWords: Array<{ word: string; count: number }>
    }) => {
      const totalParas = activeParagraphs.length
      const isLastParagraph = safeParagraphIndex >= totalParas - 1

      if (settings.effectSoundEnabled) {
        if (isLastParagraph) {
          soundEngine.playArticleComplete(settings.effectSoundVolume)
        } else {
          soundEngine.playParagraphComplete(settings.effectSoundVolume)
        }
      }

      const session: PracticeSession = {
        id: `sess-${Date.now()}`,
        articleId: activeArticle.id,
        articleTitle:
          effectiveScope === 'full' ? `${activeArticle.title} (全文)` : activeArticle.title,
        language: activeArticle.language,
        paragraphIndex: safeParagraphIndex,
        paragraphCount: totalParas,
        isFullArticle: isLastParagraph,
        durationSec: metrics.durationSec,
        totalInputs: metrics.totalInputs,
        correctChars: metrics.correctChars,
        wordCount: metrics.wordCount,
        errorCount: metrics.errorCount,
        wpm: metrics.wpm,
        accuracy: metrics.accuracy,
        timestamp: Date.now(),
        wpmHistory: metrics.wpmHistory,
      }

      setSessions((prev) => {
        const next = [session, ...prev]
        saveSessions(next)
        return next
      })

      const progKey = getProgressKey(activeArticle.id, effectiveScope)
      setProgressMap((prev) => {
        const current = prev[progKey] ?? {
          completedParagraphs: [],
          lastParagraphIndex: 0,
          bestWpm: 0,
          bestAccuracy: 0,
          updatedAt: Date.now(),
        }
        const completedSet = new Set(current.completedParagraphs)
        completedSet.add(safeParagraphIndex)

        const next: ArticleProgressMap = {
          ...prev,
          [progKey]: {
            completedParagraphs: Array.from(completedSet).sort((a, b) => a - b),
            lastParagraphIndex: isLastParagraph ? 0 : safeParagraphIndex + 1,
            bestWpm: Math.max(current.bestWpm, metrics.wpm),
            bestAccuracy: Math.max(current.bestAccuracy, metrics.accuracy),
            updatedAt: Date.now(),
          },
        }
        saveProgress(next)
        return next
      })

      if (settings.autoAdvanceParagraph && !isLastParagraph) {
        showToast(
          `第 ${safeParagraphIndex + 1} 段完成 · ${metrics.wpm} WPM · 正确率 ${metrics.accuracy}%`,
        )
        setParagraphIndex(safeParagraphIndex + 1)
        return
      }

      setSummaryReport({
        article: activeArticle,
        scope: effectiveScope,
        paragraphIndex: safeParagraphIndex,
        totalParagraphs: totalParas,
        isFullArticle: isLastParagraph,
        ...metrics,
      })
    },
    [
      activeArticle,
      activeParagraphs.length,
      effectiveScope,
      safeParagraphIndex,
      settings.autoAdvanceParagraph,
      settings.effectSoundEnabled,
      settings.effectSoundVolume,
      showToast,
    ],
  )

  const engine = useTypingEngine({
    article: activeArticle,
    paragraphs: activeParagraphs,
    scopeKey: `${effectiveScope}-${activeParagraphs.length}`,
    paragraphIndex: safeParagraphIndex,
    settings,
    onErrorLogged: handleErrorLogged,
    onParagraphComplete: handleParagraphComplete,
  })

  useEffect(() => {
    if (view === 'typing' && settings.ttsAutoRead && activeParagraphs[safeParagraphIndex]) {
      speakEnglish(activeParagraphs[safeParagraphIndex].text, settings.accent, {
        rate: settings.ttsRate,
        volume: settings.ttsVolume,
      })
    }
  }, [
    view,
    settings.ttsAutoRead,
    settings.accent,
    settings.ttsRate,
    settings.ttsVolume,
    activeParagraphs,
    safeParagraphIndex,
  ])

  const isAnyModalOpen =
    isSettingsOpen || isImportOpen || isFingerGuideOpen || isDrawerOpen || summaryReport !== null

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isSettingsOpen) setIsSettingsOpen(false)
        else if (isImportOpen) setIsImportOpen(false)
        else if (isFingerGuideOpen) setIsFingerGuideOpen(false)
        else if (summaryReport) setSummaryReport(null)
        else if (isDrawerOpen) setIsDrawerOpen(false)
        else if (settings.showTranslationPanel) updateSettings({ showTranslationPanel: false })
        else if (view !== 'typing') setView('typing')
        else if (engine.status === 'typing') engine.pause()
        return
      }

      if (view !== 'typing' || isAnyModalOpen) return

      // If user closed the summary modal on a finished paragraph, Enter still jumps to the next paragraph!
      if (
        e.key === 'Enter' &&
        !e.repeat &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        engine.status === 'completed'
      ) {
        e.preventDefault()
        if (safeParagraphIndex < activeParagraphs.length - 1) {
          setParagraphIndex(safeParagraphIndex + 1)
          window.setTimeout(() => engine.start(), 60)
        } else {
          setView('gallery')
        }
        return
      }

      if (e.key === 'Tab' && settings.dictationMode) {
        e.preventDefault()
        setIsPeeking(true)
        return
      }

      if (e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key.toLowerCase() === 'v' && e.shiftKey) {
          e.preventDefault()
          updateSettings({ showTranslationPanel: !settings.showTranslationPanel })
        } else if (e.key.toLowerCase() === 'v') {
          e.preventDefault()
          updateSettings({ dictationMode: !settings.dictationMode })
        } else if (e.key.toLowerCase() === 'j') {
          e.preventDefault()
          speakCurrentParagraph()
        }
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        setIsPeeking(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [
    engine,
    activeParagraphs.length,
    isAnyModalOpen,
    isDrawerOpen,
    isFingerGuideOpen,
    isImportOpen,
    isSettingsOpen,
    safeParagraphIndex,
    settings.dictationMode,
    settings.showTranslationPanel,
    speakCurrentParagraph,
    summaryReport,
    updateSettings,
    view,
  ])

  const handleSelectArticle = (articleId: string, desiredScope: TextScope) => {
    const target = allArticles.find((a) => a.id === articleId)
    const nextScope: TextScope =
      desiredScope === 'full' && target?.fullTextSource ? 'full' : 'highlights'
    const saved = progressMap[getProgressKey(articleId, nextScope)]
    const maxLen =
      nextScope === 'full'
        ? (target?.fullTextSource?.totalParagraphs ?? 1)
        : (target?.paragraphs.length ?? 1)
    const nextIdx =
      saved && saved.lastParagraphIndex < maxLen ? saved.lastParagraphIndex : 0

    setActiveArticleId(articleId)
    setTextScope(nextScope)
    setParagraphIndex(nextIdx)
    setSummaryReport(null)
    setView('typing')
  }

  const handleSwitchScope = (nextScope: TextScope) => {
    if (nextScope === effectiveScope) return
    if (nextScope === 'full' && !activeArticle.fullTextSource) return
    const saved = progressMap[getProgressKey(activeArticle.id, nextScope)]
    const maxLen =
      nextScope === 'full'
        ? (activeArticle.fullTextSource?.totalParagraphs ?? 1)
        : activeArticle.paragraphs.length
    const nextIdx = saved && saved.lastParagraphIndex < maxLen ? saved.lastParagraphIndex : 0

    setTextScope(nextScope)
    setParagraphIndex(nextIdx)
    setSummaryReport(null)
    showToast(
      nextScope === 'full'
        ? `已切换至「完整全文」模式（共 ${activeArticle.fullTextSource?.chapterCount ?? 1} 章）`
        : `已切换至「精选片段」模式（共 ${activeArticle.paragraphs.length} 段）`,
    )
  }

  const handleImportArticle = (article: Article, stats?: ImportEnrichmentStats) => {
    setCustomArticles((prev) => {
      const next = [article, ...prev]
      saveCustomArticles(next)
      return next
    })
    setActiveArticleId(article.id)
    setTextScope('highlights')
    setParagraphIndex(0)
    setView('typing')
    const extras: string[] = []
    if (stats?.fetchedWordCount && stats.fetchedWordCount > 0) {
      extras.push(`补全 ${stats.fetchedWordCount} 个生词`)
    }
    if (stats?.translatedParagraphCount && stats.translatedParagraphCount > 0) {
      extras.push(`自动翻译 ${stats.translatedParagraphCount} 段中文`)
    }
    const suffix = extras.length > 0 ? ` · 已${extras.join(' + ')}` : ''
    showToast(
      article.chapters?.length
        ? `已导入《${article.title}》（${article.chapters.length} 章 · ${article.paragraphs.length} 段）${suffix}`
        : `已导入《${article.title}》（共 ${article.paragraphs.length} 段）${suffix}`,
    )
  }

  const handleDeleteCustomArticle = (articleId: string) => {
    setCustomArticles((prev) => {
      const next = prev.filter((a) => a.id !== articleId)
      saveCustomArticles(next)
      return next
    })
    if (activeArticleId === articleId) {
      setActiveArticleId(BUILTIN_ARTICLES[0].id)
      setTextScope('highlights')
      setParagraphIndex(0)
    }
  }

  const handlePracticeErrors = (records: ErrorRecord[]) => {
    const words = records
      .map((r) => r.word)
      .filter((w) => /[A-Za-z]/.test(w))
    if (words.length === 0) return

    const drillText = `${words.join(' ')} ${words.slice(0, 8).reverse().join(' ')}.`
    const drillArticle: Article = {
      id: `custom-drill-${Date.now()}`,
      title: `Error Words Drill · ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
      author: 'Error Book Generator',
      category: 'custom',
      language: 'en',
      difficulty: '中级',
      description: `Targeted muscle-memory drill for your ${words.length} most mistyped English words.`,
      paragraphs: [
        {
          id: 'drill-1',
          text: drillText,
          translation: `针对你最近高频误打的 ${words.length} 个英文单词生成的专项巩固练习。`,
        },
      ],
      isCustom: true,
      createdAt: Date.now(),
    }
    handleImportArticle(drillArticle)
  }

  const completedParagraphs =
    progressMap[getProgressKey(activeArticle.id, effectiveScope)]?.completedParagraphs ?? []

  return (
    <main className="flex min-h-screen w-full flex-col bg-[#F8F9FD] text-gray-800 transition-colors duration-300 dark:bg-[#0F172A] dark:text-gray-100">
      {toast && (
        <div className="qwerty-card animate-soft-in fixed bottom-6 right-6 z-50 rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-medium text-white shadow-lg shadow-indigo-500/30">
          {toast}
        </div>
      )}

      {view === 'typing' ? (
        <>
          <Header
            article={activeArticle}
            paragraphs={activeParagraphs}
            chapters={activeChapters}
            scope={effectiveScope}
            paragraphIndex={safeParagraphIndex}
            completedParagraphs={completedParagraphs}
            settings={settings}
            status={engine.status}
            errorBookCount={errorBook.length}
            onUpdateSettings={updateSettings}
            onSelectParagraph={(idx) => {
              setSummaryReport(null)
              setParagraphIndex(idx)
            }}
            onSwitchScope={handleSwitchScope}
            onOpenGallery={() => {
              engine.pause()
              setView('gallery')
            }}
            onOpenAnalytics={() => {
              engine.pause()
              setView('analytics')
            }}
            onOpenErrorBook={() => {
              engine.pause()
              setView('error-book')
            }}
            onOpenFingerGuide={() => {
              engine.pause()
              setIsFingerGuideOpen(true)
            }}
            onOpenSettings={() => {
              engine.pause()
              setIsSettingsOpen(true)
            }}
            onSpeakParagraph={speakCurrentParagraph}
            onStartOrPause={() => {
              if (engine.status === 'typing') {
                engine.pause()
              } else {
                engine.start()
              }
            }}
            onRestart={() => {
              setSummaryReport(null)
              engine.restart()
            }}
            onLogoClick={() => setView('typing')}
          />

          <ParagraphDrawer
            isOpen={isDrawerOpen}
            article={activeArticle}
            paragraphs={activeParagraphs}
            chapters={activeChapters}
            scope={effectiveScope}
            paragraphIndex={safeParagraphIndex}
            completedParagraphs={completedParagraphs}
            onToggle={() => {
              if (!isDrawerOpen) engine.pause()
              setIsDrawerOpen((o) => !o)
            }}
            onSelectParagraph={(idx) => {
              setSummaryReport(null)
              setParagraphIndex(idx)
            }}
            onSwitchScope={handleSwitchScope}
            onSpeakParagraph={(text) =>
              speakEnglish(text, settings.accent, {
                rate: settings.ttsRate,
                volume: settings.ttsVolume,
              })
            }
            onOpenImport={() => {
              engine.pause()
              setIsImportOpen(true)
            }}
          />

          <TranslationDrawer
            isOpen={settings.showTranslationPanel}
            article={activeArticle}
            paragraphs={activeParagraphs}
            chapters={activeChapters}
            scope={effectiveScope}
            paragraphIndex={safeParagraphIndex}
            onSelectParagraph={(idx) => {
              setSummaryReport(null)
              setParagraphIndex(idx)
            }}
            onSpeakParagraph={(text) =>
              speakEnglish(text, settings.accent, {
                rate: settings.ttsRate,
                volume: settings.ttsVolume,
              })
            }
            onPatchCustomTranslations={handlePatchCustomTranslations}
            onClose={() => updateSettings({ showTranslationPanel: false })}
          />

          <div
            className={`flex min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-out ${
              settings.showTranslationPanel ? 'lg:pr-[380px]' : ''
            }`}
          >
            <TypingStage
              article={activeArticle}
              paragraphs={activeParagraphs}
              scope={effectiveScope}
              isLoadingFullText={isLoadingFullText}
              paragraphIndex={safeParagraphIndex}
              settings={settings}
              status={engine.status}
              cursor={engine.cursor}
              typedChars={engine.typedChars}
              strictError={engine.strictError}
              isPeeking={isPeeking}
              isModalOpen={isAnyModalOpen}
              onFocusStart={engine.start}
              onSelectParagraph={(idx) => {
                setSummaryReport(null)
                setParagraphIndex(idx)
              }}
              onSwitchScope={handleSwitchScope}
              onSwitchDisplayEffect={(displayEffect) => updateSettings({ displayEffect })}
              onToggleTranslationPanel={() =>
                updateSettings({ showTranslationPanel: !settings.showTranslationPanel })
              }
              onSpeakParagraph={speakCurrentParagraph}
              onSpeakWord={speakWord}
              onRestart={() => {
                setSummaryReport(null)
                engine.restart()
              }}
              onInputText={engine.handleInputText}
              onBackspace={engine.handleBackspace}
              onEnterKey={engine.handleEnterKey}
              onIdleTriggerKey={engine.handleIdleTriggerKey}
            />

            <div className="w-full px-4 pt-3 pb-2">
              <StatusBar
                elapsedSec={engine.elapsedSec}
                totalInputs={engine.totalInputs}
                wpm={engine.wpm}
                correctInputs={engine.correctInputs}
                accuracy={engine.accuracy}
                isActive={engine.status === 'typing'}
              />
            </div>

            <Footer />
          </div>
        </>
      ) : view === 'gallery' ? (
        <>
          <ArticleGallery
            articles={allArticles}
            activeArticleId={activeArticle.id}
            activeScope={effectiveScope}
            progressMap={progressMap}
            onSelectArticle={handleSelectArticle}
            onDeleteCustomArticle={handleDeleteCustomArticle}
            onOpenImport={() => setIsImportOpen(true)}
            onClose={() => setView('typing')}
          />
          <Footer />
        </>
      ) : view === 'analytics' ? (
        <>
          <AnalyticsView sessions={sessions} onClose={() => setView('typing')} />
          <Footer />
        </>
      ) : (
        <>
          <ErrorBookView
            records={errorBook}
            onSpeakWord={speakWord}
            onDeleteRecord={(id) => {
              setErrorBook((prev) => {
                const next = prev.filter((r) => r.id !== id)
                saveErrorBook(next)
                return next
              })
            }}
            onPracticeErrors={handlePracticeErrors}
            onClose={() => setView('typing')}
          />
          <Footer />
        </>
      )}

      <ImportArticleModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImportArticle}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onUpdateSettings={updateSettings}
        onResetAllPracticeData={() => {
          clearPracticeData()
          setSessions([])
          setErrorBook([])
          setProgressMap({})
        }}
        onReloadImportedData={() => {
          setSettings(loadSettings())
          setCustomArticles(loadCustomArticles())
          setSessions(loadSessions())
          setErrorBook(loadErrorBook())
          setProgressMap(loadProgress())
        }}
        onClose={() => setIsSettingsOpen(false)}
      />

      <FingerGuideModal
        isOpen={isFingerGuideOpen}
        onClose={() => setIsFingerGuideOpen(false)}
      />

      <SummaryModal
        report={summaryReport}
        hasNextParagraph={safeParagraphIndex < activeParagraphs.length - 1}
        onSpeakWord={speakWord}
        onNextParagraph={() => {
          setSummaryReport(null)
          setParagraphIndex(safeParagraphIndex + 1)
          window.setTimeout(() => engine.start(), 60)
        }}
        onRetryParagraph={() => {
          setSummaryReport(null)
          engine.restart()
        }}
        onOpenGallery={() => {
          setSummaryReport(null)
          setView('gallery')
        }}
        onClose={() => {
          setSummaryReport(null)
        }}
      />
    </main>
  )
}

export default App

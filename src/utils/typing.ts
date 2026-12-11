import type { ArticleLanguage } from '../types'

// Smart typographic punctuation equivalence (curly quotes, em-dash, ellipsis)
const TYPOGRAPHIC_GROUPS: string[][] = [
  ['"', '“', '”'],
  ["'", '‘', '’'],
  ['-', '—', '–'],
]

const RELAXED_PUNCT_GROUPS: string[][] = [
  ...TYPOGRAPHIC_GROUPS,
  [',', '，'],
  ['.', '。'],
  ['?', '？'],
  ['!', '！'],
  [':', '：'],
  [';', '；'],
]

function matchesInGroups(expected: string, typed: string, groups: string[][]): boolean {
  for (const group of groups) {
    if (group.includes(expected) && group.includes(typed)) {
      return true
    }
  }
  return false
}

export function matchCharacter(
  expected: string,
  typed: string,
  options: { smartPunctuation: boolean; autoCase: boolean },
): boolean {
  if (expected === typed) return true
  if (options.autoCase && expected.toLowerCase() === typed.toLowerCase()) return true
  if (options.smartPunctuation) {
    return matchesInGroups(expected, typed, RELAXED_PUNCT_GROUPS)
  }
  return matchesInGroups(expected, typed, TYPOGRAPHIC_GROUPS)
}

export function detectEnglishType(text: string): ArticleLanguage {
  const sample = text.trim()
  if (!sample) return 'en'
  const codeSignals = (
    sample.match(/[{};()=>[\]]|function |const |let |def |import |return |interface /g) || []
  ).length
  return codeSignals >= 5 && sample.includes('\n') ? 'code' : 'en'
}

export function calculateWpm(correctChars: number, elapsedSeconds: number): number {
  if (elapsedSeconds < 0.8 || correctChars <= 0) return 0
  const minutes = elapsedSeconds / 60
  return Math.round(correctChars / 5 / minutes)
}

export function calculateAccuracy(correctInputs: number, totalInputs: number): number {
  if (totalInputs <= 0) return 100
  return Math.max(0, Math.min(100, Math.round((correctInputs / totalInputs) * 100)))
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function countEnglishWords(text: string): number {
  const matches = text.trim().match(/[A-Za-z0-9'’-]+/g)
  return matches ? matches.length : 0
}

export function countArticleWords(paragraphs: Array<{ text: string }>): number {
  return paragraphs.reduce((sum, p) => sum + countEnglishWords(p.text), 0)
}

/**
 * Extracts the English word surrounding `index` inside `text` so error logs capture whole words!
 */
export function extractWordAt(text: string, index: number): string {
  if (index < 0 || index >= text.length) return ''
  const isWordChar = (ch: string) => /[A-Za-z0-9'’-]/.test(ch)
  if (!isWordChar(text[index])) {
    return text[index] === ' ' ? 'Space' : text[index] === '\n' ? 'Enter' : text[index]
  }
  let start = index
  let end = index
  while (start > 0 && isWordChar(text[start - 1])) start--
  while (end < text.length - 1 && isWordChar(text[end + 1])) end++
  return text.slice(start, end + 1)
}

/**
 * Finds the previous completed word right before a word-boundary character (space/punctuation).
 */
export function extractJustCompletedWord(text: string, boundaryIndex: number): string {
  let end = boundaryIndex - 1
  while (end >= 0 && !/[A-Za-z]/.test(text[end])) {
    end--
  }
  if (end < 0) return ''
  let start = end
  while (start > 0 && /[A-Za-z'’-]/.test(text[start - 1])) {
    start--
  }
  const word = text.slice(start, end + 1).replace(/^['’-]+|['’-]+$/g, '')
  return word.length >= 2 ? word : ''
}

/**
 * Tokenizes paragraph text into words & separators for clean non-breaking English word wrapping
 * and word-level hover pronunciation!
 */
export interface TextToken {
  text: string
  startIndex: number
  isWord: boolean
  isNewline: boolean
}

export function tokenizeEnglishText(text: string): TextToken[] {
  const tokens: TextToken[] = []
  let i = 0
  while (i < text.length) {
    if (text[i] === '\n') {
      tokens.push({ text: '\n', startIndex: i, isWord: false, isNewline: true })
      i++
    } else if (text[i] === ' ' || text[i] === '\t') {
      tokens.push({ text: text[i], startIndex: i, isWord: false, isNewline: false })
      i++
    } else {
      const start = i
      while (i < text.length && text[i] !== ' ' && text[i] !== '\t' && text[i] !== '\n') {
        i++
      }
      const chunk = text.slice(start, i)
      tokens.push({
        text: chunk,
        startIndex: start,
        isWord: /[A-Za-z]/.test(chunk),
        isNewline: false,
      })
    }
  }
  return tokens
}

/**
 * Splits raw pasted English text into well-paced paragraphs (~220-340 chars each)
 * and optionally pairs line-by-line translations.
 */
export function splitEnglishIntoParagraphs(
  rawText: string,
  maxCharsPerParagraph = 280,
  rawTranslation = '',
): Array<{ id: string; text: string; translation?: string }> {
  const normalized = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim()

  if (!normalized) return []

  const translations = rawTranslation
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)

  const isCode = detectEnglishType(normalized) === 'code'
  if (isCode) {
    const blocks = normalized
      .split(/\n{2,}/)
      .map((b) => b.replace(/[ \t]+$/gm, ''))
      .filter((b) => b.trim().length > 0)
    return blocks.map((text, idx) => ({
      id: `p-${idx + 1}`,
      text,
      translation: translations[idx],
    }))
  }

  const rawBlocks = normalized
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)

  const result: string[] = []
  for (const block of rawBlocks) {
    if (block.length <= maxCharsPerParagraph * 1.25) {
      result.push(block)
      continue
    }
    const sentences = block.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [block]
    let current = ''
    for (const sentence of sentences) {
      if (current && current.length + sentence.length > maxCharsPerParagraph) {
        result.push(current.trim())
        current = sentence
      } else {
        current += sentence
      }
    }
    if (current.trim()) result.push(current.trim())
  }

  return result.map((text, idx) => ({
    id: `p-${idx + 1}`,
    text,
    translation: translations[idx],
  }))
}

export function getPerformanceTitle(accuracy: number, wpm: number): {
  label: string
  subtitle: string
} {
  if (accuracy >= 98 && wpm >= 75) {
    return { label: 'Fluent Mastery', subtitle: '行云流水 · 速度与精准度均达顶尖水准' }
  }
  if (accuracy >= 97) {
    return { label: 'Razor Sharp', subtitle: '精准无误 · 落键沉稳，英文肌肉记忆扎实' }
  }
  if (wpm >= 70) {
    return { label: 'Lightning Flow', subtitle: '疾风骤雨 · 输入极快，略稳半拍可冲刺满准确率' }
  }
  if (wpm >= 45 && accuracy >= 92) {
    return { label: 'Smooth Rhythm', subtitle: '渐入佳境 · 稳定的英文连贯打字节奏' }
  }
  return { label: 'Steady Progress', subtitle: '稳步精进 · 每一段英文跟打都在强化语感与盲打' }
}

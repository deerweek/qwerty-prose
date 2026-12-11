import type { AccentType, KeySoundProfile } from '../types'

class SoundEngine {
  private ctx: AudioContext | null = null
  private noiseBuffer: AudioBuffer | null = null

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer
    }
    const length = Math.floor(ctx.sampleRate * 0.08)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.014))
    }
    this.noiseBuffer = buffer
    return buffer
  }

  playKey(profile: KeySoundProfile, volume: number): void {
    if (volume <= 0) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const jitter = 0.95 + Math.random() * 0.1
    const v = Math.min(1, Math.max(0, volume))

    if (profile === 'thock') {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(195 * jitter, now)
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.042)
      gain.gain.setValueAtTime(0.32 * v, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.055)

      const noise = ctx.createBufferSource()
      noise.buffer = this.getNoiseBuffer(ctx)
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(1450 * jitter, now)
      filter.Q.setValueAtTime(1.4, now)
      const nGain = ctx.createGain()
      nGain.gain.setValueAtTime(0.18 * v, now)
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025)
      noise.connect(filter).connect(nGain).connect(ctx.destination)
      noise.start(now)
      noise.stop(now + 0.03)
    } else if (profile === 'clicky') {
      const noise = ctx.createBufferSource()
      noise.buffer = this.getNoiseBuffer(ctx)
      const filter = ctx.createBiquadFilter()
      filter.type = 'highpass'
      filter.frequency.setValueAtTime(2600 * jitter, now)
      const nGain = ctx.createGain()
      nGain.gain.setValueAtTime(0.28 * v, now)
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02)
      noise.connect(filter).connect(nGain).connect(ctx.destination)
      noise.start(now)
      noise.stop(now + 0.024)

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(3400 * jitter, now)
      osc.frequency.exponentialRampToValueAtTime(1100, now + 0.018)
      gain.gain.setValueAtTime(0.16 * v, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.022)
    } else if (profile === 'typewriter') {
      const noise = ctx.createBufferSource()
      noise.buffer = this.getNoiseBuffer(ctx)
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(3100 * jitter, now)
      filter.Q.setValueAtTime(2.6, now)
      const nGain = ctx.createGain()
      nGain.gain.setValueAtTime(0.32 * v, now)
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035)
      noise.connect(filter).connect(nGain).connect(ctx.destination)
      noise.start(now)
      noise.stop(now + 0.04)

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(820 * jitter, now)
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.03)
      gain.gain.setValueAtTime(0.11 * v, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.04)
    } else {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(150 * jitter, now)
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.038)
      gain.gain.setValueAtTime(0.28 * v, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.05)

      const noise = ctx.createBufferSource()
      noise.buffer = this.getNoiseBuffer(ctx)
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(900 * jitter, now)
      const nGain = ctx.createGain()
      nGain.gain.setValueAtTime(0.12 * v, now)
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022)
      noise.connect(filter).connect(nGain).connect(ctx.destination)
      noise.start(now)
      noise.stop(now + 0.025)
    }
  }

  playError(volume: number): void {
    if (volume <= 0) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const v = Math.min(1, Math.max(0, volume))

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(185, now)
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.09)
    gain.gain.setValueAtTime(0.24 * v, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.12)
  }

  playParagraphComplete(volume: number): void {
    if (volume <= 0) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const v = Math.min(1, Math.max(0, volume))
    const notes = [523.25, 659.25, 783.99]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      const t = now + i * 0.075
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(0.001, t)
      gain.gain.linearRampToValueAtTime(0.14 * v, t + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.3)
    })
  }

  playArticleComplete(volume: number): void {
    if (volume <= 0) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const v = Math.min(1, Math.max(0, volume))
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      const t = now + i * 0.09
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(0.001, t)
      gain.gain.linearRampToValueAtTime(0.16 * v, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.45)
    })
  }
}

export const soundEngine = new SoundEngine()

function pickEnglishVoice(accent: AccentType): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null
  const exact = voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase())
  if (exact) return exact
  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(accent.toLowerCase().slice(0, 5)))
  if (prefix) return prefix
  return voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? null
}

export function speakEnglish(
  text: string,
  accent: AccentType = 'en-US',
  options: { rate?: number; volume?: number } = {},
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const clean = text.trim()
  if (!clean) return
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(clean)
    utterance.lang = accent
    const voice = pickEnglishVoice(accent)
    if (voice) utterance.voice = voice
    utterance.rate = options.rate ?? 0.95
    utterance.volume = options.volume ?? 0.85
    window.speechSynthesis.speak(utterance)
  } catch {
    // Ignore browser speech synthesis exceptions
  }
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
  } catch {
    // ignore
  }
}

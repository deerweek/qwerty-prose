import React, { useRef, useState } from 'react'
import { Database, Download, Eye, Headphones, RotateCcw, Sliders, Trash2, Upload, X } from 'lucide-react'
import {
  DEFAULT_SETTINGS,
  type AccentType,
  type CaretStyle,
  type DisplayEffect,
  type FontFamilyChoice,
  type KeySoundProfile,
  type Settings,
  type SpotlightColor,
  type StageWidth,
} from '../types'
import { soundEngine, speakEnglish } from '../utils/sound'
import { exportAllData, importAllData } from '../utils/storage'

interface SettingsModalProps {
  isOpen: boolean
  settings: Settings
  onUpdateSettings: (patch: Partial<Settings>) => void
  onResetAllPracticeData: () => void
  onReloadImportedData: () => void
  onClose: () => void
}

type SettingsTab = 'audio' | 'typing' | 'display' | 'data'

const SOUND_PROFILES: Array<{ id: KeySoundProfile; label: string; desc: string }> = [
  { id: 'thock', label: '麻将红轴', desc: '温润低沉的 PBT 敲击声' },
  { id: 'clicky', label: '清脆青轴', desc: '干脆利落的段落触发声' },
  { id: 'typewriter', label: '复古打字机', desc: '金属质感的清脆机械声' },
  { id: 'topre', label: '柔和静电容', desc: '安静克制的闷响手感' },
]

const Switch: React.FC<{ checked: boolean; onChange: (next: boolean) => void }> = ({
  checked,
  onChange,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
      checked ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-600'
    }`}
  >
    <span
      className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
        checked ? 'translate-x-5.5' : 'translate-x-0.5'
      }`}
    />
  </button>
)

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onUpdateSettings,
  onResetAllPracticeData,
  onReloadImportedData,
  onClose,
}) => {
  const [tab, setTab] = useState<SettingsTab>('audio')
  const [notice, setNotice] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  if (!isOpen) return null

  const showNotice = (msg: string) => {
    setNotice(msg)
    window.setTimeout(() => setNotice(null), 2600)
  }

  const handleExport = () => {
    const payload = exportAllData()
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `qwerty-prose-en-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showNotice('已导出本地数据备份 JSON 文件')
  }

  const handleImportFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (importAllData(parsed)) {
          onReloadImportedData()
          showNotice('数据备份已成功恢复')
        } else {
          showNotice('文件格式无效，请选择 Qwerty Prose 导出的 JSON 备份')
        }
      } catch {
        showNotice('JSON 解析失败，请检查文件完整性')
      }
    }
    reader.readAsText(file, 'utf-8')
  }

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.ReactNode }> = [
    { id: 'audio', label: '音效设置', icon: <Headphones className="h-4 w-4" /> },
    { id: 'typing', label: '高级设置', icon: <Sliders className="h-4 w-4" /> },
    { id: 'display', label: '显示设置', icon: <Eye className="h-4 w-4" /> },
    { id: 'data', label: '数据设置', icon: <Database className="h-4 w-4" /> },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-sm dark:bg-black/60"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="设置"
        onClick={(e) => e.stopPropagation()}
        className="qwerty-card animate-soft-in flex h-[540px] max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white/92 backdrop-blur-xl dark:bg-gray-800/92"
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-700/80">
          <h2 className="text-xl font-bold text-gray-700 dark:text-gray-100">设置</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          <aside className="flex shrink-0 gap-1 border-b border-gray-100 p-3 dark:border-gray-700/80 sm:w-44 sm:flex-col sm:border-b-0 sm:border-r">
            {tabs.map((item) => {
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300'
                      : 'text-gray-500 hover:bg-gray-100/80 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700/50 dark:hover:text-gray-200'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              )
            })}
          </aside>

          <div className="qwerty-scroll flex-1 overflow-y-auto p-6">
            {notice && (
              <div className="mb-4 rounded-xl bg-indigo-50 px-4 py-2.5 text-xs font-medium text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                {notice}
              </div>
            )}

            {tab === 'audio' && (
              <div className="space-y-7">
                {/* English Pronunciation */}
                <section className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200">
                        英语发音口音
                      </h3>
                      <p className="text-xs text-gray-400">
                        支持美式/英式英语朗读整段，也可在跟打时点击任意单词发音
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      {(
                        [
                          { id: 'en-US', label: '美音' },
                          { id: 'en-GB', label: '英音' },
                        ] as Array<{ id: AccentType; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            onUpdateSettings({ accent: opt.id })
                            speakEnglish(
                              opt.id === 'en-US' ? 'American accent' : 'British accent',
                              opt.id,
                              { rate: settings.ttsRate, volume: settings.ttsVolume },
                            )
                          }}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                            settings.accent === opt.id
                              ? 'bg-indigo-500 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 dark:bg-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600 dark:text-gray-300">
                      打完每个英文单词即时发音
                    </span>
                    <Switch
                      checked={settings.wordPronounceOnFinish}
                      onChange={(v) => onUpdateSettings({ wordPronounceOnFinish: v })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600 dark:text-gray-300">切段自动朗读全文</span>
                    <Switch
                      checked={settings.ttsAutoRead}
                      onChange={(v) => onUpdateSettings({ ttsAutoRead: v })}
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>朗读倍速</span>
                      <span className="font-mono">{settings.ttsRate.toFixed(2)}x</span>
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
                </section>

                {/* Key sound */}
                <section className="space-y-3.5 border-t border-gray-100 pt-5 dark:border-gray-700/70">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200">按键音</h3>
                      <p className="text-xs text-gray-400">Web Audio 实时合成零延迟机械键盘音效</p>
                    </div>
                    <Switch
                      checked={settings.keySoundEnabled}
                      onChange={(v) => onUpdateSettings({ keySoundEnabled: v })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {SOUND_PROFILES.map((item) => {
                      const active = settings.keySoundProfile === item.id
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onUpdateSettings({ keySoundProfile: item.id, keySoundEnabled: true })
                            soundEngine.playKey(item.id, settings.keySoundVolume)
                          }}
                          className={`rounded-xl border p-3 text-left transition-all ${
                            active
                              ? 'border-indigo-400 bg-indigo-50/80 dark:border-indigo-500 dark:bg-indigo-500/15'
                              : 'border-gray-200/80 hover:border-indigo-200 dark:border-gray-700 dark:hover:border-gray-600'
                          }`}
                        >
                          <div className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                            {item.label}
                          </div>
                          <div className="mt-0.5 text-[11px] text-gray-400">{item.desc}</div>
                        </button>
                      )
                    })}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>按键音量</span>
                      <span className="font-mono">{Math.round(settings.keySoundVolume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={settings.keySoundVolume}
                      onChange={(e) => onUpdateSettings({ keySoundVolume: Number(e.target.value) })}
                      className="qwerty-range w-full"
                    />
                  </div>
                </section>

                {/* Effect sound */}
                <section className="space-y-3 border-t border-gray-100 pt-5 dark:border-gray-700/70">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200">效果音</h3>
                      <p className="text-xs text-gray-400">错键轻提示音与段落/全文完成和弦</p>
                    </div>
                    <Switch
                      checked={settings.effectSoundEnabled}
                      onChange={(v) => onUpdateSettings({ effectSoundEnabled: v })}
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>效果音量</span>
                      <span className="font-mono">
                        {Math.round(settings.effectSoundVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={settings.effectSoundVolume}
                      onChange={(e) =>
                        onUpdateSettings({ effectSoundVolume: Number(e.target.value) })
                      }
                      className="qwerty-range w-full"
                    />
                  </div>
                </section>
              </div>
            )}

            {tab === 'typing' && (
              <div className="space-y-5">
                <div className="rounded-xl bg-gray-50/80 p-4 dark:bg-gray-900/50">
                  <div className="mb-2.5 text-sm font-bold text-gray-700 dark:text-gray-200">
                    跟打纠错模式
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ typingMode: 'strict' })}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        settings.typingMode === 'strict'
                          ? 'border-indigo-400 bg-white shadow-sm dark:border-indigo-500 dark:bg-gray-800'
                          : 'border-transparent hover:bg-white/60 dark:hover:bg-gray-800/60'
                      }`}
                    >
                      <div className="text-xs font-semibold text-gray-800 dark:text-gray-100">
                        严格纠错（Qwerty 风格）
                      </div>
                      <div className="mt-1 text-[11px] leading-relaxed text-gray-400">
                        打错字母即停并震动当前单词，绝不因漏打空格导致整行串位。
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ typingMode: 'flow' })}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        settings.typingMode === 'flow'
                          ? 'border-indigo-400 bg-white shadow-sm dark:border-indigo-500 dark:bg-gray-800'
                          : 'border-transparent hover:bg-white/60 dark:hover:bg-gray-800/60'
                      }`}
                    >
                      <div className="text-xs font-semibold text-gray-800 dark:text-gray-100">
                        自由流式（Monkeytype 风格）
                      </div>
                      <div className="mt-1 text-[11px] leading-relaxed text-gray-400">
                        连续输入并标红错误字母，可随时按 Backspace 退格修正。
                      </div>
                    </button>
                  </div>

                  {settings.typingMode === 'strict' && (
                    <div className="mt-3 border-t border-gray-200/75 pt-3 dark:border-gray-700/70">
                      <div className="mb-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                        严格纠错 · 字母打错后的处理方式
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => onUpdateSettings({ strictErrorStrategy: 'retry-char' })}
                          className={`rounded-xl border p-2.5 text-left transition-all ${
                            settings.strictErrorStrategy === 'retry-char'
                              ? 'border-indigo-400 bg-white shadow-xs dark:border-indigo-500 dark:bg-gray-800'
                              : 'border-transparent bg-white/45 hover:bg-white/80 dark:bg-gray-800/40 dark:hover:bg-gray-800/70'
                          }`}
                        >
                          <div className="text-xs font-semibold text-gray-800 dark:text-gray-100">
                            原地改错（默认）
                          </div>
                          <div className="mt-0.5 text-[11px] leading-relaxed text-gray-400">
                            停在当前错字母处，按对这个字母后继续往下打。
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateSettings({ strictErrorStrategy: 'reset-word' })}
                          className={`rounded-xl border p-2.5 text-left transition-all ${
                            settings.strictErrorStrategy === 'reset-word'
                              ? 'border-indigo-400 bg-white shadow-xs dark:border-indigo-500 dark:bg-gray-800'
                              : 'border-transparent bg-white/45 hover:bg-white/80 dark:bg-gray-800/40 dark:hover:bg-gray-800/70'
                          }`}
                        >
                          <div className="text-xs font-semibold text-gray-800 dark:text-gray-100">
                            错词从头重打（强化记忆）
                          </div>
                          <div className="mt-0.5 text-[11px] leading-relaxed text-gray-400">
                            单词字母打错即闪红重置回首字母；标点符号打错仅原地改错，绝不重置整词。
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {[
                  {
                    key: 'includePunctuation' as const,
                    title: '敲击标点符号',
                    desc: '关闭后自动跳过逗号、句号、引号、撇号等标点，只专注敲字母与空格；开启时在「错词重打」下错打标点也仅原地改错。',
                  },
                  {
                    key: 'smartPunctuation' as const,
                    title: '智能标点匹配',
                    desc: '开启敲击标点时，自动兼容英文弯引号（’ / “”）与直引号（\' / "）以及破折号（— / -）。',
                  },
                  {
                    key: 'autoCase' as const,
                    title: '自动大小写（免按 Shift）',
                    desc: '开启后直接敲击小写字母即可自动匹配句首、专有名词与缩写的大小写，专注流畅输入。',
                  },
                  {
                    key: 'showWordGloss' as const,
                    title: '实时显示当前单词音标与词义',
                    desc: '在当前正在打的单词正下方单行展示 IPA 音标与简明中文词义，边跟打边记词。',
                  },
                  {
                    key: 'showNextPreview' as const,
                    title: '显示「下一段」快捷跳转按钮',
                    desc: '方便随时预览或跳过至下一段落。',
                  },
                  {
                    key: 'autoAdvanceParagraph' as const,
                    title: '段落完成后自动进入下一段',
                    desc: '适合连续长文一口气跟打到底；关闭则在每段结束弹出成绩报告。',
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 border-b border-gray-100 pb-4 last:border-b-0 dark:border-gray-700/60"
                  >
                    <div>
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {item.title}
                      </div>
                      <p className="mt-0.5 text-xs text-gray-400">{item.desc}</p>
                    </div>
                    <Switch
                      checked={settings[item.key]}
                      onChange={(v) => onUpdateSettings({ [item.key]: v })}
                    />
                  </div>
                ))}
              </div>
            )}

            {tab === 'display' && (
              <div className="space-y-6">
                {/* Typing Display Effect & Spotlight Color */}
                <div className="rounded-xl bg-gray-50/80 p-4 dark:bg-gray-900/50">
                  <div className="mb-2.5 text-sm font-bold text-gray-700 dark:text-gray-200">
                    打击视觉效果
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        {
                          id: 'typewriter',
                          title: '机械打字机聚焦（整词）',
                          desc: '当前正在打的整个单词居中放大高亮，前后单词缩小渐淡滑移',
                        },
                        {
                          id: 'classic',
                          title: '经典段落平铺',
                          desc: '多行全文平铺跟打，已打单词实时变绿推进',
                        },
                      ] as Array<{ id: DisplayEffect; title: string; desc: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ displayEffect: opt.id })}
                        className={`rounded-xl border p-3 text-left transition-all ${
                          settings.displayEffect === opt.id
                            ? 'border-indigo-400 bg-white shadow-sm dark:border-indigo-500 dark:bg-gray-800'
                            : 'border-transparent hover:bg-white/60 dark:hover:bg-gray-800/60'
                        }`}
                      >
                        <div className="text-xs font-semibold text-gray-800 dark:text-gray-100">
                          {opt.title}
                        </div>
                        <div className="mt-1 text-[11px] leading-relaxed text-gray-400">
                          {opt.desc}
                        </div>
                      </button>
                    ))}
                  </div>

                  {settings.displayEffect === 'typewriter' && (
                    <div className="mt-3.5 flex items-center justify-between border-t border-gray-200/70 pt-3 dark:border-gray-700/70">
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        焦点放大强调色
                      </span>
                      <div className="flex items-center gap-2">
                        {(
                          [
                            { id: 'indigo', label: '靛蓝', cls: 'bg-indigo-500' },
                            { id: 'amber', label: '琥珀金', cls: 'bg-amber-500' },
                            { id: 'emerald', label: '翡翠绿', cls: 'bg-emerald-500' },
                            { id: 'rose', label: '珊瑚玫', cls: 'bg-rose-500' },
                          ] as Array<{ id: SpotlightColor; label: string; cls: string }>
                        ).map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onUpdateSettings({ spotlightColor: c.id })}
                            title={c.label}
                            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-all ${
                              settings.spotlightColor === c.id
                                ? 'bg-white text-gray-800 shadow-xs ring-1 ring-indigo-400 dark:bg-gray-800 dark:text-gray-100'
                                : 'text-gray-500 hover:bg-white/70 dark:text-gray-400 dark:hover:bg-gray-800/60'
                            }`}
                          >
                            <span className={`h-2.5 w-2.5 rounded-full ${c.cls}`} />
                            <span>{c.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-sm text-gray-700 dark:text-gray-200">
                    <span>英文字体大小</span>
                    <span className="font-mono text-xs text-indigo-500">{settings.fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={42}
                    step={1}
                    value={settings.fontSize}
                    onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
                    className="qwerty-range w-full"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-sm text-gray-700 dark:text-gray-200">
                    <span>行距舒适度</span>
                    <span className="font-mono text-xs text-indigo-500">
                      {settings.lineHeight.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1.6}
                    max={2.4}
                    step={0.05}
                    value={settings.lineHeight}
                    onChange={(e) => onUpdateSettings({ lineHeight: Number(e.target.value) })}
                    className="qwerty-range w-full"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-sm text-gray-700 dark:text-gray-200">
                    <span>单词词义字号</span>
                    <span className="font-mono text-xs text-indigo-500">
                      {settings.translationFontSize}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={14}
                    max={22}
                    step={1}
                    value={settings.translationFontSize}
                    onChange={(e) =>
                      onUpdateSettings({ translationFontSize: Number(e.target.value) })
                    }
                    className="qwerty-range w-full"
                  />
                </div>

                <div>
                  <div className="mb-2 text-sm text-gray-700 dark:text-gray-200">英文字体风格</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'mono', label: '等宽字体 (Qwerty)' },
                        { id: 'sans', label: '现代无衬线 (Inter)' },
                        { id: 'serif', label: '经典衬线 (Georgia)' },
                      ] as Array<{ id: FontFamilyChoice; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ fontFamily: opt.id })}
                        className={`rounded-xl py-2 text-xs font-medium transition-colors ${
                          settings.fontFamily === opt.id
                            ? 'bg-indigo-500 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 dark:bg-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-2 text-sm text-gray-700 dark:text-gray-200">光标样式</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'underline', label: '下划线' },
                          { id: 'bar', label: '竖线' },
                          { id: 'block', label: '色块' },
                        ] as Array<{ id: CaretStyle; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onUpdateSettings({ caretStyle: opt.id })}
                          className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                            settings.caretStyle === opt.id
                              ? 'bg-indigo-500 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 dark:bg-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 text-sm text-gray-700 dark:text-gray-200">版心宽度</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'narrow', label: '紧凑' },
                          { id: 'medium', label: '标准' },
                          { id: 'wide', label: '宽屏' },
                        ] as Array<{ id: StageWidth; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onUpdateSettings({ stageWidth: opt.id })}
                          className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                            settings.stageWidth === opt.id
                              ? 'bg-indigo-500 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 dark:bg-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        fontSize: DEFAULT_SETTINGS.fontSize,
                        translationFontSize: DEFAULT_SETTINGS.translationFontSize,
                        lineHeight: DEFAULT_SETTINGS.lineHeight,
                        fontFamily: DEFAULT_SETTINGS.fontFamily,
                        caretStyle: DEFAULT_SETTINGS.caretStyle,
                        stageWidth: DEFAULT_SETTINGS.stageWidth,
                        displayEffect: DEFAULT_SETTINGS.displayEffect,
                        spotlightColor: DEFAULT_SETTINGS.spotlightColor,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-600"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>重置显示设置</span>
                  </button>
                </div>
              </div>
            )}

            {tab === 'data' && (
              <div className="space-y-6">
                <section className="space-y-2.5">
                  <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200">数据导出</h3>
                  <p className="text-xs leading-relaxed text-gray-400">
                    练习记录、英文错词本、设置与自定义文章全部保存在本地浏览器中，可随时导出为 JSON 备份。
                  </p>
                  <button
                    type="button"
                    onClick={handleExport}
                    className="qwerty-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-600"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>导出数据备份</span>
                  </button>
                </section>

                <section className="space-y-2.5 border-t border-gray-100 pt-5 dark:border-gray-700/70">
                  <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200">数据导入</h3>
                  <p className="text-xs leading-relaxed text-gray-400">
                    从先前导出的 Qwerty Prose JSON 备份文件中恢复全部数据。
                  </p>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>选择备份文件导入</span>
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handleImportFile(f)
                    }}
                  />
                </section>

                <section className="space-y-2.5 border-t border-gray-100 pt-5 dark:border-gray-700/70">
                  <h3 className="text-sm font-bold text-rose-500">清空练习记录</h3>
                  <p className="text-xs text-gray-400">
                    清空历史统计、热力图、错词本和文章进度（保留自定义导入文章和界面偏好）。
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onResetAllPracticeData()
                      showNotice('已清空全部历史练习记录与错词本')
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>清空练习统计</span>
                  </button>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

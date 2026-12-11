<div align="center">
  <img src="./public/favicon.svg" width="84" height="84" alt="Qwerty Prose Logo" />
  <h1>Qwerty Prose</h1>
  <p><strong>沉浸式英文文章与名著原著跟打工具 · Immersive English Prose & Classic Literature Typing Practice</strong></p>

  <p>
    <a href="https://github.com/deerweek/qwerty-prose/releases/latest">
      <img src="https://img.shields.io/github/v/release/deerweek/qwerty-prose?style=flat-square&color=6366f1&label=Download" alt="Download Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-4f46e5?style=flat-square" alt="Platforms" />
    <img src="https://img.shields.io/badge/React-19%20%2B%20TypeScript-3b82f6?style=flat-square" alt="React 19 + TypeScript" />
    <a href="./LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" alt="MIT License" />
    </a>
  </p>

  <p>
    <em>✨ 本项目在交互美学与打字心流体验上深受 <a href="https://github.com/RealKai42/qwerty-learner"><strong>Qwerty Learner</strong></a> 启发，面向「长篇英文文章与名著原著跟打」场景从零独立构建。</em>
  </p>
</div>

---

## 界面预览 · Preview

### 1. 整词打字机聚焦（Whole-Word Typewriter Spotlight）
大号舒适英文阅读卡 + 整词居中放大毛玻璃焦台 + 当前词实时音标与中文释义，支持 4 款聚焦配色与「打字机 / 经典段落」无缝切换。

![Whole-Word Typewriter Spotlight](./docs/screenshots/typewriter-spotlight.png)

### 2. 全文双语译文抽屉（`Ctrl+Shift+V`）与名著「精选 / 全文」切换
侧边非阻塞中英对照面板，无论是导入文章还是公版名著完整全文，均可自动实时翻译当前及后续段落，支持一键翻译整章。

![Bilingual Translation Drawer](./docs/screenshots/bilingual-drawer.png)

### 3. 本地原著导入：实时词典覆盖率扫描 + 自动补词 + 自动翻译全文
拖入 `.txt` / `.md` 英文原著或粘贴文章时，自动识别分章、检测离线词典缺失生词并一键联网补全音标与中文译文。

![Smart Import Modal](./docs/screenshots/import-enrichment.png)

---

## 快速下载 · Desktop Web App（原生安装包 · 无需开机自启）

前往 **[Releases 最新版本页面](https://github.com/deerweek/qwerty-prose/releases/latest)** 直接下载对应系统的**原生安装包**（内置独立运行环境，免装 Node.js，不添加开机自启项，退出即彻底关闭本地服务）：

| 操作系统 | 推荐原生安装包（免装 Node.js，双击即装） | 安装与启动方式 |
| :--- | :--- | :--- |
| **macOS (Apple Silicon M1–M4)** | [`Qwerty-Prose-macOS-arm64.dmg`](https://github.com/deerweek/qwerty-prose/releases/latest) | 双击打开 `.dmg`，拖入「应用程序」即可；右上角菜单栏 `⌨ QP` 支持独立窗口与 `⌘Q` 彻底关服 |
| **macOS (Intel x64)** | [`Qwerty-Prose-macOS-x64.dmg`](https://github.com/deerweek/qwerty-prose/releases/latest) | 专供 Intel 芯片 Mac，双击 `.dmg` 拖入「应用程序」开箱即用 |
| **Windows (x64)** | [`Qwerty-Prose-Windows-x64-Setup.exe`](https://github.com/deerweek/qwerty-prose/releases/latest) | 双击向导安装（免管理员权限），自动生成桌面快捷方式、开始菜单与卸载程序 |
| **Linux (Debian / Ubuntu)** | [`Qwerty-Prose-Linux-x64.deb`](https://github.com/deerweek/qwerty-prose/releases/latest) | 双击软件商店安装或 `sudo apt install ./Qwerty-Prose-Linux-x64.deb`，自动注册应用菜单图标 |
| **Linux (全发行版单文件)** | [`Qwerty-Prose-Linux-x64.AppImage`](https://github.com/deerweek/qwerty-prose/releases/latest) | `chmod +x` 后双击直接运行（支持 Fedora / Arch / Ubuntu 等） |

<details>
<summary>绿色免安装轻量版（~3–4 MB 压缩包，需本机已装 Node.js 18+）</summary>

- **macOS（M 芯片 + Intel 通用）**：`Qwerty-Prose-macOS-Universal-Lite.zip`
- **Windows**：`Qwerty-Prose-Windows-Lite.zip`
- **Linux**：`Qwerty-Prose-Linux-Lite.tar.gz`

</details>

> **首次打开安全提示说明**：本项目为个人开源应用，未使用商业付费签名证书。macOS 首次双击若提示“无法验证开发者”，请右键应用选择「打开」或在终端执行 `xattr -cr "/Applications/Qwerty Prose.app"`；Windows SmartScreen 弹窗点「更多信息」→「仍要运行」即可。

---

## 核心特性 · Features

- **整词打字机聚焦模式（Typewriter Spotlight）**：正在输入的完整单词居中放大并带有呼吸感高亮焦台，前后单词按距离渐隐平滑滑动，下方配有动态机械标尺与 `Space ␣` 提示。
- **Auto-Case (`Aa`) 自动大小写**：开启后无需频繁按住 `Shift`，敲击小写字母即可平滑匹配句首大写、专有名词与缩写词（如 `LORD`、`Gatsby`）。
- **内置 32 篇精选 + 13 部公版英文名著完整全文（926,000+ 词）**：
  - 完整全文支持「精选片段 / 完整全文」随时一键切换、独立记忆阅读进度与分章检索：
  - *The Great Gatsby*（9 章）、*The Divine Comedy*（地狱/炼狱/天堂 100 歌）、*The Holy Bible KJV*（331 章）、*Pride and Prejudice*（61 章）、*The Picture of Dorian Gray*（21 章）、*A Room with a View*（20 章）、*Walden*（13 章）、*Meditations*（12 卷）、*The Adventures of Sherlock Holmes*（12 篇）、*Alice's Adventures in Wonderland*（12 章）、*The Art of War*（13 篇）、*Apology of Socrates*、*JFK Inaugural Address*。
  - 同时收录林肯葛底斯堡演说、乔布斯斯坦福演讲、马丁·路德·金、J.K. 罗琳、雅思/托福/考研精读与经典散文。
- **三层混合中英词典引擎（99.3%+ 离线覆盖 + 真正自动在线补全）**：
  - 核心高频精校词库 + **33,467 词 / 11,082 不规则变形**离线中文词典（MIT ECDICT）+ 自动词形还原（含古典诗歌缩略词与圣经 `-eth`/`-est` 古语形态）；
  - 导入文本时自动扫描缺失生词并一键批量联网补全（美音/英音音标 + 中文释义），打字过程中自动前瞻预取下一段生词并永久写入本地缓存。
- **自动全文中文翻译**：导入无译文的英文文章/小说时自动生成段落中文对照；打开右侧「全文译文」（`Ctrl+Shift+V`）即可随时查看或一键补全整章译文。
- **沉浸式辅助功能**：Web Audio 合成 4 种机械轴体音效、美音/英音朗读（`Ctrl+J`）、默写模式（`Ctrl+V` / `Tab` 临时偷看）、词级错题本专项重练、历史数据曲线与深浅主题切换。

---

## 本地开发与自行打包 · Development

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器
npm run dev

# 3. 生产构建并启动独立节点服务（http://localhost:5179）
npm run build
npm start

# 4. 本地打包桌面应用
npm run package:mac     # 生成 macOS 原生 Qwerty Prose.app
npm run package:win     # 生成 Windows 压缩包 (release/)
npm run package:linux   # 生成 Linux 压缩包 (release/)
npm run package:all     # 一次性生成三端轻量包 (release/)
```

---

## 致谢与声明 · Acknowledgements

- **设计灵感来源**：本项目核心视觉风格与沉浸式打字理念深受开源项目 **[Qwerty Learner](https://github.com/RealKai42/qwerty-learner)**（by [@RealKai42](https://github.com/RealKai42)）启发，在此致以诚挚敬意。代码仓库为独立从零实现，采用 MIT 协议开源。
- **离线词典数据**：基于 MIT 协议的开源词典项目 **[ECDICT](https://github.com/skywind3000/ECDICT)** 构建。
- **公版名著文本**：内置 13 部完整全文均来自 **[Project Gutenberg](https://www.gutenberg.org/)** 公有领域版本；受版权保护的现代作品不内置原文，你可通过内置的本地导入器拖入自己的正版 `.txt` / `.md` 电子书进行练习。

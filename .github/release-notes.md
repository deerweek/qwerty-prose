## Qwerty Prose v1.0.0 — 沉浸式英文文章与名著原著跟打桌面 Web 应用

> Inspired by [Qwerty Learner](https://github.com/RealKai42/qwerty-learner)

### 下载说明（支持 macOS / Windows / Linux，无需开机自启、双击即用）

| 平台 | 免装 Node.js 独立版（推荐，解压即用） | 轻量版（~3–4 MB，需本机已装 Node.js 18+） |
| :--- | :--- | :--- |
| **macOS (Apple Silicon)** | `Qwerty-Prose-macOS-arm64-Standalone.zip` | `Qwerty-Prose-macOS-arm64-Lite.zip` |
| **Windows (x64)** | `Qwerty-Prose-Windows-x64-Standalone.zip` | `Qwerty-Prose-Windows-Lite.zip` |
| **Linux (x64)** | `Qwerty-Prose-Linux-x64-Standalone.tar.gz` | `Qwerty-Prose-Linux-Lite.tar.gz` |

### 使用方式
- **macOS**：解压后将 `Qwerty Prose.app` 拖到桌面或「应用程序」，双击即可静默启服并打开浏览器；右上角菜单栏 `⌨ QP` 支持一键切换「Chrome 独立窗口」或 `⌘Q` 彻底关闭服务。
  - *首次打开若系统提示“无法验证开发者”，请在右键菜单选择「打开」或运行 `xattr -cr "Qwerty Prose.app"`。*
- **Windows**：解压后双击 `Qwerty Prose.vbs`（无黑框静默启动）或 `Qwerty Prose (App Window).vbs`（独立应用窗口）；双击 `Create Desktop Shortcut.vbs` 可在桌面生成带图标的快捷方式；结束后双击 `Stop Qwerty Prose.vbs` 优雅关服。
- **Linux**：解压后运行 `./qwerty-prose.sh`（或 `./qwerty-prose.sh --app`）；运行 `./install-desktop-entry.sh` 可注册系统应用菜单图标（GNOME / KDE）。

### 核心特性
- ⌨️ **整词打字机聚焦（Typewriter Spotlight）**：正在敲击的完整英文单词居中放大聚焦，前后词渐隐滑动，支持 4 款主题配色与经典段落模式切换
- 🔤 **Auto-Case (`Aa`) 自动大小写**：免按 `Shift` 流畅击打句首与专有名词
- 📚 **32 篇精选 + 13 部公版英文名著完整全文（92 万+ 词）**：《了不起的盖茨比》《但丁神曲》《圣经 KJV》《傲慢与偏见》《道林·格雷的画像》《瓦尔登湖》《沉思录》《福尔摩斯》《爱丽丝梦游仙境》《孙子兵法》等，支持「精选 / 全文」一键切换
- 📖 **33,467 词离线中英词典 + 自动在线补词 + 自动段落全文翻译**：导入自定义英文文章/小说时自动扫描补全缺失生词和中文段落译文，并持久化缓存到本地

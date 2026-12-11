## Qwerty Prose v1.0.1 — 原生跨平台安装包 + 纠错与快捷键细节打磨

> Inspired by [Qwerty Learner](https://github.com/RealKai42/qwerty-learner)

### 立即下载原生安装包（内置运行环境，免装 Node.js，双击即装）

| 操作系统 | 推荐原生安装包（直接安装，无需解压折腾） | 安装与启动方式 |
| :--- | :--- | :--- |
| **macOS (Apple Silicon M1–M4)** | **`Qwerty-Prose-macOS-arm64.dmg`** | 双击挂载镜像 → 将 `Qwerty Prose.app` 拖入「应用程序」→ 双击打开（菜单栏 `⌨ QP` / `⌘Q` 彻底退出） |
| **macOS (Intel x64)** | **`Qwerty-Prose-macOS-x64.dmg`** | 专供 Intel 芯片 Mac，双击挂载拖入「应用程序」即用（内置独立 x64 运行时，免装 Node.js） |
| **Windows (x64)** | **`Qwerty-Prose-Windows-x64-Setup.exe`** | 双击运行安装向导（免管理员权限），自动生成桌面图标、开始菜单与控制面板卸载项 |
| **Linux (Debian / Ubuntu)** | **`Qwerty-Prose-Linux-x64.deb`** | 双击软件商店安装或 `sudo apt install ./Qwerty-Prose-Linux-x64.deb`，自动注册应用图标 |
| **Linux (通用单文件)** | **`Qwerty-Prose-Linux-x64.AppImage`** | `chmod +x` 后双击直接运行，适合 Fedora / Arch / openSUSE 等全发行版 |

> **绿色轻量便携版（~3–4 MB，需本机已装 Node.js 18+）**：页面下方附件同时保留 `Qwerty-Prose-macOS-Universal-Lite.zip`（支持 M 芯片 + Intel 双架构）、`Qwerty-Prose-Windows-Lite.zip`、`Qwerty-Prose-Linux-Lite.tar.gz` 供开发者按需取用。
>
> **首次运行安全提示说明**：本项目为个人开源免费应用，未使用付费商业代码签名证书。macOS 首次打开若提示“无法验证开发者”，请右键点击应用选择「打开」或运行 `xattr -cr "/Applications/Qwerty Prose.app"`；Windows SmartScreen 提示时点击「更多信息」→「仍要运行」即可。

---

### 本次版本更新内容（v1.0.1）
- 📦 **全面升级三端原生软件包**：提供 macOS `.dmg`、Windows `Setup.exe` 安装向导、Linux `.deb` 与单文件 `.AppImage`，全部内置 Node.js 运行时，开箱即用，不写入开机自启。
- 🔁 **严格纠错新增「错词从头重打」子选项**：顶部盾牌弹层与「设置 → 高级设置」可自由切换 **原地改错** / **错词重打**；开启后字母打错立即闪红轻震并将光标无延迟重置至首字母（零吞键、保留词首左引号）。
- ✍️ **新增「敲击标点符号」开关 + 标点误触保护**：
  - 关闭后进入 **免打标点模式**：原文保留淡化标点便于阅读与查词，光标自动跳过逗号、句号、引号、撇号与破折号（并折叠独立破折号周围多余空格）。
  - 开启标点 + 开启「错词重打」时，**标点符号打错仅原地改错，绝不重置已敲完的单词**。
- ⏎ **段末按 `Enter` 直通下一段**：完成段落后直接按 **`Enter`** 即可无缝进入下一段并自动聚焦开打，全程无需动鼠标。

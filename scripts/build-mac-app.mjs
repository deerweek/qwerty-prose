#!/usr/bin/env node
/**
 * Builds a completely self-contained macOS `.app` bundle (`Qwerty Prose.app`)
 * right in the project root. Double-clicking it silently boots the bundled
 * production Node server (static `dist/` + `/api/dict` + `/api/translate`)
 * and opens the Web App immediately — zero Terminal windows, zero auto-start
 * on boot, clean shutdown on Quit (⌘Q).
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')

const APP_NAME = 'Qwerty Prose'
const APP_BUNDLE = path.join(ROOT, `${APP_NAME}.app`)
const CONTENTS_DIR = path.join(APP_BUNDLE, 'Contents')
const MACOS_DIR = path.join(CONTENTS_DIR, 'MacOS')
const RESOURCES_DIR = path.join(CONTENTS_DIR, 'Resources')
const EMBEDDED_APP_DIR = path.join(RESOURCES_DIR, 'app')
const EXECUTABLE_NAME = 'QwertyProseLauncher'

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, {
    cwd: ROOT,
    stdio: 'inherit',
    ...opts,
  })
}

function detectMacSdk() {
  const preferred = [
    '/Library/Developer/CommandLineTools/SDKs/MacOSX.sdk',
    '/Library/Developer/CommandLineTools/SDKs/MacOSX15.5.sdk',
    '/Library/Developer/CommandLineTools/SDKs/MacOSX15.sdk',
  ]
  for (const sdk of preferred) {
    if (fs.existsSync(sdk)) return sdk
  }
  try {
    return execFileSync('xcrun', ['--sdk', 'macosx', '--show-sdk-path'], {
      encoding: 'utf8',
    }).trim()
  } catch {
    return null
  }
}

const MAC_SDK = detectMacSdk()

function compileSwift(sourcePath, outputPath, arch = 'native') {
  const compileTarget = (targetTriple, outBin) => {
    const args = ['-O']
    if (MAC_SDK) args.push('-sdk', MAC_SDK)
    if (targetTriple) args.push('-target', targetTriple)
    args.push(sourcePath, '-framework', 'AppKit', '-o', outBin)
    run('swiftc', args)
  }

  if (arch === 'universal') {
    const armOut = `${outputPath}.arm64`
    const x64Out = `${outputPath}.x64`
    compileTarget('arm64-apple-macos13.0', armOut)
    compileTarget('x86_64-apple-macos13.0', x64Out)
    run('lipo', ['-create', armOut, x64Out, '-output', outputPath])
    fs.rmSync(armOut, { force: true })
    fs.rmSync(x64Out, { force: true })
  } else if (arch === 'x64' || arch === 'x86_64') {
    compileTarget('x86_64-apple-macos13.0', outputPath)
  } else if (arch === 'arm64') {
    compileTarget('arm64-apple-macos13.0', outputPath)
  } else {
    compileTarget(null, outputPath)
  }
}

const ICON_RENDERER_SWIFT = String.raw`
import AppKit
import CoreGraphics
import Foundation

guard CommandLine.arguments.count >= 2 else {
  fputs("Usage: renderIcon <output.png>\n", stderr)
  exit(1)
}
let outPath = CommandLine.arguments[1]
let size: CGFloat = 1024
let intSize = Int(size)

guard let rep = NSBitmapImageRep(
  bitmapDataPlanes: nil,
  pixelsWide: intSize,
  pixelsHigh: intSize,
  bitsPerSample: 8,
  samplesPerPixel: 4,
  hasAlpha: true,
  isPlanar: false,
  colorSpaceName: .deviceRGB,
  bytesPerRow: 0,
  bitsPerPixel: 0
) else {
  fputs("Failed to allocate bitmap\n", stderr)
  exit(1)
}

NSGraphicsContext.saveGraphicsState()
guard let nsCtx = NSGraphicsContext(bitmapImageRep: rep) else { exit(1) }
NSGraphicsContext.current = nsCtx
let ctx = nsCtx.cgContext
ctx.setAllowsAntialiasing(true)
ctx.setShouldAntialias(true)

// macOS Big Sur / Sonoma standard icon grid padding (100px margin on 1024 canvas)
let pad: CGFloat = 100
let cardRect = CGRect(x: pad, y: pad, width: size - pad * 2, height: size - pad * 2)
let radius: CGFloat = 186

func makeColor(_ hex: UInt32, alpha: CGFloat = 1.0) -> CGColor {
  let r = CGFloat((hex >> 16) & 0xFF) / 255.0
  let g = CGFloat((hex >> 8) & 0xFF) / 255.0
  let b = CGFloat(hex & 0xFF) / 255.0
  return CGColor(srgbRed: r, green: g, blue: b, alpha: alpha)
}

let colorSpace = CGColorSpace(name: CGColorSpace.sRGB)!

// Soft ambient drop shadow behind squircle
ctx.saveGState()
let squircle = CGPath(roundedRect: cardRect, cornerWidth: radius, cornerHeight: radius, transform: nil)
ctx.setShadow(offset: CGSize(width: 0, height: -18), blur: 40, color: makeColor(0x1E1B4B, alpha: 0.30))
ctx.addPath(squircle)
ctx.setFillColor(makeColor(0xF8FAFC))
ctx.fillPath()
ctx.restoreGState()

// Background crisp ivory-indigo frosted card gradient
ctx.saveGState()
ctx.addPath(squircle)
ctx.clip()
let bgColors = [makeColor(0xFFFFFF), makeColor(0xEEF2FF), makeColor(0xE0E7FF)] as CFArray
if let bgGrad = CGGradient(colorsSpace: colorSpace, colors: bgColors, locations: [0.0, 0.58, 1.0]) {
  ctx.drawLinearGradient(
    bgGrad,
    start: CGPoint(x: size * 0.25, y: size - pad),
    end: CGPoint(x: size * 0.75, y: pad),
    options: []
  )
}

// Subtle top highlight sheen
let sheenColors = [makeColor(0xFFFFFF, alpha: 0.72), makeColor(0xFFFFFF, alpha: 0.0)] as CFArray
if let sheenGrad = CGGradient(colorsSpace: colorSpace, colors: sheenColors, locations: [0.0, 1.0]) {
  ctx.drawLinearGradient(
    sheenGrad,
    start: CGPoint(x: size / 2, y: size - pad),
    end: CGPoint(x: size / 2, y: size * 0.56),
    options: []
  )
}
ctx.restoreGState()

// Delicate border ring
ctx.saveGState()
ctx.addPath(squircle)
ctx.setStrokeColor(makeColor(0xC7D2FE, alpha: 0.85))
ctx.setLineWidth(6)
ctx.strokePath()
ctx.restoreGState()

// Draw Qwerty Prose 3D stacked isometric emblem (coordinates mapped from 64x64 favicon.svg, flipped Y)
let emblemScale: CGFloat = 10.6
let offsetX: CGFloat = (size - 64.0 * emblemScale) / 2.0
let offsetY: CGFloat = (size - 64.0 * emblemScale) / 2.0

func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint {
  return CGPoint(x: offsetX + x * emblemScale, y: size - (offsetY + y * emblemScale))
}

// Soft glow beneath emblem
ctx.saveGState()
ctx.setShadow(offset: CGSize(width: 0, height: -20), blur: 36, color: makeColor(0x4F46E5, alpha: 0.34))

// Lower body (full)
let bodyPath = CGMutablePath()
bodyPath.move(to: pt(10, 31.5))
bodyPath.addLine(to: pt(32, 45))
bodyPath.addLine(to: pt(54, 31.5))
bodyPath.addLine(to: pt(51, 43.5))
bodyPath.addCurve(to: pt(48.2, 47.1), control1: pt(50.6, 45), control2: pt(49.6, 46.3))
bodyPath.addLine(to: pt(34.5, 55.2))
bodyPath.addCurve(to: pt(29.5, 55.2), control1: pt(33, 56.1), control2: pt(31, 56.1))
bodyPath.addLine(to: pt(15.8, 47.1))
bodyPath.addCurve(to: pt(13, 43.5), control1: pt(14.4, 46.3), control2: pt(13.4, 45))
bodyPath.closeSubpath()

ctx.addPath(bodyPath)
ctx.setFillColor(makeColor(0x4F46E5))
ctx.fillPath()
ctx.restoreGState()

// Left facet gradient
ctx.saveGState()
ctx.addPath(bodyPath)
ctx.clip()
if let leftGrad = CGGradient(
  colorsSpace: colorSpace,
  colors: [makeColor(0x6366F1), makeColor(0x4F46E5)] as CFArray,
  locations: [0.0, 1.0]
) {
  ctx.drawLinearGradient(leftGrad, start: pt(8, 30), end: pt(32, 56), options: [])
}
ctx.restoreGState()

// Right darker facet
let rightPath = CGMutablePath()
rightPath.move(to: pt(32, 45))
rightPath.addLine(to: pt(54, 31.5))
rightPath.addLine(to: pt(51, 43.5))
rightPath.addCurve(to: pt(48.2, 47.1), control1: pt(50.6, 45), control2: pt(49.6, 46.3))
rightPath.addLine(to: pt(34.5, 55.2))
rightPath.addCurve(to: pt(32, 55.9), control1: pt(33.7, 55.7), control2: pt(32.9, 55.9))
rightPath.closeSubpath()

ctx.saveGState()
ctx.addPath(rightPath)
ctx.clip()
if let rightGrad = CGGradient(
  colorsSpace: colorSpace,
  colors: [makeColor(0x4F46E5), makeColor(0x3730A3)] as CFArray,
  locations: [0.0, 1.0]
) {
  ctx.drawLinearGradient(rightGrad, start: pt(32, 42), end: pt(56, 52), options: [])
}
ctx.restoreGState()

// Top luminous diamond face
let topPath = CGMutablePath()
topPath.move(to: pt(29.4, 9.5))
topPath.addCurve(to: pt(34.6, 9.5), control1: pt(31, 8.5), control2: pt(33, 8.5))
topPath.addLine(to: pt(51.8, 20.1))
topPath.addCurve(to: pt(51.8, 26.2), control1: pt(54.1, 21.5), control2: pt(54.1, 24.8))
topPath.addLine(to: pt(34.6, 36.8))
topPath.addCurve(to: pt(29.4, 36.8), control1: pt(33, 37.8), control2: pt(31, 37.8))
topPath.addLine(to: pt(12.2, 26.2))
topPath.addCurve(to: pt(12.2, 20.1), control1: pt(9.9, 24.8), control2: pt(9.9, 21.5))
topPath.closeSubpath()

ctx.saveGState()
ctx.addPath(topPath)
ctx.clip()
if let topGrad = CGGradient(
  colorsSpace: colorSpace,
  colors: [makeColor(0x818CF8), makeColor(0x6366F1)] as CFArray,
  locations: [0.0, 1.0]
) {
  ctx.drawLinearGradient(topGrad, start: pt(12, 8), end: pt(52, 42), options: [])
}
ctx.restoreGState()

// Crisp white prose lines on top face
ctx.saveGState()
ctx.setStrokeColor(makeColor(0xFFFFFF, alpha: 0.94))
ctx.setLineCap(.round)
ctx.setLineJoin(.round)
ctx.setLineWidth(2.4 * emblemScale)
ctx.beginPath()
ctx.move(to: pt(24, 22.8))
ctx.addLine(to: pt(31.8, 18.2))
ctx.addLine(to: pt(39.6, 22.8))
ctx.move(to: pt(27.4, 25.0))
ctx.addLine(to: pt(35.4, 20.3))
ctx.strokePath()

ctx.setStrokeColor(makeColor(0xFFFFFF, alpha: 0.72))
ctx.setLineWidth(2.2 * emblemScale)
ctx.beginPath()
ctx.move(to: pt(29, 28.5))
ctx.addLine(to: pt(35, 25.0))
ctx.strokePath()
ctx.restoreGState()

NSGraphicsContext.restoreGraphicsState()

guard let pngData = rep.representation(using: .png, properties: [:]) else {
  fputs("Failed to encode PNG\n", stderr)
  exit(1)
}
try pngData.write(to: URL(fileURLWithPath: outPath))
`

const LAUNCHER_SWIFT = String.raw`
import AppKit
import Darwin
import Foundation

final class AppDelegate: NSObject, NSApplicationDelegate {
  private var statusItem: NSStatusItem?
  private var serverProcess: Process?
  private var activePort: Int = 5179
  private var ownsServer: Bool = false
  private var serverReady: Bool = false

  private let preferredPorts = Array(5179...5189)
  private let logPath = "/tmp/qwerty-prose-app.log"

  func applicationDidFinishLaunching(_ notification: Notification) {
    setupMainMenu()
    setupStatusItem()
    bootAndOpen()
  }

  func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
    if serverReady {
      openInDefaultBrowser()
    } else {
      bootAndOpen()
    }
    return true
  }

  func applicationWillTerminate(_ notification: Notification) {
    stopOwnedServer()
  }

  private func setupMainMenu() {
    let mainMenu = NSMenu()
    let appMenuItem = NSMenuItem()
    mainMenu.addItem(appMenuItem)

    let appMenu = NSMenu()
    let openItem = NSMenuItem(
      title: "打开 Qwerty Prose",
      action: #selector(handleOpenDefault),
      keyEquivalent: "o"
    )
    openItem.target = self
    appMenu.addItem(openItem)

    let winItem = NSMenuItem(
      title: "以独立窗口打开 (Chrome App)",
      action: #selector(handleOpenChromeApp),
      keyEquivalent: "n"
    )
    winItem.target = self
    appMenu.addItem(winItem)

    appMenu.addItem(.separator())

    let quitMenuItem = NSMenuItem(
      title: "退出 Qwerty Prose",
      action: #selector(handleQuit),
      keyEquivalent: "q"
    )
    quitMenuItem.target = self
    appMenu.addItem(quitMenuItem)
    appMenuItem.submenu = appMenu
    NSApp.mainMenu = mainMenu
  }

  private func setupStatusItem() {
    let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
    if let button = item.button {
      if let symbol = NSImage(systemSymbolName: "keyboard", accessibilityDescription: "Qwerty Prose") {
        symbol.isTemplate = true
        button.image = symbol
        button.imagePosition = .imageLeading
        button.title = " QP"
      } else {
        button.title = "Qwerty Prose"
      }
      button.toolTip = "Qwerty Prose 本地英文跟打服务"
    }
    statusItem = item
    refreshStatusMenu()
  }

  private func refreshStatusMenu() {
    let menu = NSMenu()

    let statusTitle = serverReady
      ? "运行中 · http://localhost:\(activePort)/"
      : "正在启动本地服务…"
    let statusEntry = NSMenuItem(title: statusTitle, action: nil, keyEquivalent: "")
    statusEntry.isEnabled = false
    menu.addItem(statusEntry)
    menu.addItem(.separator())

    let openDefault = NSMenuItem(
      title: "打开 Qwerty Prose（默认浏览器）",
      action: #selector(handleOpenDefault),
      keyEquivalent: "o"
    )
    openDefault.target = self
    menu.addItem(openDefault)

    if chromeInstalled() {
      let openChrome = NSMenuItem(
        title: "以独立应用窗口打开（Chrome App）",
        action: #selector(handleOpenChromeApp),
        keyEquivalent: "n"
      )
      openChrome.target = self
      menu.addItem(openChrome)
    }

    let copyUrl = NSMenuItem(
      title: "复制本地网址",
      action: #selector(handleCopyUrl),
      keyEquivalent: "c"
    )
    copyUrl.target = self
    menu.addItem(copyUrl)

    menu.addItem(.separator())

    let quitLabel = ownsServer ? "退出并关闭本地服务" : "退出启动器"
    let quitItem = NSMenuItem(title: quitLabel, action: #selector(handleQuit), keyEquivalent: "q")
    quitItem.target = self
    menu.addItem(quitItem)

    statusItem?.menu = menu
  }

  private func bootAndOpen() {
    DispatchQueue.global(qos: .userInitiated).async { [weak self] in
      guard let self = self else { return }

      // 1) If Qwerty Prose is already serving on 5179, reuse it immediately!
      if self.checkHealth(port: 5179) {
        DispatchQueue.main.async {
          self.activePort = 5179
          self.ownsServer = false
          self.serverReady = true
          self.refreshStatusMenu()
          self.openInDefaultBrowser()
        }
        return
      }

      // 2) Resolve Node binary cleanly (Finder launches don't inherit ~/.zshrc PATH)
      guard let nodeBin = self.resolveNodeBinary() else {
        DispatchQueue.main.async {
          self.showAlert(
            title: "未找到 Node.js 运行环境",
            info: "请确认本机已安装 Node.js（支持 /usr/local/bin/node、Homebrew 或 nvm）。"
          )
          NSApp.terminate(nil)
        }
        return
      }

      // 3) Locate bundled server & dist inside Qwerty Prose.app/Contents/Resources/app
      guard let resPath = Bundle.main.resourcePath else {
        DispatchQueue.main.async {
          self.showAlert(title: "应用资源缺失", info: "无法定位 Qwerty Prose.app 内部资源目录。")
          NSApp.terminate(nil)
        }
        return
      }
      let appRoot = (resPath as NSString).appendingPathComponent("app")
      let serverScript = (appRoot as NSString).appendingPathComponent("server/standalone.mjs")
      let distDir = (appRoot as NSString).appendingPathComponent("dist")

      guard FileManager.default.fileExists(atPath: serverScript) else {
        DispatchQueue.main.async {
          self.showAlert(title: "服务脚本缺失", info: "未找到 \(serverScript)，请重新运行 npm run package:mac。")
          NSApp.terminate(nil)
        }
        return
      }

      // 4) Pick first free port starting from 5179 (keeps localStorage identical!)
      let chosenPort = self.findAvailablePort() ?? 5179

      let proc = Process()
      proc.executableURL = URL(fileURLWithPath: nodeBin)
      proc.arguments = [serverScript]
      proc.currentDirectoryURL = URL(fileURLWithPath: appRoot)

      var env = ProcessInfo.processInfo.environment
      env["PORT"] = String(chosenPort)
      env["HOST"] = "127.0.0.1"
      env["QWERTY_DIST_DIR"] = distDir
      proc.environment = env

      FileManager.default.createFile(atPath: self.logPath, contents: nil)
      if let logHandle = FileHandle(forWritingAtPath: self.logPath) {
        logHandle.truncateFile(atOffset: 0)
        proc.standardOutput = logHandle
        proc.standardError = logHandle
      }

      do {
        try proc.run()
      } catch {
        DispatchQueue.main.async {
          self.showAlert(title: "本地服务启动失败", info: error.localizedDescription)
          NSApp.terminate(nil)
        }
        return
      }

      self.serverProcess = proc
      self.activePort = chosenPort
      self.ownsServer = true

      // 5) Poll /api/health until ready (typically 120–250ms)
      let deadline = Date().addingTimeInterval(8.0)
      var ready = false
      while Date() < deadline && proc.isRunning {
        if self.checkHealth(port: chosenPort) {
          ready = true
          break
        }
        Thread.sleep(forTimeInterval: 0.06)
      }

      DispatchQueue.main.async {
        if ready {
          self.serverReady = true
          self.refreshStatusMenu()
          self.openInDefaultBrowser()
        } else {
          self.stopOwnedServer()
          self.showAlert(
            title: "Qwerty Prose 启动超时",
            info: "本地服务未能在端口 \(chosenPort) 就绪，详情见日志：\(self.logPath)"
          )
          NSApp.terminate(nil)
        }
      }
    }
  }

  private func resolveNodeBinary() -> String? {
    let fm = FileManager.default
    let home = fm.homeDirectoryForCurrentUser.path
    var candidates: [String] = []

    // 1) Prefer Node.js runtime bundled directly inside Qwerty Prose.app (Standalone Edition)
    if let resPath = Bundle.main.resourcePath {
      candidates.append((resPath as NSString).appendingPathComponent("runtime/node"))
    }

    // 2) Fall back to system-installed Node.js (Lite Edition)
    candidates.append(contentsOf: [
      "/usr/local/bin/node",
      "/opt/homebrew/bin/node",
      "\(home)/.volta/bin/node",
      "\(home)/.asdf/shims/node",
      "/usr/bin/node",
    ])

    // Check nvm versions sorted descending
    let nvmDir = "\(home)/.nvm/versions/node"
    if let versions = try? fm.contentsOfDirectory(atPath: nvmDir) {
      for v in versions.sorted().reversed() {
        candidates.append("\(nvmDir)/\(v)/bin/node")
      }
    }

    for path in candidates where fm.isExecutableFile(atPath: path) {
      return path
    }

    // Fallback: ask login zsh
    let probe = Process()
    probe.executableURL = URL(fileURLWithPath: "/bin/zsh")
    probe.arguments = ["-lc", "command -v node"]
    let pipe = Pipe()
    probe.standardOutput = pipe
    probe.standardError = Pipe()
    if (try? probe.run()) != nil {
      probe.waitUntilExit()
      let data = pipe.fileHandleForReading.readDataToEndOfFile()
      let found = String(data: data, encoding: .utf8)?
        .trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
      if !found.isEmpty && fm.isExecutableFile(atPath: found) {
        return found
      }
    }
    return nil
  }

  private func findAvailablePort() -> Int? {
    for port in preferredPorts {
      if isPortFree(port: port) {
        return port
      }
    }
    return nil
  }

  private func isPortFree(port: Int) -> Bool {
    let sock = socket(AF_INET, SOCK_STREAM, 0)
    if sock < 0 { return false }
    defer { close(sock) }

    var reuse: Int32 = 1
    setsockopt(sock, SOL_SOCKET, SO_REUSEADDR, &reuse, socklen_t(MemoryLayout<Int32>.size))

    var addr = sockaddr_in()
    addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
    addr.sin_family = sa_family_t(AF_INET)
    addr.sin_port = in_port_t(port).bigEndian
    addr.sin_addr = in_addr(s_addr: inet_addr("127.0.0.1"))

    let bindResult = withUnsafePointer(to: &addr) {
      $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
        Darwin.bind(sock, $0, socklen_t(MemoryLayout<sockaddr_in>.size))
      }
    }
    return bindResult == 0
  }

  private func checkHealth(port: Int) -> Bool {
    guard let url = URL(string: "http://127.0.0.1:\(port)/api/health") else { return false }
    var req = URLRequest(url: url, timeoutInterval: 0.4)
    req.cachePolicy = .reloadIgnoringLocalCacheData

    let sem = DispatchSemaphore(value: 0)
    var ok = false
    let task = URLSession.shared.dataTask(with: req) { data, resp, _ in
      if let http = resp as? HTTPURLResponse, http.statusCode == 200,
         let data = data,
         let text = String(data: data, encoding: .utf8),
         text.contains("qwerty-prose") {
        ok = true
      }
      sem.signal()
    }
    task.resume()
    _ = sem.wait(timeout: .now() + 0.5)
    return ok
  }

  private func currentUrlString() -> String {
    return "http://localhost:\(activePort)/"
  }

  private func chromeInstalled() -> Bool {
    return FileManager.default.fileExists(atPath: "/Applications/Google Chrome.app")
  }

  private func openInDefaultBrowser() {
    guard let url = URL(string: currentUrlString()) else { return }
    NSWorkspace.shared.open(url)
  }

  private func openInChromeAppWindow() {
    let proc = Process()
    proc.executableURL = URL(fileURLWithPath: "/usr/bin/open")
    proc.arguments = ["-na", "Google Chrome", "--args", "--app=\(currentUrlString())"]
    try? proc.run()
  }

  private func stopOwnedServer() {
    guard ownsServer, let proc = serverProcess, proc.isRunning else { return }
    proc.terminate()
    let deadline = Date().addingTimeInterval(0.8)
    while proc.isRunning && Date() < deadline {
      Thread.sleep(forTimeInterval: 0.04)
    }
    if proc.isRunning {
      kill(proc.processIdentifier, SIGKILL)
    }
    serverProcess = nil
  }

  private func showAlert(title: String, info: String) {
    let alert = NSAlert()
    alert.messageText = title
    alert.informativeText = info
    alert.alertStyle = .warning
    alert.runModal()
  }

  @objc private func handleOpenDefault() {
    openInDefaultBrowser()
  }

  @objc private func handleOpenChromeApp() {
    if chromeInstalled() {
      openInChromeAppWindow()
    } else {
      openInDefaultBrowser()
    }
  }

  @objc private func handleCopyUrl() {
    let pb = NSPasteboard.general
    pb.clearContents()
    pb.setString(currentUrlString(), forType: .string)
  }

  @objc private func handleQuit() {
    stopOwnedServer()
    NSApp.terminate(nil)
  }
}

let app = NSApplication.shared
app.setActivationPolicy(.regular)
let delegate = AppDelegate()
app.delegate = delegate

// Handle external SIGTERM / SIGINT cleanly
signal(SIGTERM) { _ in
  DispatchQueue.main.async { NSApp.terminate(nil) }
}
signal(SIGINT) { _ in
  DispatchQueue.main.async { NSApp.terminate(nil) }
}

app.run()
`

function buildInfoPlist() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>zh_CN</string>
  <key>CFBundleDisplayName</key>
  <string>${APP_NAME}</string>
  <key>CFBundleExecutable</key>
  <string>${EXECUTABLE_NAME}</string>
  <key>CFBundleIconFile</key>
  <string>AppIcon</string>
  <key>CFBundleIdentifier</key>
  <string>com.qwertyprose.webapp</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>${APP_NAME}</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0.1</string>
  <key>CFBundleVersion</key>
  <string>2</string>
  <key>LSMinimumSystemVersion</key>
  <string>13.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
  <key>NSAppTransportSecurity</key>
  <dict>
    <key>NSAllowsLocalNetworking</key>
    <true/>
  </dict>
</dict>
</plist>
`
}

function getArgValue(flag) {
  const idx = process.argv.indexOf(flag)
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1]
  return null
}

/**
 * Generates a multi-resolution Windows .ico file (16, 32, 48, 256 PNG-compressed entries)
 * from the rendered 1024px PNG so Windows builds & CI runners have a native crisp icon.
 */
function writeWindowsIco(icon1024Path, tmpDir, outIcoPath) {
  const sizes = [16, 32, 48, 256]
  const pngBuffers = sizes.map((px) => {
    const tmpPng = path.join(tmpDir, `win-${px}.png`)
    run('sips', ['-z', String(px), String(px), icon1024Path, '--out', tmpPng], { stdio: 'ignore' })
    return { px, buf: fs.readFileSync(tmpPng) }
  })

  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type: ICO
  header.writeUInt16LE(pngBuffers.length, 4)

  const dirEntries = []
  let offset = 6 + pngBuffers.length * 16
  for (const { px, buf } of pngBuffers) {
    const entry = Buffer.alloc(16)
    entry.writeUInt8(px >= 256 ? 0 : px, 0)
    entry.writeUInt8(px >= 256 ? 0 : px, 1)
    entry.writeUInt8(0, 2) // color count
    entry.writeUInt8(0, 3) // reserved
    entry.writeUInt16LE(1, 4) // color planes
    entry.writeUInt16LE(32, 6) // bits per pixel
    entry.writeUInt32LE(buf.length, 8)
    entry.writeUInt32LE(offset, 12)
    dirEntries.push(entry)
    offset += buf.length
  }

  fs.mkdirSync(path.dirname(outIcoPath), { recursive: true })
  fs.writeFileSync(outIcoPath, Buffer.concat([header, ...dirEntries, ...pngBuffers.map((p) => p.buf)]))
}

async function main() {
  const bundleNodePath = getArgValue('--node-bin')
  const zipOutputPath = getArgValue('--zip-out')
  const dmgOutputPath = getArgValue('--dmg-out')
  const arch = (getArgValue('--arch') || (bundleNodePath ? 'native' : 'universal')).toLowerCase()
  const skipWebBuild = process.argv.includes('--skip-build')
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qwerty-prose-mac-'))

  try {
    console.log('1/5 Rendering custom macOS AppIcon (.icns), Windows (.ico) & PWA icon...')
    const iconSwiftPath = path.join(tmpDir, 'renderIcon.swift')
    const iconBinPath = path.join(tmpDir, 'renderIcon')
    const icon1024Path = path.join(tmpDir, 'icon-1024.png')
    const iconsetDir = path.join(tmpDir, 'AppIcon.iconset')
    const icnsPath = path.join(tmpDir, 'AppIcon.icns')

    fs.writeFileSync(iconSwiftPath, ICON_RENDERER_SWIFT)
    compileSwift(iconSwiftPath, iconBinPath)
    run(iconBinPath, [icon1024Path])

    // Save 512px PNG into public/ for PWA/Linux and multi-res .ico into assets/ for Windows
    run('sips', ['-z', '512', '512', icon1024Path, '--out', path.join(ROOT, 'public', 'icon-512.png')], {
      stdio: 'ignore',
    })
    writeWindowsIco(icon1024Path, tmpDir, path.join(ROOT, 'assets', 'QwertyProse.ico'))

    fs.mkdirSync(iconsetDir, { recursive: true })
    const iconSizes = [
      ['icon_16x16.png', 16],
      ['icon_16x16@2x.png', 32],
      ['icon_32x32.png', 32],
      ['icon_32x32@2x.png', 64],
      ['icon_128x128.png', 128],
      ['icon_128x128@2x.png', 256],
      ['icon_256x256.png', 256],
      ['icon_256x256@2x.png', 512],
      ['icon_512x512.png', 512],
      ['icon_512x512@2x.png', 1024],
    ]
    for (const [fileName, px] of iconSizes) {
      run('sips', ['-z', String(px), String(px), icon1024Path, '--out', path.join(iconsetDir, fileName)], {
        stdio: 'ignore',
      })
    }
    run('iconutil', ['-c', 'icns', iconsetDir, '-o', icnsPath])

    if (!skipWebBuild) {
      console.log('2/5 Building optimized production web bundle (`npm run build`)...')
      run('npm', ['run', 'build'])
    } else {
      console.log('2/5 Skipping web build (--skip-build)...')
    }

    console.log('3/5 Assembling self-contained Qwerty Prose.app bundle...')
    fs.rmSync(APP_BUNDLE, { recursive: true, force: true })
    fs.mkdirSync(MACOS_DIR, { recursive: true })
    fs.mkdirSync(EMBEDDED_APP_DIR, { recursive: true })

    fs.writeFileSync(path.join(CONTENTS_DIR, 'Info.plist'), buildInfoPlist())
    fs.copyFileSync(icnsPath, path.join(RESOURCES_DIR, 'AppIcon.icns'))
    fs.cpSync(path.join(ROOT, 'dist'), path.join(EMBEDDED_APP_DIR, 'dist'), { recursive: true })
    fs.cpSync(path.join(ROOT, 'server'), path.join(EMBEDDED_APP_DIR, 'server'), { recursive: true })
    fs.writeFileSync(
      path.join(EMBEDDED_APP_DIR, 'package.json'),
      JSON.stringify({ name: 'qwerty-prose-runtime', private: true, type: 'module' }, null, 2),
    )

    if (bundleNodePath) {
      const runtimeDir = path.join(RESOURCES_DIR, 'runtime')
      fs.mkdirSync(runtimeDir, { recursive: true })
      const destNode = path.join(runtimeDir, 'node')
      console.log(`   Bundling standalone Node runtime: ${bundleNodePath}`)
      fs.copyFileSync(bundleNodePath, destNode)
      fs.chmodSync(destNode, 0o755)
    }

    console.log(`4/5 Compiling native Swift macOS launcher binary (arch=${arch})...`)
    const launcherSwiftPath = path.join(tmpDir, 'QwertyProseLauncher.swift')
    const launcherBinPath = path.join(MACOS_DIR, EXECUTABLE_NAME)
    fs.writeFileSync(launcherSwiftPath, LAUNCHER_SWIFT)
    compileSwift(launcherSwiftPath, launcherBinPath, arch)
    fs.chmodSync(launcherBinPath, 0o755)

    console.log('5/5 Ad-hoc code-signing Qwerty Prose.app...')
    run('codesign', ['--force', '--deep', '--sign', '-', APP_BUNDLE])

    if (zipOutputPath) {
      const absZip = path.resolve(ROOT, zipOutputPath)
      fs.mkdirSync(path.dirname(absZip), { recursive: true })
      fs.rmSync(absZip, { force: true })
      console.log(`   Creating zip archive: ${absZip}`)
      run('ditto', ['-c', '-k', '--sequesterRsrc', '--keepParent', APP_BUNDLE, absZip])
    }

    if (dmgOutputPath) {
      const absDmg = path.resolve(ROOT, dmgOutputPath)
      const dmgStage = path.join(tmpDir, 'dmg-stage')
      fs.mkdirSync(dmgStage, { recursive: true })
      fs.mkdirSync(path.dirname(absDmg), { recursive: true })
      fs.rmSync(absDmg, { force: true })

      console.log(`   Creating macOS .dmg disk image: ${absDmg}`)
      // Use ditto to preserve app bundle structure, permissions, and code signature cleanly
      run('ditto', [APP_BUNDLE, path.join(dmgStage, `${APP_NAME}.app`)])
      fs.symlinkSync('/Applications', path.join(dmgStage, 'Applications'))

      run('hdiutil', [
        'create',
        '-volname',
        APP_NAME,
        '-srcfolder',
        dmgStage,
        '-ov',
        '-format',
        'UDZO',
        '-imagekey',
        'zlib-level=9',
        absDmg,
      ])
    }

    console.log(`\n✓ Successfully packaged: ${APP_BUNDLE}`)
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

main().catch((err) => {
  console.error('Packaging failed:', err)
  process.exit(1)
})

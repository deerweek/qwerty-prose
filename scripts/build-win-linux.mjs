#!/usr/bin/env node
/**
 * Cross-platform packager for Windows (.zip) and Linux (.tar.gz).
 * Runs cleanly on macOS, Windows, and Linux CI runners using pure Node.js.
 *
 * Usage:
 *   node scripts/build-win-linux.mjs --target=all
 *   node scripts/build-win-linux.mjs --target=windows [--node-bin path/to/node.exe] [--out release/custom.zip] [--skip-build]
 *   node scripts/build-win-linux.mjs --target=linux   [--node-bin path/to/node]     [--out release/custom.tar.gz] [--skip-build]
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')
const RELEASE_DIR = path.join(ROOT, 'release')

function getArg(name) {
  const prefix = `--${name}=`
  for (let i = 2; i < process.argv.length; i++) {
    const a = process.argv[i]
    if (a.startsWith(prefix)) return a.slice(prefix.length)
    if (a === `--${name}` && i + 1 < process.argv.length) return process.argv[i + 1]
  }
  return null
}

function hasFlag(name) {
  return process.argv.includes(`--${name}`)
}

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, {
    cwd: ROOT,
    stdio: 'inherit',
    ...opts,
  })
}

function toCRLF(str) {
  return str.replace(/\r?\n/g, '\r\n')
}

function makeWindowsLauncherVbs({ appMode }) {
  return toCRLF(`' Qwerty Prose - Silent Local Web App Launcher (Zero CMD window)
Option Explicit

Dim fso, shell, scriptDir, nodeExe, bundledNode, appDir, serverJs, distDir
Dim port, url, ready, i, cmd, env, http

Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
appDir = fso.BuildPath(scriptDir, "app")
serverJs = fso.BuildPath(appDir, "server\\standalone.mjs")
distDir = fso.BuildPath(appDir, "dist")
port = 5179

Function CheckHealth(p)
  On Error Resume Next
  Dim req
  Set req = CreateObject("MSXML2.ServerXMLHTTP.6.0")
  If Err.Number <> 0 Then
    Err.Clear
    Set req = CreateObject("MSXML2.XMLHTTP")
  End If
  req.open "GET", "http://127.0.0.1:" & p & "/api/health", False
  req.send
  If Err.Number = 0 And req.status = 200 And InStr(req.responseText, "qwerty-prose") > 0 Then
    CheckHealth = True
  Else
    CheckHealth = False
  End If
  Err.Clear
  On Error GoTo 0
End Function

Function FindBrowserForAppMode()
  Dim candidates, c, pf, pf86, localApp
  pf = shell.ExpandEnvironmentStrings("%ProgramFiles%")
  pf86 = shell.ExpandEnvironmentStrings("%ProgramFiles(x86)%")
  localApp = shell.ExpandEnvironmentStrings("%LocalAppData%")
  candidates = Array( _
    pf & "\\Google\\Chrome\\Application\\chrome.exe", _
    pf86 & "\\Google\\Chrome\\Application\\chrome.exe", _
    localApp & "\\Google\\Chrome\\Application\\chrome.exe", _
    pf86 & "\\Microsoft\\Edge\\Application\\msedge.exe", _
    pf & "\\Microsoft\\Edge\\Application\\msedge.exe" _
  )
  For Each c In candidates
    If fso.FileExists(c) Then
      FindBrowserForAppMode = c
      Exit Function
    End If
  Next
  FindBrowserForAppMode = ""
End Function

Sub OpenAppUrl(targetUrl)
  Dim appModeFlag, browserBin
  appModeFlag = ${appMode ? 'True' : 'False'}
  If appModeFlag Then
    browserBin = FindBrowserForAppMode()
    If browserBin <> "" Then
      shell.Run """" & browserBin & """ --app=" & targetUrl, 1, False
      Exit Sub
    End If
  End If
  shell.Run """" & targetUrl & """", 1, False
End Sub

Function ResolveNodeExe()
  Dim candidate, execObj, line
  candidate = fso.BuildPath(scriptDir, "runtime\\node.exe")
  If fso.FileExists(candidate) Then
    ResolveNodeExe = candidate
    Exit Function
  End If

  candidate = shell.ExpandEnvironmentStrings("%ProgramFiles%\\nodejs\\node.exe")
  If fso.FileExists(candidate) Then
    ResolveNodeExe = candidate
    Exit Function
  End If

  candidate = shell.ExpandEnvironmentStrings("%LocalAppData%\\Programs\\nodejs\\node.exe")
  If fso.FileExists(candidate) Then
    ResolveNodeExe = candidate
    Exit Function
  End If

  On Error Resume Next
  Set execObj = shell.Exec("cmd /c where node.exe")
  If Err.Number = 0 Then
    If Not execObj.StdOut.AtEndOfStream Then
      line = Trim(execObj.StdOut.ReadLine())
      If line <> "" And fso.FileExists(line) Then
        ResolveNodeExe = line
        Exit Function
      End If
    End If
  End If
  Err.Clear
  On Error GoTo 0
  ResolveNodeExe = ""
End Function

' 1) Reuse already running instance on port 5179
If CheckHealth(port) Then
  OpenAppUrl "http://localhost:" & port & "/"
  WScript.Quit 0
End If

' 2) Locate Node.js runtime (bundled runtime\\node.exe first, then system Node.js)
nodeExe = ResolveNodeExe()
If nodeExe = "" Then
  MsgBox "Node.js (v18+) was not found on this PC." & vbCrLf & vbCrLf & _
         "Please install Node.js from https://nodejs.org/ or download the Standalone edition from GitHub Releases.", _
         vbExclamation, "Qwerty Prose"
  WScript.Quit 1
End If

If Not fso.FileExists(serverJs) Then
  MsgBox "Missing server file: " & serverJs, vbCritical, "Qwerty Prose"
  WScript.Quit 1
End If

' 3) Start local production server silently (windowStyle = 0 => zero console flash)
Set env = shell.Environment("Process")
env("PORT") = CStr(port)
env("HOST") = "127.0.0.1"
env("QWERTY_DIST_DIR") = distDir

cmd = """" & nodeExe & """ """ & serverJs & """"
shell.CurrentDirectory = appDir
shell.Run cmd, 0, False

' 4) Wait for /api/health (typically ~200ms)
ready = False
For i = 1 To 60
  WScript.Sleep 120
  If CheckHealth(port) Then
    ready = True
    Exit For
  End If
Next

If ready Then
  OpenAppUrl "http://localhost:" & port & "/"
Else
  MsgBox "Qwerty Prose failed to start on port " & port & "." & vbCrLf & _
         "Check whether another application is using port " & port & ".", _
         vbExclamation, "Qwerty Prose"
End If
`)
}

const WINDOWS_STOP_VBS = toCRLF(`' Qwerty Prose - Cleanly Stop Local Background Server
Option Explicit

Dim p, stopped, req
stopped = False

For p = 5179 To 5189
  On Error Resume Next
  Set req = CreateObject("MSXML2.ServerXMLHTTP.6.0")
  If Err.Number <> 0 Then
    Err.Clear
    Set req = CreateObject("MSXML2.XMLHTTP")
  End If
  req.open "POST", "http://127.0.0.1:" & p & "/api/shutdown", False
  req.send ""
  If Err.Number = 0 And req.status = 200 Then
    stopped = True
  End If
  Err.Clear
  On Error GoTo 0
Next

If stopped Then
  MsgBox "Qwerty Prose local server has been stopped cleanly.", vbInformation, "Qwerty Prose"
Else
  MsgBox "No running Qwerty Prose local server was detected.", vbInformation, "Qwerty Prose"
End If
`)

const WINDOWS_SHORTCUT_VBS = toCRLF(`' Qwerty Prose - Create Desktop Shortcut with Custom App Icon
Option Explicit

Dim fso, shell, scriptDir, desktopDir, shortcutPath, lnk, iconPath, targetPath
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
desktopDir = shell.SpecialFolders("Desktop")
shortcutPath = fso.BuildPath(desktopDir, "Qwerty Prose.lnk")
targetPath = fso.BuildPath(scriptDir, "Qwerty Prose.vbs")
iconPath = fso.BuildPath(scriptDir, "assets\\QwertyProse.ico")

Set lnk = shell.CreateShortcut(shortcutPath)
lnk.TargetPath = "wscript.exe"
lnk.Arguments = """" & targetPath & """"
lnk.WorkingDirectory = scriptDir
lnk.Description = "Qwerty Prose - Immersive English Article Typing"
If fso.FileExists(iconPath) Then
  lnk.IconLocation = iconPath & ", 0"
End If
lnk.Save

MsgBox "Desktop shortcut 'Qwerty Prose' created!" & vbCrLf & "You can now double-click it anytime to launch.", _
       vbInformation, "Qwerty Prose"
`)

const WINDOWS_README = `\uFEFFQwerty Prose · Windows 使用说明
==================================================

1. 启动应用（任选其一，均无黑框终端）：
   - 双击「Qwerty Prose.vbs」：静默启动本地服务并在默认浏览器打开 http://localhost:5179/
   - 双击「Qwerty Prose (App Window).vbs」：以 Chrome / Edge 独立应用窗口模式打开（无地址栏，更像桌面软件）

2. 创建桌面图标（推荐）：
   - 双击一次「Create Desktop Shortcut.vbs」，会在桌面生成带定制图标的「Qwerty Prose」快捷方式，以后随时双击桌面图标即可启动。

3. 关闭后台服务：
   - 练习结束后如需彻底释放本地端口，双击「Stop Qwerty Prose.vbs」即可优雅退出（不会开机自启）。

4. 运行环境说明：
   - 若你下载的是 Standalone（独立版），已内置便携 Node.js，解压即用，无需额外安装任何软件。
   - 若你下载的是 Lite（轻量版），需本机已安装 Node.js 18+（https://nodejs.org/）。
`

const LINUX_START_SH = `#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "\${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="\${SCRIPT_DIR}/app"
SERVER_JS="\${APP_DIR}/server/standalone.mjs"
DIST_DIR="\${APP_DIR}/dist"
LOG_FILE="/tmp/qwerty-prose-app.log"
APP_MODE=0

for arg in "$@"; do
  if [ "$arg" = "--app" ]; then
    APP_MODE=1
  fi
done

resolve_node() {
  if [ -x "\${SCRIPT_DIR}/runtime/node" ]; then
    echo "\${SCRIPT_DIR}/runtime/node"
    return 0
  fi
  if command -v node >/dev/null 2>&1; then
    command -v node
    return 0
  fi
  for candidate in /usr/local/bin/node /usr/bin/node "\$HOME/.volta/bin/node"; do
    if [ -x "$candidate" ]; then
      echo "$candidate"
      return 0
    fi
  done
  return 1
}

check_health() {
  local port="$1"
  if command -v curl >/dev/null 2>&1; then
    curl -fsS --max-time 1 "http://127.0.0.1:\${port}/api/health" 2>/dev/null | grep -q "qwerty-prose"
    return $?
  fi
  "$NODE_BIN" -e "fetch('http://127.0.0.1:\${port}/api/health').then(r=>r.text()).then(t=>process.exit(t.includes('qwerty-prose')?0:1)).catch(()=>process.exit(1))" 2>/dev/null
}

open_url() {
  local url="$1"
  if [ "$APP_MODE" -eq 1 ]; then
    for browser in google-chrome google-chrome-stable chromium chromium-browser brave-browser microsoft-edge; do
      if command -v "$browser" >/dev/null 2>&1; then
        nohup "$browser" --app="$url" >/dev/null 2>&1 &
        return 0
      fi
    done
  fi
  if command -v xdg-open >/dev/null 2>&1; then
    nohup xdg-open "$url" >/dev/null 2>&1 &
  else
    echo "Qwerty Prose is running at: $url"
  fi
}

NODE_BIN="$(resolve_node || true)"
if [ -z "$NODE_BIN" ]; then
  echo "Error: Node.js (v18+) not found. Install Node.js or download the Linux Standalone release." >&2
  if command -v notify-send >/dev/null 2>&1; then
    notify-send "Qwerty Prose" "Node.js 18+ not found. Please install Node.js or use the Standalone release."
  fi
  exit 1
fi

PORT=5179
if check_health "$PORT"; then
  open_url "http://localhost:\${PORT}/"
  exit 0
fi

# Find first available port between 5179 and 5189
PORT="$("$NODE_BIN" -e '
const net = require("node:net");
const ports = [5179,5180,5181,5182,5183,5184,5185,5186,5187,5188,5189];
(async () => {
  for (const p of ports) {
    const ok = await new Promise((resolve) => {
      const s = net.createServer();
      s.once("error", () => resolve(false));
      s.listen(p, "127.0.0.1", () => s.close(() => resolve(true)));
    });
    if (ok) { console.log(p); return; }
  }
  console.log(5179);
})();
')"

HOST=127.0.0.1 PORT="$PORT" QWERTY_DIST_DIR="$DIST_DIR" \\
  nohup "$NODE_BIN" "$SERVER_JS" > "$LOG_FILE" 2>&1 &

for _ in $(seq 1 50); do
  if check_health "$PORT"; then
    open_url "http://localhost:\${PORT}/"
    exit 0
  fi
  sleep 0.1
done

echo "Qwerty Prose failed to start on port \${PORT}. See \${LOG_FILE}" >&2
exit 1
`

const LINUX_STOP_SH = `#!/usr/bin/env bash
set -euo pipefail

STOPPED=0
for port in $(seq 5179 5189); do
  if command -v curl >/dev/null 2>&1; then
    if curl -fsS -X POST --max-time 1 "http://127.0.0.1:\${port}/api/shutdown" >/dev/null 2>&1; then
      STOPPED=1
    fi
  elif command -v node >/dev/null 2>&1; then
    if node -e "fetch('http://127.0.0.1:\${port}/api/shutdown',{method:'POST'}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" 2>/dev/null; then
      STOPPED=1
    fi
  fi
done

if [ "$STOPPED" -eq 1 ]; then
  echo "Qwerty Prose local server stopped cleanly."
  if command -v notify-send >/dev/null 2>&1; then
    notify-send "Qwerty Prose" "本地跟打服务已关闭"
  fi
else
  echo "No running Qwerty Prose local server found."
fi
`

const LINUX_INSTALL_DESKTOP_SH = `#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "\${BASH_SOURCE[0]}")" && pwd)"
APP_MENU_DIR="\${HOME}/.local/share/applications"
DESKTOP_FILE="\${APP_MENU_DIR}/qwerty-prose.desktop"

mkdir -p "$APP_MENU_DIR"
cat > "$DESKTOP_FILE" <<EOF
[Desktop Entry]
Type=Application
Name=Qwerty Prose
Comment=Immersive English Article & Classic Literature Typing Practice
Exec="\${SCRIPT_DIR}/qwerty-prose.sh"
Icon=\${SCRIPT_DIR}/assets/qwerty-prose.png
Terminal=false
Categories=Education;Utility;
Keywords=typing;english;qwerty;prose;
StartupNotify=true
Actions=AppWindow;StopServer;

[Desktop Action AppWindow]
Name=Open in App Window (Chrome/Chromium)
Exec="\${SCRIPT_DIR}/qwerty-prose.sh" --app

[Desktop Action StopServer]
Name=Stop Local Server
Exec="\${SCRIPT_DIR}/stop-qwerty-prose.sh"
EOF

chmod 0644 "$DESKTOP_FILE"
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$APP_MENU_DIR" >/dev/null 2>&1 || true
fi

echo "Installed desktop launcher: \${DESKTOP_FILE}"
echo "You can now launch Qwerty Prose directly from your GNOME / KDE application menu!"
`

const LINUX_UNINSTALL_DESKTOP_SH = `#!/usr/bin/env bash
set -euo pipefail
rm -f "\${HOME}/.local/share/applications/qwerty-prose.desktop"
echo "Removed Qwerty Prose desktop entry."
`

const LINUX_README = `Qwerty Prose · Linux 使用说明
==================================================

1. 直接启动：
   ./qwerty-prose.sh            # 在默认浏览器打开 http://localhost:5179/
   ./qwerty-prose.sh --app      # 以 Chrome / Chromium 独立窗口模式打开

2. 安装桌面应用图标（推荐，支持 GNOME / KDE 启动器点击打开）：
   ./install-desktop-entry.sh

   安装后可在系统应用菜单中搜索并点击「Qwerty Prose」，右键菜单还支持「独立窗口打开」与「关闭本地服务」。

3. 手动关闭后台服务：
   ./stop-qwerty-prose.sh

4. 运行环境说明：
   - 若你下载的是 Standalone（独立版），已内置便携 Node.js，解压即用，无需额外安装 Node.js。
   - 若你下载的是 Lite（轻量版），需本机已安装 Node.js 18+。
`

function copyAppPayload(targetDir) {
  const appDir = path.join(targetDir, 'app')
  fs.mkdirSync(appDir, { recursive: true })
  fs.cpSync(path.join(ROOT, 'dist'), path.join(appDir, 'dist'), { recursive: true })
  fs.cpSync(path.join(ROOT, 'server'), path.join(appDir, 'server'), { recursive: true })
  fs.writeFileSync(
    path.join(appDir, 'package.json'),
    JSON.stringify({ name: 'qwerty-prose-runtime', private: true, type: 'module' }, null, 2),
  )
}

function createZip(sourceDir, outZip) {
  fs.mkdirSync(path.dirname(outZip), { recursive: true })
  fs.rmSync(outZip, { force: true })
  const parent = path.dirname(sourceDir)
  const base = path.basename(sourceDir)

  if (process.platform === 'win32') {
    run('powershell', [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path '${sourceDir}' -DestinationPath '${outZip}' -Force`,
    ])
  } else {
    run('zip', ['-qr', outZip, base], { cwd: parent })
  }
}

function createTarGz(sourceDir, outTar) {
  fs.mkdirSync(path.dirname(outTar), { recursive: true })
  fs.rmSync(outTar, { force: true })
  const parent = path.dirname(sourceDir)
  const base = path.basename(sourceDir)
  run('tar', ['-czf', outTar, '-C', parent, base])
}

function buildWindows({ nodeBin, outPath }) {
  const isStandalone = Boolean(nodeBin)
  const folderName = isStandalone ? 'Qwerty-Prose-Windows-Standalone' : 'Qwerty-Prose-Windows'
  const stageDir = path.join(RELEASE_DIR, '_stage_win', folderName)
  fs.rmSync(path.join(RELEASE_DIR, '_stage_win'), { recursive: true, force: true })
  fs.mkdirSync(path.join(stageDir, 'assets'), { recursive: true })

  copyAppPayload(stageDir)

  const icoSrc = path.join(ROOT, 'assets', 'QwertyProse.ico')
  if (fs.existsSync(icoSrc)) {
    fs.copyFileSync(icoSrc, path.join(stageDir, 'assets', 'QwertyProse.ico'))
  }

  if (nodeBin) {
    const runtimeDir = path.join(stageDir, 'runtime')
    fs.mkdirSync(runtimeDir, { recursive: true })
    fs.copyFileSync(nodeBin, path.join(runtimeDir, 'node.exe'))
  }

  fs.writeFileSync(path.join(stageDir, 'Qwerty Prose.vbs'), makeWindowsLauncherVbs({ appMode: false }))
  fs.writeFileSync(
    path.join(stageDir, 'Qwerty Prose (App Window).vbs'),
    makeWindowsLauncherVbs({ appMode: true }),
  )
  fs.writeFileSync(path.join(stageDir, 'Stop Qwerty Prose.vbs'), WINDOWS_STOP_VBS)
  fs.writeFileSync(path.join(stageDir, 'Create Desktop Shortcut.vbs'), WINDOWS_SHORTCUT_VBS)
  fs.writeFileSync(path.join(stageDir, 'README-Windows.txt'), WINDOWS_README)

  const archivePath =
    outPath
      ? path.resolve(ROOT, outPath)
      : path.join(
          RELEASE_DIR,
          isStandalone ? 'Qwerty-Prose-Windows-x64-Standalone.zip' : 'Qwerty-Prose-Windows-Lite.zip',
        )

  createZip(stageDir, archivePath)
  fs.rmSync(path.join(RELEASE_DIR, '_stage_win'), { recursive: true, force: true })
  console.log(`✓ Packaged Windows archive: ${archivePath}`)
}

function buildLinux({ nodeBin, outPath }) {
  const isStandalone = Boolean(nodeBin)
  const folderName = isStandalone ? 'Qwerty-Prose-Linux-Standalone' : 'Qwerty-Prose-Linux'
  const stageDir = path.join(RELEASE_DIR, '_stage_linux', folderName)
  fs.rmSync(path.join(RELEASE_DIR, '_stage_linux'), { recursive: true, force: true })
  fs.mkdirSync(path.join(stageDir, 'assets'), { recursive: true })

  copyAppPayload(stageDir)

  const pngSrc = path.join(ROOT, 'public', 'icon-512.png')
  if (fs.existsSync(pngSrc)) {
    fs.copyFileSync(pngSrc, path.join(stageDir, 'assets', 'qwerty-prose.png'))
  }

  if (nodeBin) {
    const runtimeDir = path.join(stageDir, 'runtime')
    fs.mkdirSync(runtimeDir, { recursive: true })
    const dest = path.join(runtimeDir, 'node')
    fs.copyFileSync(nodeBin, dest)
    fs.chmodSync(dest, 0o755)
  }

  const scripts = [
    ['qwerty-prose.sh', LINUX_START_SH],
    ['stop-qwerty-prose.sh', LINUX_STOP_SH],
    ['install-desktop-entry.sh', LINUX_INSTALL_DESKTOP_SH],
    ['uninstall-desktop-entry.sh', LINUX_UNINSTALL_DESKTOP_SH],
  ]
  for (const [name, content] of scripts) {
    const dest = path.join(stageDir, name)
    fs.writeFileSync(dest, content, { encoding: 'utf8' })
    fs.chmodSync(dest, 0o755)
  }
  fs.writeFileSync(path.join(stageDir, 'README-Linux.txt'), LINUX_README)

  const archivePath =
    outPath
      ? path.resolve(ROOT, outPath)
      : path.join(
          RELEASE_DIR,
          isStandalone ? 'Qwerty-Prose-Linux-x64-Standalone.tar.gz' : 'Qwerty-Prose-Linux-Lite.tar.gz',
        )

  createTarGz(stageDir, archivePath)
  fs.rmSync(path.join(RELEASE_DIR, '_stage_linux'), { recursive: true, force: true })
  console.log(`✓ Packaged Linux archive: ${archivePath}`)
}

function main() {
  const target = (getArg('target') || 'all').toLowerCase()
  const nodeBin = getArg('node-bin')
  const outPath = getArg('out')
  const skipBuild = hasFlag('skip-build')

  if (!skipBuild) {
    console.log('Building production web bundle (`npm run build`)...')
    run(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build'], {
      shell: process.platform === 'win32',
    })
  }

  fs.mkdirSync(RELEASE_DIR, { recursive: true })

  if (target === 'windows' || target === 'win') {
    buildWindows({ nodeBin, outPath })
  } else if (target === 'linux') {
    buildLinux({ nodeBin, outPath })
  } else if (target === 'all') {
    buildWindows({ nodeBin: null, outPath: null })
    buildLinux({ nodeBin: null, outPath: null })
  } else {
    throw new Error(`Unknown --target value: ${target}`)
  }
}

main()

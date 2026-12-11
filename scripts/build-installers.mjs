#!/usr/bin/env node
/**
 * Builds native OS installers for Windows (.exe via Inno Setup) and
 * Linux (.deb via dpkg-deb + .AppImage via appimagetool).
 *
 * Designed to run cleanly inside GitHub Actions (`windows-latest` & `ubuntu-latest`)
 * as well as local developer machines.
 *
 * Usage:
 *   node scripts/build-installers.mjs --target=windows-exe --node-bin <path/to/node.exe> --out <path/to/Setup.exe>
 *   node scripts/build-installers.mjs --target=linux-deb   --node-bin <path/to/node>     --out <path/to/app.deb>
 *   node scripts/build-installers.mjs --target=linux-appimage --node-bin <path/to/node>  --out <path/to/app.AppImage>
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
const APP_VERSION = PKG.version || '1.0.1'

function getArg(name) {
  const prefix = `--${name}=`
  for (let i = 2; i < process.argv.length; i++) {
    const a = process.argv[i]
    if (a.startsWith(prefix)) return a.slice(prefix.length)
    if (a === `--${name}` && i + 1 < process.argv.length) return process.argv[i + 1]
  }
  return null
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

function makeWindowsLauncherVbs({ appMode }) {
  return toCRLF(`' Qwerty Prose - Silent Local Web App Launcher
Option Explicit

Dim fso, shell, scriptDir, nodeExe, appDir, serverJs, distDir
Dim port, ready, i, cmd, env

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
  On Error Resume Next
  Set execObj = shell.Exec("cmd /c where node.exe")
  If Err.Number = 0 And Not execObj.StdOut.AtEndOfStream Then
    line = Trim(execObj.StdOut.ReadLine())
    If line <> "" And fso.FileExists(line) Then
      ResolveNodeExe = line
      Exit Function
    End If
  End If
  Err.Clear
  On Error GoTo 0
  ResolveNodeExe = ""
End Function

If CheckHealth(port) Then
  OpenAppUrl "http://localhost:" & port & "/"
  WScript.Quit 0
End If

nodeExe = ResolveNodeExe()
If nodeExe = "" Then
  MsgBox "Embedded Node.js runtime was not found. Please reinstall Qwerty Prose.", vbExclamation, "Qwerty Prose"
  WScript.Quit 1
End If

Set env = shell.Environment("Process")
env("PORT") = CStr(port)
env("HOST") = "127.0.0.1"
env("QWERTY_DIST_DIR") = distDir

cmd = """" & nodeExe & """ """ & serverJs & """"
shell.CurrentDirectory = appDir
shell.Run cmd, 0, False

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
  MsgBox "Qwerty Prose failed to start on port " & port & ".", vbExclamation, "Qwerty Prose"
End If
`)
}

const WINDOWS_STOP_VBS = toCRLF(`' Qwerty Prose - Cleanly Stop Local Background Server
Option Explicit
Dim p, stopped, req, quiet
stopped = False
quiet = (WScript.Arguments.Count > 0 And LCase(WScript.Arguments(0)) = "--quiet")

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

If Not quiet Then
  If stopped Then
    MsgBox "Qwerty Prose local server has been stopped cleanly.", vbInformation, "Qwerty Prose"
  Else
    MsgBox "No running Qwerty Prose local server was detected.", vbInformation, "Qwerty Prose"
  End If
End If
`)

function findInnoCompiler() {
  const candidates = [
    'C:\\Program Files (x86)\\Inno Setup 6\\ISCC.exe',
    'C:\\Program Files\\Inno Setup 6\\ISCC.exe',
  ]
  for (const c of candidates) {
    if (fs.existsSync(c)) return c
  }
  return 'iscc'
}

function buildWindowsExe({ nodeBin, outPath }) {
  if (!nodeBin || !fs.existsSync(nodeBin)) {
    throw new Error(`Missing --node-bin for Windows .exe installer: ${nodeBin}`)
  }
  const absOut = path.resolve(ROOT, outPath || 'release/Qwerty-Prose-Windows-x64-Setup.exe')
  const outDir = path.dirname(absOut)
  const outBaseName = path.basename(absOut, path.extname(absOut))
  fs.mkdirSync(outDir, { recursive: true })

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qwerty-win-setup-'))
  try {
    const payloadDir = path.join(tmpDir, 'payload')
    fs.mkdirSync(path.join(payloadDir, 'assets'), { recursive: true })
    fs.mkdirSync(path.join(payloadDir, 'runtime'), { recursive: true })

    copyAppPayload(payloadDir)
    fs.copyFileSync(nodeBin, path.join(payloadDir, 'runtime', 'node.exe'))
    fs.copyFileSync(
      path.join(ROOT, 'assets', 'QwertyProse.ico'),
      path.join(payloadDir, 'assets', 'QwertyProse.ico'),
    )
    fs.writeFileSync(path.join(payloadDir, 'Qwerty Prose.vbs'), makeWindowsLauncherVbs({ appMode: false }))
    fs.writeFileSync(
      path.join(payloadDir, 'Qwerty Prose (App Window).vbs'),
      makeWindowsLauncherVbs({ appMode: true }),
    )
    fs.writeFileSync(path.join(payloadDir, 'Stop Qwerty Prose.vbs'), WINDOWS_STOP_VBS)

    const issPath = path.join(tmpDir, 'qwerty-prose.iss')
    const iconFile = path.join(ROOT, 'assets', 'QwertyProse.ico')
    const issContent = toCRLF(`
[Setup]
AppId={{8F9E4A21-2C65-4D19-B7F4-9A3E5D84C102}
AppName=Qwerty Prose
AppVersion=${APP_VERSION}
AppVerName=Qwerty Prose ${APP_VERSION}
AppPublisher=deerweek
AppPublisherURL=https://github.com/deerweek/qwerty-prose
AppSupportURL=https://github.com/deerweek/qwerty-prose/issues
DefaultDirName={autopf}\\Qwerty Prose
DefaultGroupName=Qwerty Prose
PrivilegesRequired=lowest
DisableProgramGroupPage=yes
OutputDir=${outDir}
OutputBaseFilename=${outBaseName}
SetupIconFile=${iconFile}
UninstallDisplayIcon={app}\\assets\\QwertyProse.ico
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Create a &desktop shortcut"; GroupDescription: "Additional shortcuts:"

[Files]
Source: "${payloadDir}\\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\\Qwerty Prose"; Filename: "wscript.exe"; Parameters: """{app}\\Qwerty Prose.vbs"""; WorkingDir: "{app}"; IconFilename: "{app}\\assets\\QwertyProse.ico"; Comment: "Immersive English Prose & Classic Literature Typing App"
Name: "{group}\\Qwerty Prose (App Window)"; Filename: "wscript.exe"; Parameters: """{app}\\Qwerty Prose (App Window).vbs"""; WorkingDir: "{app}"; IconFilename: "{app}\\assets\\QwertyProse.ico"; Comment: "Launch Qwerty Prose in a standalone Chrome/Edge app window"
Name: "{group}\\Stop Qwerty Prose Server"; Filename: "wscript.exe"; Parameters: """{app}\\Stop Qwerty Prose.vbs"""; WorkingDir: "{app}"; IconFilename: "{app}\\assets\\QwertyProse.ico"
Name: "{group}\\Uninstall Qwerty Prose"; Filename: "{uninstallexe}"
Name: "{autodesktop}\\Qwerty Prose"; Filename: "wscript.exe"; Parameters: """{app}\\Qwerty Prose.vbs"""; WorkingDir: "{app}"; IconFilename: "{app}\\assets\\QwertyProse.ico"; Tasks: desktopicon

[Run]
Filename: "wscript.exe"; Parameters: """{app}\\Qwerty Prose.vbs"""; WorkingDir: "{app}"; Description: "Launch Qwerty Prose"; Flags: nowait postinstall skipifsilent

[UninstallRun]
Filename: "wscript.exe"; Parameters: """{app}\\Stop Qwerty Prose.vbs"" --quiet"; Flags: runhidden waituntilterminated; RunOnceId: "StopQwertyProseServer"
`)

    fs.writeFileSync(issPath, issContent)
    const iscc = findInnoCompiler()
    console.log(`Compiling Windows Setup.exe with Inno Setup (${iscc})...`)
    run(iscc, [issPath])
    console.log(`✓ Built Windows installer: ${absOut}`)
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

function makeLinuxLauncherSh({ keepForeground = false }) {
  return `#!/usr/bin/env bash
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

NODE_BIN="\${SCRIPT_DIR}/runtime/node"
if [ ! -x "$NODE_BIN" ]; then
  NODE_BIN="$(command -v node || true)"
fi
if [ -z "$NODE_BIN" ]; then
  echo "Error: Node.js runtime not found." >&2
  exit 1
fi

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

PORT=5179
if check_health "$PORT"; then
  open_url "http://localhost:\${PORT}/"
  exit 0
fi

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

${
  keepForeground
    ? `HOST=127.0.0.1 PORT="$PORT" QWERTY_DIST_DIR="$DIST_DIR" \\
  "$NODE_BIN" "$SERVER_JS" > "$LOG_FILE" 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT INT TERM

for _ in $(seq 1 50); do
  if check_health "$PORT"; then
    open_url "http://localhost:\${PORT}/"
    wait "$SERVER_PID"
    exit 0
  fi
  sleep 0.1
done
kill "$SERVER_PID" 2>/dev/null || true
echo "Qwerty Prose failed to start on port \${PORT}. See \${LOG_FILE}" >&2
exit 1`
    : `HOST=127.0.0.1 PORT="$PORT" QWERTY_DIST_DIR="$DIST_DIR" \\
  nohup "$NODE_BIN" "$SERVER_JS" > "$LOG_FILE" 2>&1 &

for _ in $(seq 1 50); do
  if check_health "$PORT"; then
    open_url "http://localhost:\${PORT}/"
    exit 0
  fi
  sleep 0.1
done
echo "Qwerty Prose failed to start on port \${PORT}. See \${LOG_FILE}" >&2
exit 1`
}
`
}

const LINUX_STOP_SH = `#!/usr/bin/env bash
set -euo pipefail
for port in $(seq 5179 5189); do
  if command -v curl >/dev/null 2>&1; then
    curl -fsS -X POST --max-time 1 "http://127.0.0.1:\${port}/api/shutdown" >/dev/null 2>&1 || true
  fi
done
`

function buildLinuxDeb({ nodeBin, outPath }) {
  if (!nodeBin || !fs.existsSync(nodeBin)) {
    throw new Error(`Missing --node-bin for Linux .deb installer: ${nodeBin}`)
  }
  const absOut = path.resolve(ROOT, outPath || 'release/Qwerty-Prose-Linux-x64.deb')
  fs.mkdirSync(path.dirname(absOut), { recursive: true })
  fs.rmSync(absOut, { force: true })

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qwerty-deb-'))
  try {
    const pkgRoot = path.join(tmpDir, 'pkg')
    const debianDir = path.join(pkgRoot, 'DEBIAN')
    const optDir = path.join(pkgRoot, 'opt', 'qwerty-prose')
    const usrBinDir = path.join(pkgRoot, 'usr', 'bin')
    const appsDir = path.join(pkgRoot, 'usr', 'share', 'applications')
    const iconsDir = path.join(pkgRoot, 'usr', 'share', 'icons', 'hicolor', '512x512', 'apps')

    fs.mkdirSync(debianDir, { recursive: true })
    fs.mkdirSync(path.join(optDir, 'runtime'), { recursive: true })
    fs.mkdirSync(usrBinDir, { recursive: true })
    fs.mkdirSync(appsDir, { recursive: true })
    fs.mkdirSync(iconsDir, { recursive: true })

    copyAppPayload(optDir)
    const destNode = path.join(optDir, 'runtime', 'node')
    fs.copyFileSync(nodeBin, destNode)
    fs.chmodSync(destNode, 0o755)

    const startSh = path.join(optDir, 'qwerty-prose.sh')
    const stopSh = path.join(optDir, 'stop-qwerty-prose.sh')
    fs.writeFileSync(startSh, makeLinuxLauncherSh({ keepForeground: false }))
    fs.writeFileSync(stopSh, LINUX_STOP_SH)
    fs.chmodSync(startSh, 0o755)
    fs.chmodSync(stopSh, 0o755)

    fs.symlinkSync('/opt/qwerty-prose/qwerty-prose.sh', path.join(usrBinDir, 'qwerty-prose'))
    fs.copyFileSync(path.join(ROOT, 'public', 'icon-512.png'), path.join(iconsDir, 'qwerty-prose.png'))

    fs.writeFileSync(
      path.join(appsDir, 'qwerty-prose.desktop'),
      `[Desktop Entry]
Type=Application
Name=Qwerty Prose
Comment=Immersive English Prose & Classic Literature Typing Practice
Exec=/opt/qwerty-prose/qwerty-prose.sh
Icon=qwerty-prose
Terminal=false
Categories=Education;Utility;
Keywords=typing;english;qwerty;prose;
StartupNotify=true
Actions=AppWindow;StopServer;

[Desktop Action AppWindow]
Name=Open in App Window (Chrome/Chromium)
Exec=/opt/qwerty-prose/qwerty-prose.sh --app

[Desktop Action StopServer]
Name=Stop Local Server
Exec=/opt/qwerty-prose/stop-qwerty-prose.sh
`,
    )

    fs.writeFileSync(
      path.join(debianDir, 'control'),
      `Package: qwerty-prose
Version: ${APP_VERSION}
Section: education
Priority: optional
Architecture: amd64
Maintainer: deerweek <deerweek@users.noreply.github.com>
Homepage: https://github.com/deerweek/qwerty-prose
Description: Immersive English prose & classic literature typing app
 Self-contained desktop web app inspired by Qwerty Learner featuring whole-word
 typewriter spotlight, 33k offline+online bilingual dictionary, 13 unabridged
 public-domain classics, and automatic full-text Chinese translation.
`,
    )

    const prermPath = path.join(debianDir, 'prerm')
    fs.writeFileSync(
      prermPath,
      `#!/bin/sh
set -e
/opt/qwerty-prose/stop-qwerty-prose.sh >/dev/null 2>&1 || true
exit 0
`,
    )
    fs.chmodSync(prermPath, 0o755)

    console.log(`Building Debian/Ubuntu .deb package: ${absOut}`)
    run('dpkg-deb', ['--build', '--root-owner-group', pkgRoot, absOut])
    console.log(`✓ Built Linux .deb package: ${absOut}`)
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

function buildLinuxAppImage({ nodeBin, outPath, appImageTool }) {
  if (!nodeBin || !fs.existsSync(nodeBin)) {
    throw new Error(`Missing --node-bin for Linux .AppImage: ${nodeBin}`)
  }
  const absOut = path.resolve(ROOT, outPath || 'release/Qwerty-Prose-Linux-x64.AppImage')
  fs.mkdirSync(path.dirname(absOut), { recursive: true })
  fs.rmSync(absOut, { force: true })

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qwerty-appimage-'))
  try {
    const appDir = path.join(tmpDir, 'QwertyProse.AppDir')
    fs.mkdirSync(path.join(appDir, 'runtime'), { recursive: true })

    copyAppPayload(appDir)
    const destNode = path.join(appDir, 'runtime', 'node')
    fs.copyFileSync(nodeBin, destNode)
    fs.chmodSync(destNode, 0o755)

    // Keep AppRun alive while child Node server runs so the AppImage FUSE mount stays intact!
    const launcherPath = path.join(appDir, 'qwerty-prose.sh')
    fs.writeFileSync(launcherPath, makeLinuxLauncherSh({ keepForeground: true }))
    fs.chmodSync(launcherPath, 0o755)

    const appRunPath = path.join(appDir, 'AppRun')
    fs.writeFileSync(
      appRunPath,
      `#!/usr/bin/env bash
set -euo pipefail
HERE="$(dirname "$(readlink -f "$0")")"
exec "$HERE/qwerty-prose.sh" "$@"
`,
    )
    fs.chmodSync(appRunPath, 0o755)

    fs.copyFileSync(path.join(ROOT, 'public', 'icon-512.png'), path.join(appDir, 'qwerty-prose.png'))
    fs.copyFileSync(path.join(ROOT, 'public', 'icon-512.png'), path.join(appDir, '.DirIcon'))

    fs.writeFileSync(
      path.join(appDir, 'qwerty-prose.desktop'),
      `[Desktop Entry]
Type=Application
Name=Qwerty Prose
Comment=Immersive English Prose & Classic Literature Typing Practice
Exec=AppRun
Icon=qwerty-prose
Terminal=false
Categories=Education;Utility;
`,
    )

    const tool = appImageTool || 'appimagetool'
    console.log(`Building Linux AppImage: ${absOut}`)
    run(tool, ['--appimage-extract-and-run', appDir, absOut], {
      env: { ...process.env, ARCH: 'x86_64' },
    })
    fs.chmodSync(absOut, 0o755)
    console.log(`✓ Built Linux AppImage: ${absOut}`)
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

function main() {
  const target = (getArg('target') || '').toLowerCase()
  const nodeBin = getArg('node-bin')
  const outPath = getArg('out')
  const appImageTool = getArg('appimagetool')

  if (target === 'windows-exe') {
    buildWindowsExe({ nodeBin, outPath })
  } else if (target === 'linux-deb') {
    buildLinuxDeb({ nodeBin, outPath })
  } else if (target === 'linux-appimage') {
    buildLinuxAppImage({ nodeBin, outPath, appImageTool })
  } else {
    throw new Error(`Unknown --target: ${target}. Expected windows-exe | linux-deb | linux-appimage`)
  }
}

main()

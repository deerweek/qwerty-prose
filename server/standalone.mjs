#!/usr/bin/env node
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { handleApiRequest } from './api.mjs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DIST_DIR = path.resolve(process.env.QWERTY_DIST_DIR || path.join(__dirname, '..', 'dist'))
const HOST = process.env.HOST || '127.0.0.1'
const PORT = Number(process.env.PORT || 5179)

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
}

const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt'])
const gzipCache = new Map()

function sendStaticFile(req, res, filePath) {
  const ext = path.extname(filePath).toLowerCase()
  const mime = MIME_TYPES[ext] || 'application/octet-stream'
  const acceptEncoding = String(req.headers['accept-encoding'] || '')
  const isAssetImmutable = filePath.includes(`${path.sep}assets${path.sep}`)
  const isDataBundle =
    filePath.includes(`${path.sep}dict${path.sep}`) ||
    filePath.includes(`${path.sep}books${path.sep}`)

  res.setHeader('Content-Type', mime)
  if (isAssetImmutable) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  } else if (isDataBundle) {
    res.setHeader('Cache-Control', 'public, max-age=86400')
  } else {
    res.setHeader('Cache-Control', 'no-cache')
  }

  const canGzip = COMPRESSIBLE.has(ext) && /\bgzip\b/i.test(acceptEncoding)
  if (canGzip) {
    res.setHeader('Content-Encoding', 'gzip')
    res.setHeader('Vary', 'Accept-Encoding')
    if (gzipCache.has(filePath)) {
      const buf = gzipCache.get(filePath)
      res.setHeader('Content-Length', buf.length)
      res.end(buf)
      return
    }
    fs.readFile(filePath, (err, raw) => {
      if (err) {
        res.statusCode = 404
        res.end('Not found')
        return
      }
      zlib.gzip(raw, { level: 6 }, (zErr, zipped) => {
        if (zErr) {
          res.removeHeader('Content-Encoding')
          res.end(raw)
          return
        }
        // Cache compressed large JSON/JS assets in memory for 0ms repeat loads
        if (gzipCache.size < 40) {
          gzipCache.set(filePath, zipped)
        }
        res.setHeader('Content-Length', zipped.length)
        res.end(zipped)
      })
    })
    return
  }

  const stream = fs.createReadStream(filePath)
  stream.on('error', () => {
    if (!res.headersSent) {
      res.statusCode = 404
      res.end('Not found')
    }
  })
  stream.pipe(res)
}

let activePort = PORT

const server = http.createServer((req, res) => {
  const reqUrlForShutdown = new URL(req.url || '/', 'http://localhost')
  if (req.method === 'POST' && reqUrlForShutdown.pathname === '/api/shutdown') {
    const remote = req.socket.remoteAddress || ''
    const isLocal = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1'
    if (!isLocal) {
      res.statusCode = 403
      res.end('Forbidden')
      return
    }
    res.statusCode = 200
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ ok: true, stopping: true }))
    setTimeout(shutdown, 40)
    return
  }

  if (handleApiRequest(req, res, { mode: 'standalone', port: activePort })) {
    return
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405
    res.end('Method Not Allowed')
    return
  }

  const reqUrl = new URL(req.url || '/', 'http://localhost')
  let relPath = decodeURIComponent(reqUrl.pathname)
  if (relPath === '/') relPath = '/index.html'

  // Prevent path traversal outside DIST_DIR
  const safePath = path.normalize(path.join(DIST_DIR, relPath))
  if (!safePath.startsWith(DIST_DIR)) {
    res.statusCode = 403
    res.end('Forbidden')
    return
  }

  fs.stat(safePath, (err, stats) => {
    if (!err && stats.isFile()) {
      sendStaticFile(req, res, safePath)
      return
    }
    // SPA route fallback to index.html for extensionless routes
    if (!path.extname(relPath)) {
      const indexFile = path.join(DIST_DIR, 'index.html')
      sendStaticFile(req, res, indexFile)
      return
    }
    res.statusCode = 404
    res.end('Not found')
  })
})

server.listen(PORT, HOST, () => {
  const addr = server.address()
  activePort = typeof addr === 'object' && addr ? addr.port : PORT
  console.log(`QWERTY_PROSE_READY http://localhost:${activePort}/`)
})

function shutdown() {
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(0), 500).unref()
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)

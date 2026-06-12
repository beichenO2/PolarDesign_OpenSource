#!/usr/bin/env node
/**
 * PolarDesign HTTP 适配层 — PolarUI executor @ :3920
 * 启动: npx tsx PolarDesign/server.mjs
 */
import { createServer } from 'node:http'
import { writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.POLARDESIGN_PORT ?? 3920)

const { designResolve } = await import('./tools/resolve.ts')
const { designGenerate } = await import('./tools/generate.ts')
const { designCritique } = await import('./tools/critique.ts')

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', c => chunks.push(c))
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {})
      } catch (e) {
        reject(e)
      }
    })
    req.on('error', reject)
  })
}

const routes = {
  '/api/design/resolve': async (body) => {
    const keywords = body.keywords ?? body.query ?? ''
    const kw = Array.isArray(keywords) ? keywords.join(',') : String(keywords)
    return designResolve(kw)
  },
  '/api/design/generate': async (body) => {
    const skill = body.skill ?? 'doc/report'
    const system = body.system ?? 'polar-tech'
    const brief = body.brief ?? body
    const outDir = join(tmpdir(), 'polardesign-out')
    const outPath = join(outDir, `gen-${Date.now()}.html`)
    return designGenerate({ skill, system, brief, outputPath: outPath })
  },
  '/api/design/critique': async (body) => {
    const html = String(body.html ?? '')
    return designCritique(html)
  },
  '/api/design/preview': async (body) => {
    const html = String(body.html ?? '')
    const path = join(tmpdir(), `preview-${Date.now()}.html`)
    writeFileSync(path, html, 'utf-8')
    return { preview_url: `file://${path}`, path }
  },
}

const server = createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  const url = new URL(req.url ?? '/', `http://127.0.0.1:${PORT}`)
  const handler = routes[url.pathname]

  if (!handler) {
    res.writeHead(404, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'not found', path: url.pathname }))
    return
  }

  try {
    const body = req.method === 'GET' ? Object.fromEntries(url.searchParams) : await readBody(req)
    const result = await handler(body)
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ result }))
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }))
  }
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[PolarDesign] HTTP adapter http://127.0.0.1:${PORT}`)
})

#!/usr/bin/env node
// One-command platform launcher: installs nothing, builds the frontend if
// needed, starts the backend API and the static frontend server (with a
// same-origin /api proxy), and shuts both down together on Ctrl+C.
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const backendDir = path.join(root, 'backend')
const frontendDir = path.join(root, 'frontend', 'AI-SASS')
const distIndex = path.join(frontendDir, 'dist', 'index.html')

const run = (script, cwd, label, env = process.env) => {
  const child = spawn(process.execPath, [script], {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    env,
  })

  const pipe = (stream) => {
    stream.setEncoding('utf8')
    stream.on('data', (chunk) => {
      process.stdout.write(`[${label}] ${chunk}`)
    })
  }

  pipe(child.stdout)
  pipe(child.stderr)
  child.on('error', (error) => {
    console.error(`[${label}] ${error.message}`)
    shutdown(1)
  })
  child.on('exit', (code) => { if (!stopping) shutdown(code || 1) })
  return child
}

const children = []
let stopping = false

const shutdown = (code = 0) => {
  if (stopping) return
  stopping = true
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGTERM')
    }
  }
  process.exit(code)
}

process.on('SIGINT', () => shutdown())
process.on('SIGTERM', () => shutdown())

const main = () => {
  if (!fs.existsSync(path.join(backendDir, 'node_modules'))) {
    console.error('[setup] backend/node_modules missing. Run: npm run install:all')
    process.exit(1)
  }

  if (!fs.existsSync(distIndex)) {
    if (!fs.existsSync(path.join(frontendDir, 'node_modules'))) {
      console.error('[setup] frontend/AI-SASS/node_modules missing. Run: npm run install:all')
      process.exit(1)
    }
    console.log('[build] dist/ missing — building frontend...')
    const build = spawn(process.execPath, ['scripts/build.cjs'], { cwd: frontendDir, stdio: 'inherit' })
    build.on('exit', (code) => {
      if (code !== 0) {
        console.error('[build] frontend build failed.')
        process.exit(code)
      }
      startServers()
    })
    return
  }

  startServers()
}

const startServers = () => {
  const backendPort = process.env.BACKEND_PORT || '8787'
  const frontendPort = process.env.FRONTEND_PORT || '4173'
  console.log(`[start] launching backend API on :${backendPort} and frontend on :${frontendPort} ...`)
  // The backend listens on loopback by default; the frontend server proxies
  // same-origin /api requests to it, so only the frontend port is public.
  children.push(run('src/server.js', backendDir, 'backend', {
    ...process.env,
    PORT: backendPort,
    HOST: process.env.BACKEND_HOST || '127.0.0.1',
  }))
  children.push(run('scripts/preview.cjs', frontendDir, 'frontend', {
    ...process.env,
    PORT: frontendPort,
    HOST: process.env.HOST || '127.0.0.1',
    API_PROXY_ORIGIN: process.env.API_PROXY_ORIGIN || `http://127.0.0.1:${backendPort}`,
  }))
  console.log('')
  console.log(`  Frontend:  http://127.0.0.1:${frontendPort}`)
  console.log(`  API:       http://127.0.0.1:${frontendPort}/api/health`)
  console.log('')
}

main()

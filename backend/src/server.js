import './loadEnv.js'
import http from 'node:http'
import { config } from './config.js'
import { cleanupRateLimits, isRateLimited } from './rateLimit.js'
import { getClientIp, sendCorsJson, sendOptions } from './http.js'
import { routeRequest } from './routes.js'
import { closeStore } from './services/store.js'

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      return sendOptions(res)
    }

    const ip = getClientIp(req)

    if (isRateLimited(ip)) {
      return sendCorsJson(res, 429, {
        ok: false,
        error: 'Too many requests. Please try again shortly.',
      })
    }

    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
    return await routeRequest(req, res, url.pathname)
  } catch (error) {
    return sendCorsJson(res, error.status || 500, {
      ok: false,
      error: error.status ? error.message : 'Unexpected server error.',
    })
  }
})

setInterval(cleanupRateLimits, 60_000).unref()

if (process.env.NODE_ENV !== 'test') {
  if (config.nodeEnv === 'production') {
    const warnings = []
    if (!config.hasClerkSecret && !config.allowDemoAuth) warnings.push('CLERK_SECRET_KEY is not set: every protected request will be rejected.')
    if (config.allowDemoAuth) warnings.push('ALLOW_DEMO_AUTH=true in production: anyone can act as the demo user.')
    if (!config.mongoUri) warnings.push('MONGODB_URI is not set: data is stored in local JSON files (single instance only, back up DATA_DIR).')
    if (config.frontendOrigin === '*') warnings.push('FRONTEND_ORIGIN=* allows any website to call this API.')
    if (!config.hasAnthropicKey) warnings.push('ANTHROPIC_API_KEY is not set: text tools return labeled demo output.')
    if (!config.hasOpenAiKey) warnings.push('OPENAI_API_KEY is not set: image tools return labeled demo output.')
    for (const warning of warnings) console.warn(`[config] ${warning}`)
  }

  server.listen(config.port, process.env.HOST || undefined, () => {
    console.log(`AI SaaS backend listening on port ${server.address().port}`)
  })

  // Graceful shutdown: stop accepting connections, let in-flight requests
  // finish (bounded), then close the database client.
  let shuttingDown = false
  const shutdown = (signal) => {
    if (shuttingDown) return
    shuttingDown = true
    console.log(`Received ${signal}, shutting down...`)
    const force = setTimeout(() => process.exit(1), 10_000)
    force.unref()
    server.close(async () => {
      await closeStore()
      process.exit(0)
    })
    server.closeIdleConnections?.()
  }
  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

export default server

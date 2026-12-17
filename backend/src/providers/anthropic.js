import { config } from '../config.js'

// The Anthropic SDK is an optional dependency. It is loaded lazily so the
// backend still boots (in deterministic demo mode) on hosts where the package
// is not installed or the API key is not configured.
let clientPromise = null

const getClient = async () => {
  if (!config.hasAnthropicKey) {
    return null
  }

  if (!clientPromise) {
    clientPromise = import('@anthropic-ai/sdk')
      .then(({ default: Anthropic }) => new Anthropic({ apiKey: config.anthropicApiKey }))
      .catch((error) => {
        console.warn('Anthropic SDK unavailable:', error.name)
        throw Object.assign(new Error('Text provider unavailable.'), { status: 503 })
      })
  }

  return clientPromise
}

export const isLiveAiEnabled = () => config.hasAnthropicKey

/**
 * Generate text with Claude. Streams the response so large outputs do not hit
 * HTTP timeouts, and returns the concatenated text. Returns null when live AI
 * is not configured. Configured provider failures are reported to the caller.
 */
// Test seam: lets the provider tests supply a mocked client without network.
export const setTextClientForTests = (client) => {
  clientPromise = client ? Promise.resolve(client) : null
}

const FALLBACK_BETA = 'server-side-fallback-2026-06-01'

const buildRequest = ({ system, prompt, maxTokens }) => {
  const request = {
    model: config.anthropicModel,
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content: prompt }],
  }

  if (config.anthropicFallbackModel) {
    request.betas = [FALLBACK_BETA]
    request.fallbacks = [{ model: config.anthropicFallbackModel }]
  }

  return request
}

/**
 * Generate text with Claude. Streams the response so large outputs do not hit
 * HTTP timeouts, and returns the concatenated text. Returns null when live AI
 * is not configured. Configured provider failures are reported to the caller.
 * Requests the model declines (stop_reason "refusal") are reported as 422 so
 * the user can rephrase, rather than as a provider outage.
 */
export const generateText = async ({ system, prompt, maxTokens = 8192 }) => {
  const client = await getClient()

  if (!client) {
    return null
  }

  let message
  try {
    const request = buildRequest({ system, prompt, maxTokens })
    const stream = request.betas
      ? client.beta.messages.stream(request)
      : client.messages.stream(request)
    message = await stream.finalMessage()
  } catch (error) {
    console.error('Anthropic request failed:', error.status || error.name)
    throw Object.assign(new Error('Text provider unavailable. Please try again later.'), { status: 502 })
  }

  if (message.stop_reason === 'refusal') {
    console.warn('Anthropic request declined:', message.stop_details?.category || 'unspecified')
    throw Object.assign(new Error('This request could not be completed. Please rephrase it and try again.'), { status: 422 })
  }

  const output = message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
    .trim()

  if (!output) {
    console.error('Anthropic request failed: empty output, stop_reason', message.stop_reason)
    throw Object.assign(new Error('Text provider unavailable. Please try again later.'), { status: 502 })
  }

  return output
}

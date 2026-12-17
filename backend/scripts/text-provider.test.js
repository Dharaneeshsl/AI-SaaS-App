import test from 'node:test'
import assert from 'node:assert/strict'
import { config } from '../src/config.js'
import { generateText, setTextClientForTests } from '../src/providers/anthropic.js'

const mockClient = (result, calls) => {
  const stream = (kind) => (request) => {
    calls.push({ kind, request })
    return { finalMessage: async () => (typeof result === 'function' ? result() : result) }
  }
  return { messages: { stream: stream('messages') }, beta: { messages: { stream: stream('beta') } } }
}

test('text generation uses the configured model, fallback, and reports refusals distinctly', async () => {
  const previous = { ...config }
  try {
    config.hasAnthropicKey = false
    setTextClientForTests(null)
    assert.equal(await generateText({ system: 's', prompt: 'p' }), null)

    config.hasAnthropicKey = true
    config.anthropicModel = 'claude-opus-5-5'
    config.anthropicFallbackModel = 'claude-opus-4-8'
    const calls = []
    setTextClientForTests(mockClient({ stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'Hello' }] }, calls))
    assert.equal(await generateText({ system: 'sys', prompt: 'hi', maxTokens: 100 }), 'Hello')
    assert.equal(calls[0].kind, 'beta')
    assert.equal(calls[0].request.model, 'claude-opus-5-5')
    assert.deepEqual(calls[0].request.fallbacks, [{ model: 'claude-opus-4-8' }])
    assert.deepEqual(calls[0].request.betas, ['server-side-fallback-2026-06-01'])
    assert.equal(calls[0].request.max_tokens, 100)

    config.anthropicFallbackModel = ''
    await generateText({ system: 'sys', prompt: 'hi' })
    assert.equal(calls[1].kind, 'messages')
    assert.equal('fallbacks' in calls[1].request, false)

    setTextClientForTests(mockClient({ stop_reason: 'refusal', stop_details: { category: 'cyber' }, content: [] }, []))
    await assert.rejects(generateText({ system: 's', prompt: 'p' }), { status: 422 })

    setTextClientForTests(mockClient({ stop_reason: 'max_tokens', content: [{ type: 'thinking', thinking: '' }] }, []))
    await assert.rejects(generateText({ system: 's', prompt: 'p' }), { status: 502 })

    setTextClientForTests(mockClient(() => { throw Object.assign(new Error('secret upstream detail'), { status: 529 }) }, []))
    await assert.rejects(generateText({ system: 's', prompt: 'p' }), (error) => error.status === 502 && !error.message.includes('secret'))
  } finally {
    setTextClientForTests(null)
    Object.assign(config, previous)
  }
})

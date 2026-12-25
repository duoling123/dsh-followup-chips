/**
 * Host half of the follow-up chips bundle.
 *
 * Exposes one Remote method, `followupChips.suggest`, which asks the current
 * default model for a few short "what would the user say next" suggestions
 * after a completed assistant reply. The client keeps its own local heuristic
 * engine and falls back to it whenever this service is unavailable.
 */

const SERVICE_KEY = 'followupChips'
const REMOTE_METHODS = '@deepseek-ai/dsh-typert-protocol/remote-methods'
const TIMEOUT_MS = 30000

const SYSTEM_PROMPT = [
  'You generate follow-up suggestion chips for a chat interface.',
  'You receive the user\'s last request and the assistant\'s completed reply. Predict the few most likely next messages the user would want to send.',
  'Rules:',
  '- Write in the same language as the user\'s last message (Chinese when it is Chinese, English when it is English).',
  '- Write from the user\'s first-person perspective, as a direct message to the assistant.',
  '- Each suggestion is a short, concrete, immediately actionable phrase (Chinese: at most 22 characters; English: at most 9 words).',
  '- Give distinct intents: check a result, drill into a detail, ask for a fix, or take the next step.',
  '- Anchor suggestions in specifics from the exchange (file names, addresses, options, failures) whenever available.',
  '- Never repeat something already answered; never output pleasantries such as "谢谢" or "Thanks".',
  '- Do not add numbering, explanations, markdown, or emoji.',
  '- Output ONLY a JSON array of strings, for example: ["...", "...", "..."]',
].join('\n')

/**
 * Clamp an untrusted numeric option into the accepted range.
 * @param {unknown} value raw value sent by the client.
 * @param {number} fallback value used when the input is not a finite number.
 * @param {number} min lower bound.
 * @param {number} max upper bound.
 * @returns {number} clamped integer.
 */
function clampInteger(value, fallback, min, max) {
  const number = typeof value === 'number' && Number.isFinite(value) ? Math.trunc(value) : fallback
  return Math.min(max, Math.max(min, number))
}

/**
 * Keep the beginning and the end of an over-long reply, where the useful detail usually lives.
 * @param {string} text raw text.
 * @param {number} max maximum length in characters.
 * @returns {string} shortened text.
 */
function shorten(text, max) {
  if (text.length <= max) return text
  const head = Math.ceil(max * 0.6)
  const tail = Math.floor(max * 0.4)
  return `${text.slice(0, head)}\n…\n${text.slice(-tail)}`
}

/**
 * Parse the model output into a clean list of short suggestions.
 * Accepts a JSON array (optionally fenced) and falls back to line splitting.
 * @param {string} text raw model output.
 * @param {number} count requested number of suggestions.
 * @returns {string[]} cleaned suggestions.
 */
function parseSuggestions(text, count) {
  const cleaned = String(text ?? '').replace(/```(?:json)?/gi, '').trim()
  const limit = clampInteger(count, 3, 1, 5)
  const pushUnique = (list, raw) => {
    if (typeof raw !== 'string') return
    let item = raw.trim().replace(/^\s*(?:[-*•]|\d+[.、)]|[（(]\d+[）)])\s+/, '').trim()
    item = item.replace(/^["'“”‘’「」『』]+|["'“”‘’「」『』]+$/g, '').trim()
    if (item.length < 2 || item.length > 80) return
    const key = item.replace(/\s+/g, '').toLowerCase()
    if (list.some((existing) => existing.replace(/\s+/g, '').toLowerCase() === key)) return
    list.push(item)
  }
  const result = []
  try {
    const start = cleaned.indexOf('[')
    const end = cleaned.lastIndexOf(']')
    const json = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned
    const parsed = JSON.parse(json)
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (result.length >= limit) break
        pushUnique(result, item)
      }
      if (result.length > 0) return result
    }
  } catch {
    // Not JSON: treat each non-empty line as one candidate below.
  }
  for (const line of cleaned.split(/\r?\n/)) {
    if (result.length >= limit) break
    pushUnique(result, line)
  }
  return result
}

/**
 * Build the single user message carrying the exchange to the model.
 * @param {string} prompt the user's last message.
 * @param {string} reply the assistant's completed reply.
 * @param {number} count number of suggestions to request.
 * @returns {string} user message text.
 */
function buildUserMessage(prompt, reply, count) {
  const userPart = prompt ? shorten(prompt, 2500) : '(not available)'
  return [
    '【用户上一条消息】',
    userPart,
    '',
    '【助手回复】',
    shorten(reply, 9000),
    '',
    `请给出 ${count} 条追问建议，只输出 JSON 字符串数组。`,
  ].join('\n')
}

/**
 * Plain-object service registered under `followupChips`.
 * The marker on its prototype lets the Gateway's source-mode discovery find
 * `suggest` without generated code.
 */
class FollowupChipsService {
  /**
   * @param {object} ctx owning Cordis context.
   */
  constructor(ctx) {
    this.host = ctx
    this.typertRemote = Object.freeze({ service: this, serviceKey: SERVICE_KEY, namespace: SERVICE_KEY })
  }

  /**
   * Ask the current default model for follow-up suggestions.
   * @param {{ prompt?: string, reply?: string, count?: number, sessionId?: string }} input exchange context.
   * @param {AbortSignal} [signal] cancellation signal supplied by the Gateway.
   * @returns {Promise<{ suggestions: string[], model: string }>} suggestions and the model that produced them.
   */
  async suggest(input, signal) {
    const raw = input !== null && typeof input === 'object' ? input : {}
    const prompt = typeof raw.prompt === 'string' ? raw.prompt.trim() : ''
    const reply = typeof raw.reply === 'string' ? raw.reply.trim() : ''
    if (reply.length === 0) throw new Error('followup-chips: reply is empty')
    const count = clampInteger(raw.count, 3, 1, 5)
    const sessionId = typeof raw.sessionId === 'string' && raw.sessionId.length > 0 ? raw.sessionId : undefined

    const selection = this.host.agentDefaultModel.currentSelection()
    if (!selection || typeof selection.provider !== 'string' || typeof selection.model !== 'string'
      || selection.provider.length === 0 || selection.model.length === 0) {
      throw new Error('followup-chips: no default model is configured')
    }

    const timeout = AbortSignal.timeout(TIMEOUT_MS)
    const combined = signal === undefined ? timeout : AbortSignal.any([signal, timeout])
    const call = await this.host.llm.prepareCall({
      provider: selection.provider,
      model: selection.model,
      maxTokens: 640,
    }, combined)
    const messages = [{ role: 'user', content: [{ type: 'text', text: buildUserMessage(prompt, reply, count) }] }]

    let text = ''
    let finish
    for await (const chunk of call.stream({
      ...call.config,
      messages,
      system: SYSTEM_PROMPT,
      signal: combined,
      ...(sessionId === undefined ? {} : { sessionId }),
      purpose: 'followup-chips',
    })) {
      if (chunk && chunk.type === 'text-delta' && typeof chunk.text === 'string') text += chunk.text
      else if (chunk && chunk.type === 'finish') finish = chunk.reason
    }

    const suggestions = parseSuggestions(text, count)
    if (suggestions.length === 0) {
      const reason = finish && typeof finish.kind === 'string' ? finish.kind : 'empty response'
      throw new Error(`followup-chips: model returned no usable suggestions (${reason})`)
    }
    return { suggestions, model: call.config.model }
  }
}

// Source-mode Remote markers live on the class prototype, in the same shape the
// `@Remote` decorator writes. Declared once at module load.
Object.defineProperty(FollowupChipsService.prototype, REMOTE_METHODS, {
  configurable: true,
  value: Object.freeze({
    version: 1,
    methods: Object.freeze([
      Object.freeze({ method: 'suggest', invocation: Object.freeze({ kind: 'direct' }) }),
    ]),
  }),
})

export const name = 'followup-chips'
export const inject = ['llm', 'agentDefaultModel']

/**
 * Register the follow-up suggestion service.
 * @param {object} ctx host plugin context.
 */
export function apply(ctx) {
  ctx.provide(SERVICE_KEY, new FollowupChipsService(ctx))
}

/**
 * Browser half of the follow-up chips bundle.
 *
 * - Renders suggestion chips under completed assistant replies
 *   (`conversation.chat.turnTail`, the area just above the message action row).
 * - Hybrid mode: local heuristics show up immediately, then the current default
 *   model refines them through the Host's `followupChips.suggest` Remote method.
 * - Adds a "追问气泡" page to Settings for switching modes and click behaviour.
 */
window.__ModuleLoader__.load({
  id: '@local/followup-chips',
  factory(require) {
    const ReactMod = require('react')
    const React = ReactMod && ReactMod.createElement ? ReactMod : (ReactMod && ReactMod.default ? ReactMod.default : ReactMod)
    const { createElement: h, useEffect, useMemo, useRef, useState } = React

    const NS = 'followupChips'
    const PACKAGE = '@local/followup-chips'
    const MODES = ['hybrid', 'heuristic', 'llm']
    const CLICKS = ['fill', 'send']
    const LAYOUTS = ['horizontal', 'vertical']
      const FONT_SIZE_MIN = 9
      const FONT_SIZE_MAX = 24
      const FONT_SIZE_STEP = 0.5
      const LEGACY_FONT_SIZE = { small: '12', medium: '13', large: '15' }
      const HUE_MIN = 0
      const HUE_MAX = 360
      const LEGACY_COLOR = { theme: 'default', blue: '211', green: '141', orange: '32', purple: '275' }
      // Apple system colors (iOS) — exact hex for the swatches, hue for the chip.
      const PRESET_COLORS = [
        { key: 'default', value: 'default', hex: 'var(--dsw-alias-label-secondary, #999999)' },
        { key: 'red', hue: 3, hex: '#FF3B30' },
        { key: 'orange', hue: 32, hex: '#FF9500' },
        { key: 'yellow', hue: 48, hex: '#FFCC00' },
        { key: 'green', hue: 141, hex: '#34C759' },
        { key: 'teal', hue: 189, hex: '#30B0C7' },
        { key: 'blue', hue: 211, hex: '#007AFF' },
        { key: 'purple', hue: 275, hex: '#AF52DE' },
        { key: 'black', value: 'black', hex: '#1C1C1E' },
      ]
      const STYLES = ['default', 'liquid', 'frosted']
      const FONTS = ['system', 'serif', 'mono']
      const FONT_FAMILIES = {
        system: "var(--dsw-font-family, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif)",
        serif: "Georgia, 'Times New Roman', 'Songti SC', 'SimSun', serif",
        mono: "'SF Mono', 'Cascadia Code', 'Consolas', 'Courier New', monospace",
      }
      const DEFAULT_MODE = 'hybrid'
      const DEFAULT_CLICK = 'fill'
      const DEFAULT_LAYOUT = 'horizontal'
      const DEFAULT_FONT_SIZE = '13'
      const DEFAULT_COLOR = 'default'
      const DEFAULT_FONT = 'system'
      const DEFAULT_STYLE = 'default'
    const REQUEST_TIMEOUT_MS = 30000
    const STORAGE_MODE = 'followup-chips.mode'
    const STORAGE_CLICK = 'followup-chips.click'
    const STORAGE_LAYOUT = 'followup-chips.layout'
    const STORAGE_FONT_SIZE = 'followup-chips.fontSize'
      const STORAGE_COLOR = 'followup-chips.color'
      const STORAGE_FONT = 'followup-chips.font'
      const STORAGE_STYLE = 'followup-chips.style'
    const HYBRID_LIMIT = 4
    const LOCAL_LIMIT = 3
    const LLM_LIMIT = 4

    // ------------------------------------------------------------------
    // Strings
    // ------------------------------------------------------------------

    const MESSAGES = {
      zh: {
        nav: '追问气泡',
        desc: '在每条已完成的助手回复下方显示可点击的追问建议。选择生成方式，以及点击气泡时是填入输入框还是直接发送。',
        modeLabel: '建议生成方式',
        modeHybrid: '混合（推荐）',
        modeHybridDesc: '先用本地规则立即给出建议，再让当前默认模型精炼补充；模型建议优先，本地建议补位，最多 4 条。',
        modeHeuristic: '仅本地',
        modeHeuristicDesc: '只使用本地启发式规则，不发起任何请求，零延迟。',
        modeLlm: '仅模型',
        modeLlmDesc: '只显示当前默认模型生成的建议；生成失败或为空时自动回退到本地建议。',
        clickLabel: '点击气泡时',
        clickFill: '填入输入框',
        clickFillDesc: '先把建议放进输入框，可以修改后再发送。',
        clickSend: '直接发送',
        clickSendDesc: '点击后立即把这条追问发送出去。',
        layoutLabel: '呈现方式',
        layoutHorizontal: '横向',
        layoutHorizontalDesc: '气泡横向排列，放不下时自动换行。',
        layoutVertical: '竖向',
        layoutVerticalDesc: '气泡竖排，每条占一行。',
        fontSizeLabel: '字号',
        fontSizeSmall: '小',
        fontSizeSmallDesc: '气泡更紧凑。',
        fontSizeMedium: '默认',
        fontSizeMediumDesc: '适中大小。',
        fontSizeLarge: '大',
        fontSizeLargeDesc: '气泡更大，更易点击。',
        preview: '追问建议 ↗',
        colorLabel: '气泡颜色',
        presetLabel: '标准色',
        colorDefault: '默认',
        colorRed: '红',
        colorOrange: '橙',
        colorYellow: '黄',
        colorGreen: '绿',
        colorTeal: '青',
        colorBlue: '蓝',
        colorPurple: '紫',
        colorBlack: '黑',
        fontLabel: '字体',
        fontSystem: '系统默认',
        fontSystemDesc: '跟随系统界面字体。',
        fontSerif: '衬线',
        fontSerifDesc: '宋体 / Georgia 等衬线字体。',
        fontMono: '等宽',
        fontMonoDesc: '代码风格的等宽字体。',
        styleLabel: '气泡样式',
        styleDefault: '默认',
        styleDefaultDesc: '常规胶囊气泡。',
        styleLiquid: '液态玻璃',
        styleLiquidDesc: '半透明高光，玻璃折射质感。',
        styleFrosted: '柔光玻璃',
        styleFrostedDesc: '柔和毛玻璃，朦胧透光。',
        note: '设置保存在当前浏览器中，修改后立即生效。仅本地模式不会发起任何请求；混合与仅模型模式只会调用 DSH 当前配置的默认模型，不经过其他服务。',
        loading: '正在生成追问建议…',
        statusTitle: '运行状态',
        statusIdle: '尚未调用过默认模型。',
        statusOk: '最近一次模型调用成功',
        statusError: '最近一次模型调用失败',
        statusClear: '清除状态',
        resetDefaults: '恢复默认设置',
      },
      en: {
        nav: 'Follow-up chips',
        desc: 'Show clickable follow-up suggestions under each completed assistant reply. Choose how suggestions are produced and what clicking a chip does.',
        modeLabel: 'How suggestions are produced',
        modeHybrid: 'Hybrid (recommended)',
        modeHybridDesc: 'Local heuristics appear instantly, then the current default model refines them. Model suggestions come first and local ones fill the gaps, up to 4.',
        modeHeuristic: 'Local only',
        modeHeuristicDesc: 'Use only local heuristics. No requests, no latency.',
        modeLlm: 'Model only',
        modeLlmDesc: 'Show only suggestions from the current default model. Falls back to local suggestions when generation fails or returns nothing.',
        clickLabel: 'When clicking a chip',
        clickFill: 'Fill the input box',
        clickFillDesc: 'Put the suggestion into the composer first; you can edit it before sending.',
        clickSend: 'Send immediately',
        clickSendDesc: 'Send the follow-up as soon as it is clicked.',
        layoutLabel: 'Layout',
        layoutHorizontal: 'Horizontal',
        layoutHorizontalDesc: 'Chips flow in a row and wrap when needed.',
        layoutVertical: 'Vertical',
        layoutVerticalDesc: 'Chips stack vertically, one per line.',
        fontSizeLabel: 'Font size',
        fontSizeSmall: 'Small',
        fontSizeSmallDesc: 'Compact chips.',
        fontSizeMedium: 'Default',
        fontSizeMediumDesc: 'Medium size.',
        fontSizeLarge: 'Large',
        fontSizeLargeDesc: 'Larger, easier to click.',
        preview: 'Follow-up ↗',
        colorLabel: 'Chip color',
        presetLabel: 'Presets',
        colorDefault: 'Default',
        colorRed: 'Red',
        colorOrange: 'Orange',
        colorYellow: 'Yellow',
        colorGreen: 'Green',
        colorTeal: 'Teal',
        colorBlue: 'Blue',
        colorPurple: 'Purple',
        colorBlack: 'Black',
        fontLabel: 'Font',
        fontSystem: 'System',
        fontSystemDesc: 'Follow the system UI font.',
        fontSerif: 'Serif',
        fontSerifDesc: 'Songti / Georgia and other serif fonts.',
        fontMono: 'Monospace',
        fontMonoDesc: 'Code-style monospace font.',
        styleLabel: 'Chip style',
        styleDefault: 'Default',
        styleDefaultDesc: 'Standard pill chip.',
        styleLiquid: 'Liquid glass',
        styleLiquidDesc: 'Translucent highlight with a glassy sheen.',
        styleFrosted: 'Frosted glass',
        styleFrostedDesc: 'Soft frosted glass, softly translucent.',
        note: 'Saved in this browser and applied immediately. Local-only mode sends no requests. Hybrid and model-only modes only call the default model configured in DSH and do not use any third-party service.',
        loading: 'Generating follow-up suggestions…',
        statusTitle: 'Status',
        statusIdle: 'The default model has not been called yet.',
        statusOk: 'Last model call succeeded',
        statusError: 'Last model call failed',
        statusClear: 'Clear status',
        resetDefaults: 'Reset to defaults',
      },
    }

    // ------------------------------------------------------------------
    // Preferences (localStorage, shared by the chips and the Settings page)
    // ------------------------------------------------------------------

    // Single source of truth for every preference. Adding a new setting means
    // adding one row here (storage key + accepted values + default); loading,
    // setting, resetting and cross-tab sync all derive from this table.
    const PREF_DEFS = {
      mode: { key: STORAGE_MODE, values: MODES, default: DEFAULT_MODE },
      click: { key: STORAGE_CLICK, values: CLICKS, default: DEFAULT_CLICK },
      layout: { key: STORAGE_LAYOUT, values: LAYOUTS, default: DEFAULT_LAYOUT },
      fontSize: { key: STORAGE_FONT_SIZE, range: [FONT_SIZE_MIN, FONT_SIZE_MAX], default: DEFAULT_FONT_SIZE },
      color: { key: STORAGE_COLOR, range: [HUE_MIN, HUE_MAX], extra: ['default', 'black'], default: DEFAULT_COLOR },
      font: { key: STORAGE_FONT, values: FONTS, default: DEFAULT_FONT },
      style: { key: STORAGE_STYLE, values: STYLES, default: DEFAULT_STYLE },
    }

    function prefAccepts(def, value) {
      if (typeof value !== 'string' || value === '') return false
      if (def.values) return def.values.includes(value)
      if (def.extra && def.extra.includes(value)) return true
      if (def.range) {
        const number = Number(value)
        return Number.isFinite(number) && number >= def.range[0] && number <= def.range[1]
      }
      return false
    }

    // Resolve a color preference (hue number, or 'default' / 'black') into the
    // CSS tokens the chips use for text, border, hover fill and glass sheen.
    function resolveColor(color) {
      if (color === 'default') {
        return {
          text: 'var(--dsw-alias-label-primary, inherit)',
          border: 'var(--dsw-alias-border-l1, rgba(127,127,127,.25))',
          hoverBg: 'var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12))',
          hue: 0, sat: '0%', light: '55%',
        }
      }
      if (color === 'black') {
        return {
          text: 'hsl(0, 0%, 16%)',
          border: 'hsla(0, 0%, 16%, .42)',
          hoverBg: 'hsla(0, 0%, 16%, .12)',
          hue: 0, sat: '0%', light: '16%',
        }
      }
      const hue = Math.round(Number(color) || 220)
      return {
        text: 'hsl(' + hue + ', 72%, 48%)',
        border: 'hsla(' + hue + ', 72%, 48%, .42)',
        hoverBg: 'hsla(' + hue + ', 72%, 48%, .12)',
        hue, sat: '85%', light: '55%',
      }
    }

    const prefs = {}
    for (const name of Object.keys(PREF_DEFS)) prefs[name] = PREF_DEFS[name].default
    let prefsSnapshot = { ...prefs }
    const prefsListeners = new Set()
    let storageBound = false

    function loadPrefsFromStorage() {
      try {
        for (const name of Object.keys(PREF_DEFS)) {
          const def = PREF_DEFS[name]
          const value = window.localStorage.getItem(def.key)
          if (value === null) continue
          if (prefAccepts(def, value)) {
            prefs[name] = value
          } else if (name === 'fontSize' && LEGACY_FONT_SIZE[value]) {
            // Migrate the old 3-step enum (small/medium/large) to the numeric scale.
            prefs[name] = LEGACY_FONT_SIZE[value]
          } else if (name === 'color' && LEGACY_COLOR[value]) {
            // Migrate the old color palette names to their hue equivalents.
            prefs[name] = LEGACY_COLOR[value]
          }
        }
      } catch (_error) {
        // Storage may be unavailable (private mode, blocked cookies): keep defaults.
      }
    }

    function publishPrefs() {
      prefsSnapshot = { ...prefs }
      for (const listener of Array.from(prefsListeners)) {
        try { listener() } catch (_error) { /* one broken listener must not stop others */ }
      }
    }

    function setPref(name, value) {
      const def = PREF_DEFS[name]
      if (!def || !prefAccepts(def, value)) return
      prefs[name] = value
      try { window.localStorage.setItem(def.key, value) } catch (_error) { /* in-memory only */ }
      publishPrefs()
    }

    function subscribePrefs(listener) {
      prefsListeners.add(listener)
      return () => { prefsListeners.delete(listener) }
    }

    function resetPrefs() {
      for (const name of Object.keys(PREF_DEFS)) {
        prefs[name] = PREF_DEFS[name].default
        try { window.localStorage.removeItem(PREF_DEFS[name].key) } catch (_error) { /* in-memory only */ }
      }
      publishPrefs()
    }

    function bindStorageOnce() {
      if (storageBound) return
      storageBound = true
      try {
        window.addEventListener('storage', (event) => {
          if (event.key === null) return
          const known = Object.keys(PREF_DEFS).some((name) => PREF_DEFS[name].key === event.key)
          if (!known) return
          loadPrefsFromStorage()
          publishPrefs()
        })
      } catch (_error) { /* no window events available */ }
    }

    loadPrefsFromStorage()
    bindStorageOnce()

    function usePrefs() {
      const [snapshot, setSnapshot] = useState(prefsSnapshot)
      useEffect(() => subscribePrefs(() => setSnapshot(prefsSnapshot)), [])
      return snapshot
    }

    // ------------------------------------------------------------------
    // Last model-call status (observable in Settings; error is no longer silent)
    // ------------------------------------------------------------------

    const lastStatus = { kind: 'idle', message: '', model: '', at: 0 }
    const statusListeners = new Set()

    function publishStatus() {
      for (const listener of Array.from(statusListeners)) {
        try { listener() } catch (_error) { /* one broken listener must not stop others */ }
      }
    }

    function setLastStatus(next) {
      lastStatus.kind = next.kind
      lastStatus.message = next.message || ''
      lastStatus.model = next.model || ''
      lastStatus.at = next.at || Date.now()
      publishStatus()
    }

    function clearLastStatus() {
      setLastStatus({ kind: 'idle', message: '', model: '', at: 0 })
    }

    function subscribeStatus(listener) {
      statusListeners.add(listener)
      return () => { statusListeners.delete(listener) }
    }

    function useLastStatus() {
      const [snapshot, setSnapshot] = useState({ ...lastStatus })
      useEffect(() => subscribeStatus(() => setSnapshot({ ...lastStatus })), [])
      return snapshot
    }

    // ------------------------------------------------------------------
    // Remote call to the Host (followupChips.suggest)
    // ------------------------------------------------------------------

    let remoteMounted = null

    const FOLLOWUP_INPUT_CODEC = {
      mode: 'strict',
      typeSymbol: 'FollowupChipsSuggestInput',
      create: () => ({
        parse(value) {
          if (value === null || typeof value !== 'object' || Array.isArray(value)) {
            throw new Error('followup-chips: input must be an object')
          }
          if (typeof value.prompt !== 'string') value.prompt = ''
          if (typeof value.reply !== 'string') throw new Error('followup-chips: reply must be a string')
          if (value.count !== undefined && (typeof value.count !== 'number' || !Number.isFinite(value.count))) {
            throw new Error('followup-chips: count must be a number')
          }
          if (value.sessionId !== undefined && typeof value.sessionId !== 'string') value.sessionId = ''
          return value
        },
      }),
    }

    const FOLLOWUP_DESCRIPTOR = {
      id: PACKAGE + '#followupChips/suggest',
      service: 'followupChips',
      namespace: 'followupChips',
      method: 'suggest',
      invocation: { kind: 'direct' },
      parameters: [
        { name: 'input', wire: 'input', source: 'json', codec: FOLLOWUP_INPUT_CODEC },
      ],
      cancellation: { parameter: 'signal' },
      result: { mode: 'src-json' },
    }

    function ensureRemote(ctx) {
      if (remoteMounted !== null) return remoteMounted
      remoteMounted = Promise.resolve()
        .then(() => ctx.remote.$mount({ package: PACKAGE, descriptors: [FOLLOWUP_DESCRIPTOR] }))
        .then(() => true)
        .catch((error) => {
          remoteMounted = null
          throw error
        })
      return remoteMounted
    }

    /**
     * Ask the Host for model suggestions.
     * @returns {Promise<string[]>} cleaned suggestions (may be empty).
     */
    async function requestModelSuggestions(ctx, prompt, reply, count, signal, sessionId) {
      if (!ctx) throw new Error('followup-chips: context unavailable')
      await ensureRemote(ctx)
      // The Gateway installs each namespace as a top-level service named
      // `remote.<namespace>` (see remoteServiceKey in dsh-api-gateway), so it is
      // read via ctx.get() — NOT ctx.remote.<namespace>, which trips Cordis'
      // inject check.
      const namespace = ctx.get('remote.followupChips')
      if (!namespace || typeof namespace.suggest !== 'function') {
        throw new Error('followup-chips: Remote method is not mounted')
      }
      const result = await namespace.suggest({ prompt, reply, count, sessionId: sessionId || '' }, signal)
      if (!result || result.ok !== true) {
        const error = result && result.error
        throw new Error(error && error.message ? error.message : 'followup-chips: request failed')
      }
      const value = result.value || {}
      const list = Array.isArray(value.suggestions) ? value.suggestions : []
      const items = list.map((item) => cleanSuggestion(item)).filter((item) => item.length > 0)
      return { items, model: typeof value.model === 'string' ? value.model : '' }
    }

    // ------------------------------------------------------------------
    // Suggestion text helpers and local heuristic engine
    // ------------------------------------------------------------------

    const CODE_EXTENSIONS = new Set([
      'js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'py', 'go', 'rs', 'java', 'kt', 'swift', 'c', 'cc', 'cpp',
      'h', 'hpp', 'cs', 'php', 'rb', 'sh', 'bash', 'ps1', 'sql', 'css', 'scss', 'less', 'html', 'vue', 'svelte',
    ])
    const DOC_EXTENSIONS = new Set([
      'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'md', 'markdown', 'txt', 'rtf', 'csv', 'epub',
    ])
    const EXT_ALT = 'pdf|docx?|xlsx?|pptx?|md|markdown|txt|rtf|csv|epub|json|ya?ml|toml|jsx?|mjs|cjs|tsx?|py|go|rs|java|kt|swift|cpp|cc|cs|php|rb|sh|bash|ps1|sql|css|scss|less|html|vue|svelte|zip|png|jpe?g|gif|webp|svg'
    const ASCII_FILE_PATTERN = new RegExp('(?:[A-Za-z]:\\\\[^\\s，。；：、"“”\'（）()<>]+|[A-Za-z0-9_.\\-]+(?:[\\\\/][A-Za-z0-9_.\\-]+)*)\\.(?:' + EXT_ALT + ')\\b', 'gi')
    const QUOTED_FILE_PATTERN = new RegExp('[`"\'“”‘’「」『』]([^`"\'“”‘’「」『』\\n]{1,80}?\\.(?:' + EXT_ALT + '))[`"\'“”‘’「」『』]', 'gi')
    const CJK_FILE_PATTERN = new RegExp('[\\u4e00-\\u9fff][\\u4e00-\\u9fffA-Za-z0-9_.\\-]*\\.(?:' + EXT_ALT + ')\\b', 'g')
    const NOT_FILES = new Set(['node.js', 'vue.js', 'react.js', 'next.js', 'nuxt.js', 'express.js', 'three.js', 'd3.js', 'chart.js', 'socket.io'])
    // Chinese replies often glue a verb directly onto a file name ("已生成季度报告.pdf").
    // Strip such leading action words from a match so the suggestion names the file itself.
    const CJK_LEAD_NOISE = [
      '先打开', '已生成', '已创建', '已导出', '已保存', '已写入', '新增了', '修改了', '更新了', '写入了', '生成了', '创建了', '导出了',
      '保存为', '打开了', '查看了', '发送了', '上传了', '下载了', '以及', '还有', '附件', '文件', '打开', '查看', '发送', '上传', '下载',
      '导出', '保存', '生成', '创建', '写入', '新增', '修改', '更新', '名为', '叫做', '看看', '把', '将', '在', '见', '的', '了', '和', '与',
    ].sort((a, b) => b.length - a.length)

    function trimFileLead(name) {
      let result = name
      let changed = true
      while (changed) {
        changed = false
        for (const noise of CJK_LEAD_NOISE) {
          if (result.startsWith(noise) && result.length - noise.length > 0) {
            result = result.slice(noise.length)
            changed = true
            break
          }
        }
      }
      return result
    }

    function fileExtension(name) {
      const index = name.lastIndexOf('.')
      return index >= 0 ? name.slice(index + 1).toLowerCase() : ''
    }

    function extractFiles(text) {
      if (typeof text !== 'string' || text.length === 0) return []
      const found = []
      const accept = (index, raw, trimLead) => {
        if (typeof raw !== 'string') return
        let base = (raw.split(/[\\/]/).pop() || raw).trim()
        base = base.replace(/^[`'"([{（【]+/, '').replace(/[.,;:!?，。；：！？]+$/, '')
        if (trimLead) base = trimFileLead(base)
        if (!base) return
        const lower = base.toLowerCase()
        if (NOT_FILES.has(lower) || base.length > 48) return
        const ext = fileExtension(base)
        if (!CODE_EXTENSIONS.has(ext) && !DOC_EXTENSIONS.has(ext)
          && !['json', 'yaml', 'yml', 'toml', 'zip', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) return
        found.push({ index, name: base })
      }
      let match
      ASCII_FILE_PATTERN.lastIndex = 0
      while ((match = ASCII_FILE_PATTERN.exec(text)) !== null) accept(match.index, match[0], false)
      QUOTED_FILE_PATTERN.lastIndex = 0
      while ((match = QUOTED_FILE_PATTERN.exec(text)) !== null) accept(match.index, match[1], true)
      CJK_FILE_PATTERN.lastIndex = 0
      while ((match = CJK_FILE_PATTERN.exec(text)) !== null) accept(match.index, match[0], true)
      found.sort((a, b) => a.index - b.index)
      const result = []
      const seen = new Set()
      for (const item of found) {
        const lower = item.name.toLowerCase()
        if (seen.has(lower)) continue
        seen.add(lower)
        result.push(item.name)
      }
      return result
    }

    function asciiLead(text) {
      return /^[\x21-\x7e]/.test(text) ? ' ' : ''
    }

    // Phrases that are filler rather than a topic, so we never ask about them.
    const NOT_TOPICS = new Set(['谢谢', 'thanks', 'thank you', '好的', 'ok', 'okay', '是的', '没错', '没问题', 'no problem', 'got it', '明白了', '收到'])

    /**
     * Extract a few concrete "things" from a reply (quoted phrases, code spans,
     * CamelCase identifiers) that a follow-up can anchor on, so the fallback
     * chips stay relevant to this exact reply instead of repeating a fixed
     * template for every conversation.
     */
    function extractTopics(text) {
      if (typeof text !== 'string' || text.length === 0) return []
      const found = []
      const push = (raw) => {
        if (!raw) return
        let item = raw.trim().replace(/^[`"'「」『』【】([{]+/, '').replace(/[.,;:!?，。；：！？)\]}]+$/, '')
        item = item.replace(/\s+/g, ' ')
        if (item.length < 2 || item.length > 40) return
        const lower = item.toLowerCase()
        if (NOT_TOPICS.has(lower)) return
        if (found.some((existing) => existing.toLowerCase() === lower)) return
        found.push(item)
      }
      let match
      const quoted = /[`"'「」『』]([^`"'「」『』\n]{2,40})[`"'「」『』]/g
      while ((match = quoted.exec(text)) !== null) push(match[1])
      const camel = /\b[A-Z][a-z]+(?:[A-Z][a-z]+)+\b/g
      while ((match = camel.exec(text)) !== null) push(match[0])
      return found.slice(0, 2)
    }

    function cleanSuggestion(raw) {
      if (typeof raw !== 'string') return ''
      let item = raw.trim()
      item = item.replace(/^\s*(?:[-*•]|\d+[.、)]|[（(]\d+[）)])\s+/, '')
      item = item.replace(/^["'“”‘’「」『』]+|["'“”‘’「」『』]+$/g, '').trim()
      item = item.replace(/\s+/g, ' ')
      if (item.length < 2 || item.length > 90) return ''
      return item
    }

    function normalizeForCompare(text) {
      return String(text).toLowerCase()
        .replace(/[\s\u3000]+/g, '')
        .replace(/[，。,.!?！？、;；:："'“”‘’「」『』（）()\[\]【】<>《》…—\-]/g, '')
    }

    function bigrams(text) {
      const grams = []
      for (let i = 0; i < text.length - 1; i += 1) grams.push(text.slice(i, i + 2))
      return grams
    }

    function similarSuggestion(a, b) {
      const x = normalizeForCompare(a)
      const y = normalizeForCompare(b)
      if (x.length === 0 || y.length === 0) return false
      if (x === y) return true
      if (x.length >= 4 && y.length >= 4 && (x.includes(y) || y.includes(x))) return true
      if (x.length < 2 || y.length < 2) return false
      const left = bigrams(x)
      const right = bigrams(y)
      const rightSet = new Set(right)
      const used = new Set()
      let common = 0
      for (const gram of left) {
        if (rightSet.has(gram) && !used.has(gram)) {
          used.add(gram)
          common += 1
        }
      }
      const union = new Set(left.concat(right)).size
      return union > 0 && common / union >= 0.45
    }

    function mergeHybrid(remote, local, limit) {
      const merged = []
      for (const raw of remote.concat(local)) {
        if (merged.length >= limit) break
        const text = cleanSuggestion(raw)
        if (!text) continue
        if (merged.some((existing) => similarSuggestion(existing, text))) continue
        merged.push(text)
      }
      return merged
    }

    function detectLanguage(prompt, reply) {
      const text = (prompt || '') + (reply || '')
      const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length
      return cjk >= 2 ? 'zh' : 'en'
    }

    /**
     * Rule-based follow-up suggestions. Ordered by how specific the situation is;
     * the first `limit` distinct candidates win.
     */
    function buildLocalSuggestions(prompt, reply, lang, limit) {
      const p = prompt || ''
      const r = reply || ''
      const text = p + '\n' + r
      const out = []
      const add = (raw) => {
        const item = cleanSuggestion(raw)
        if (!item) return
        if (out.some((existing) => similarSuggestion(existing, item))) return
        out.push(item)
      }
      const replyFiles = extractFiles(r)
      const files = replyFiles.length > 0 ? replyFiles : extractFiles(p)
      const codeFiles = files.filter((file) => CODE_EXTENSIONS.has(fileExtension(file)))
      const docFiles = files.filter((file) => DOC_EXTENSIONS.has(fileExtension(file)))

      if (lang === 'en') {
        const isEmail = /\b(email|e-mail|mailbox|inbox|spam|attachment|attached|sent|queued|delivered)\b/i.test(text)
          && (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(text) || /\b(email|e-mail|mailbox|inbox|spam|attachment|attached)\b/i.test(text))
        if (isEmail) {
          add('I didn\'t get it — check my spam folder')
          if (/\b(sent|queued|delivered|dispatched)\b/i.test(r)) {
            add(/release|official version/i.test(text) ? 'Send it again and note it is the official Release version' : 'Send it again with a short note')
          } else {
            add('Send it again for me')
          }
          if (docFiles[0]) add(`Open the attachment ${docFiles[0]} first`)
          add('Check the delivery status')
        } else {
          if (/(?:SyntaxError|TypeError|ReferenceError|RangeError|Traceback|Exception|ERR!|Uncaught|stack trace|crash(?:ed)?|\berror:)/i.test(r) && !/0 failed|all (?:tests? )?passed/i.test(r)) {
            add('What does this error mean?')
            add('Can you fix this error for me?')
            add('Show me the full stack trace')
          }
          if (/\b(plugin|extension|bundle)\b/i.test(text) && /\b(installed|enabled|activated|loaded)\b/i.test(r)) {
            add('Open the plugin and show me how it works')
            add('How do I use this plugin?')
            add('How can I change its settings?')
          }
          if (codeFiles[0]) {
            add(`Open ${codeFiles[0]}`)
            add(`Explain the key changes in ${codeFiles[0]}`)
            add(`Check ${codeFiles[0]} for issues`)
          } else if (docFiles[0]) {
            add(`Open ${docFiles[0]} first`)
            add(`Summarize ${docFiles[0]} for me`)
            add(`Check ${docFiles[0]} for anything missing`)
          }
          if (/\b(tests?|specs?)\b/i.test(text) && /\b(passed|passing|all green|succeeded)\b/i.test(r)) {
            add('Run the tests again to confirm')
          }
          if (/\b(option|options|plan|approach|proposal|recommend)\b/i.test(r)) {
            add('Let\'s start with the first option')
            add('Are there other options?')
          }
          const topics = extractTopics(r)
          for (const topic of topics) {
            if (out.length >= limit) break
            add(`Tell me more about ${topic}`)
          }
          if (out.length < limit) add('What should I do next?')
        }
        return out.slice(0, limit)
      }

      // --- Chinese ---

      const isEmail = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(text)
        || (/邮件|邮箱|垃圾邮件|收件|附件|已发送|已发出|已入队|发送成功|已投递|重新发送/.test(text)
          && /邮件|邮箱|已发送|已发出|已入队|发送成功|已投递|附件/.test(r))

      if (isEmail) {
        add('没收到，帮我查下垃圾邮件')
        if (/已发送|已发出|已入队|发送成功|已投递|发送完成|已送达/.test(r)) {
          add(/release|官方/i.test(text) ? '再发一次，注明是官方 Release 版' : '再发一次，加一句说明')
        } else {
          add('帮我再发一次')
        }
        if (docFiles[0]) add(`先打开附件 ${docFiles[0]} 看看`)
        else if (/附件|PDF/i.test(text)) add('先打开附件看看')
        add('查一下发送状态')
        add('换个邮箱地址再发一次')
      }

      if (out.length < limit
        && /报错|异常|崩溃|堆栈|traceback|SyntaxError|TypeError|ReferenceError|RangeError|ERR!|error:|Exception\b|Uncaught/i.test(r)
        && !/0 (?:failed|错误)|全部通过|无报错|没有报错/.test(r)) {
        add('这个报错是什么原因？')
        add('帮我修复这个报错')
        add('把完整报错信息发给我')
      }

      if (out.length < limit && /插件|plugin|bundle/i.test(text) && /已安装|安装成功|已启用|启用成功|装好了|加载成功|已加入|已生效/.test(r)) {
        add('打开插件看看效果')
        add('这个插件怎么用？')
        add('怎么改它的设置？')
      }

      if (out.length < limit && codeFiles.length > 0) {
        const file = codeFiles[0]
        const sep = asciiLead(file)
        add(`打开${sep}${file} 看看`)
        add(`解释一下${sep}${file} 的关键改动`)
        add(`帮我检查${sep}${file} 有没有问题`)
      } else if (out.length < limit && docFiles.length > 0) {
        const file = docFiles[0]
        const sep = asciiLead(file)
        add(`先打开${sep}${file} 看看`)
        add(`帮我总结${sep}${file} 的要点`)
        add(`检查一下${sep}${file} 有没有遗漏`)
      }

      if (out.length < limit && /测试|用例|tests?|spec/i.test(text) && /通过|passed|passing|全绿|成功/.test(r)) {
        add('再跑一遍测试确认')
      }

      if (out.length < limit
        && (/https?:\/\/|www\./i.test(r) || /来源|出处|参考文献|根据|引用|查到了|检索到|搜到了|找到了/.test(r))) {
        add('把出处链接发我')
        add('再深入查一下这个方向')
        add('有没有相反的观点？')
      }

      if (out.length < limit && /方案|选项|可以选择|几个办法|两条路|步骤|建议你|推荐/.test(r)) {
        add('按第一个方案开始吧')
        add('还有别的方案吗？')
        add('说说每个方案适合什么情况')
      }

      if (out.length < limit && /设置|配置|参数|选项/.test(text) && /已修改|已更新|已保存|已生效|已改成|已切换到|已经改/.test(r)) {
        add('在哪里能看到这个设置？')
        add('帮我改回原来的')
      }

      const topics = extractTopics(r)
      for (const topic of topics) {
        if (out.length >= limit) break
        const sep = asciiLead(topic)
        add(`说说${sep}${topic} 的细节`)
      }
      if (out.length < limit) add('接下来我该做什么？')
      return out.slice(0, limit)
    }

    // ------------------------------------------------------------------
    // Reading the conversation snapshot
    // ------------------------------------------------------------------

    function textOfBlocks(blocks) {
      if (!Array.isArray(blocks)) return ''
      const parts = []
      for (const block of blocks) {
        if (typeof block === 'string') { parts.push(block); continue }
        if (block && (block.kind === 'text' || block.type === 'text') && typeof block.text === 'string') parts.push(block.text)
      }
      return parts.join('\n').trim()
    }

    function userNodeText(data) {
      if (!data) return ''
      const candidates = [data, data.message, data.userMessage]
      for (const candidate of candidates) {
        if (!candidate || typeof candidate !== 'object') continue
        if (typeof candidate.text === 'string' && candidate.text.trim()) return candidate.text.trim()
        if (typeof candidate.content === 'string' && candidate.content.trim()) return candidate.content.trim()
        if (Array.isArray(candidate.content)) {
          const text = textOfBlocks(candidate.content)
          if (text) return text
        }
        if (Array.isArray(candidate.blocks)) {
          const text = textOfBlocks(candidate.blocks)
          if (text) return text
        }
      }
      return ''
    }

    function getTurnKeys(snapshot, turnNumber) {
      try {
        const locations = snapshot && snapshot.locations
        if (locations && typeof locations.getTurn === 'function') {
          const keys = locations.getTurn(turnNumber)
          if (Array.isArray(keys)) return keys
        }
      } catch (_error) { /* locations API differs */ }
      return []
    }

    /** Text of the completed assistant reply for `turnNumber` (never in-flight text). */
    function extractReply(snapshot, turnNumber) {
      try {
        if (!snapshot || !snapshot.nodes || typeof snapshot.nodes.get !== 'function') return ''
        const nodes = snapshot.nodes
        const order = Array.isArray(snapshot.order) ? snapshot.order : []
        // 1) The finalized assistant message recorded on this turn's own turn-tail node.
        for (let i = order.length - 1; i >= 0; i -= 1) {
          const node = nodes.get(order[i])
          if (!node || node.kind !== 'turn-tail' || !node.data || node.data.turn !== turnNumber) continue
          const closing = node.data.closing
          if (closing) {
            let text = textOfBlocks(closing.blocks)
            if (!text && closing.finalNode) text = textOfBlocks(closing.finalNode.blocks)
            if (!text && typeof closing.text === 'string') text = closing.text.trim()
            if (text) return text
          }
          break
        }
        // 2) Fallback: assistant text from this turn's assistant-step nodes.
        const parts = []
        const collect = (key) => {
          const node = nodes.get(key)
          if (node && node.kind === 'assistant-step' && node.data) {
            const text = textOfBlocks(node.data.blocks)
            if (text) parts.push(text)
          }
        }
        const turnKeys = getTurnKeys(snapshot, turnNumber)
        if (turnKeys.length > 0) {
          turnKeys.forEach(collect)
        } else {
          for (const key of order) {
            const node = nodes.get(key)
            if (node && node.kind === 'assistant-step' && node.data && node.data.turn === turnNumber) collect(key)
          }
        }
        return parts.join('\n').trim()
      } catch (_error) {
        return ''
      }
    }

    /** Text of the user message that started `turnNumber`. */
    function extractPrompt(snapshot, turnNumber) {
      try {
        if (!snapshot || !snapshot.nodes || typeof snapshot.nodes.get !== 'function') return ''
        const nodes = snapshot.nodes
        const order = Array.isArray(snapshot.order) ? snapshot.order : []
        const turnKeys = getTurnKeys(snapshot, turnNumber)
        // 1) The chat's own location index files the user message under its turn, so the
        //    turn's key list is authoritative.
        for (let i = 0; i < turnKeys.length; i += 1) {
          const node = nodes.get(turnKeys[i])
          if (node && node.kind === 'user') {
            const text = userNodeText(node.data)
            if (text) return text
          }
        }
        // 2) Fallback for snapshots whose location index lags behind: scan backwards from
        //    the first node of this turn to the previous user message.
        let index = turnKeys.length > 0 ? order.indexOf(turnKeys[0]) : -1
        if (index < 0) {
          for (let i = order.length - 1; i >= 0; i -= 1) {
            const node = nodes.get(order[i])
            if (node && node.kind === 'turn-tail' && node.data && node.data.turn === turnNumber) { index = i; break }
          }
        }
        if (index < 0) index = order.length
        for (let i = index - 1; i >= 0; i -= 1) {
          const node = nodes.get(order[i])
          if (!node) continue
          if (node.kind === 'user') {
            const text = userNodeText(node.data)
            if (text) return text
          }
          if (node.kind === 'assistant-step' || node.kind === 'turn-tail') break
        }
      } catch (_error) { /* snapshot not readable */ }
      return ''
    }

    // ------------------------------------------------------------------
    // Model suggestion cache (per browser session, bounded)
    // ------------------------------------------------------------------

    const suggestionCache = new Map()
    const CACHE_LIMIT = 200

    function hashText(text) {
      let hash = 5381
      for (let i = 0; i < text.length; i += 1) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0
      return (hash >>> 0).toString(36)
    }

    function rememberSuggestions(key, items) {
      if (suggestionCache.size >= CACHE_LIMIT) {
        const oldest = suggestionCache.keys().next().value
        if (oldest !== undefined) suggestionCache.delete(oldest)
      }
      suggestionCache.set(key, items)
    }

    // ------------------------------------------------------------------
    // Components
    // ------------------------------------------------------------------

    const runtime = { ctx: null, t: (key) => key }

    const CHIP_ICON = h('svg', {
      width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': 'true',
      style: { flex: '0 0 auto', opacity: 0.72 },
    }, h('path', {
      d: 'M3.2 8.8 8.8 3.2M4.6 3.2h4.2v4.2', stroke: 'currentColor', strokeWidth: 1.4,
      strokeLinecap: 'round', strokeLinejoin: 'round',
    }))

    function TurnTailChips(props) {
      const snapshot = props.useChat((state) => state)
      const preferences = usePrefs()
      const turnNumber = props.turn && props.turn.turn
      const inputActions = props.inputActions
      const sessionId = props.sessionId || ''
      // Only the most recent completed turn shows chips; older turns keep the
      // transcript clean (chips are not persisted history).
      const timelineTurns = snapshot && snapshot.timeline && Array.isArray(snapshot.timeline.turnOrder) ? snapshot.timeline.turnOrder : []
      const latestTurn = timelineTurns.length > 0 ? timelineTurns[timelineTurns.length - 1] : undefined

      const derived = useMemo(() => {
        const reply = extractReply(snapshot, turnNumber)
        const prompt = extractPrompt(snapshot, turnNumber)
        const language = detectLanguage(prompt, reply)
        const localLimit = preferences.mode === 'hybrid' ? HYBRID_LIMIT : LOCAL_LIMIT
        return {
          prompt,
          reply,
          language,
          local: buildLocalSuggestions(prompt, reply, language, localLimit),
          cacheKey: sessionId + '|' + String(turnNumber) + '|' + hashText(prompt) + '|' + hashText(reply),
        }
      }, [snapshot, turnNumber, preferences.mode, sessionId])

      const wantModel = turnNumber === latestTurn && preferences.mode !== 'heuristic' && derived.reply.length > 0
      const [remoteState, setRemoteState] = useState({ key: '', status: 'idle', items: [] })

      useEffect(() => {
        if (!wantModel) return undefined
        const key = derived.cacheKey
        const cached = suggestionCache.get(key)
        if (cached) {
          setRemoteState({ key, status: 'ready', items: cached })
          return undefined
        }
        const controller = new AbortController()
        let cancelled = false
        const timer = setTimeout(() => {
          try { controller.abort() } catch (_error) { /* already aborted */ }
        }, REQUEST_TIMEOUT_MS)
        setRemoteState((previous) => (previous.key === key ? previous : { key, status: 'loading', items: [] }))
        requestModelSuggestions(runtime.ctx, derived.prompt, derived.reply, 3, controller.signal, sessionId)
          .then(({ items, model }) => {
            if (cancelled) return
            if (items.length > 0) {
              rememberSuggestions(key, items)
              setRemoteState({ key, status: 'ready', items })
              setLastStatus({ kind: 'ok', message: '', model, at: Date.now() })
            } else {
              setRemoteState({ key, status: 'error', items: [] })
              setLastStatus({ kind: 'error', message: 'followup-chips: empty suggestions', model, at: Date.now() })
            }
          })
          .catch((error) => {
            if (!cancelled) {
              setRemoteState({ key, status: 'error', items: [] })
              const timedOut = error && (error.name === 'AbortError' || error.name === 'TimeoutError')
              const message = timedOut
                ? 'followup-chips: request timed out'
                : (error && error.message ? error.message : String(error))
              setLastStatus({ kind: 'error', message, model: '', at: Date.now() })
            }
          })
          .finally(() => { clearTimeout(timer) })
        return () => {
          cancelled = true
          clearTimeout(timer)
          try { controller.abort() } catch (_error) { /* already aborted */ }
        }
      }, [wantModel, derived.cacheKey, derived.prompt, derived.reply, latestTurn, turnNumber])

      const stateForTurn = remoteState.key === derived.cacheKey ? remoteState : { status: 'idle', items: [] }
      let items = []
      let loading = false
      if (derived.reply.length > 0) {
        if (preferences.mode === 'heuristic') {
          items = derived.local.slice(0, LOCAL_LIMIT)
        } else if (preferences.mode === 'llm') {
          if (stateForTurn.status === 'ready' && stateForTurn.items.length > 0) {
            items = mergeHybrid(stateForTurn.items, [], LLM_LIMIT)
          } else if (stateForTurn.status === 'error') {
            items = derived.local.slice(0, LOCAL_LIMIT)
          } else {
            loading = true
          }
        } else {
          if (stateForTurn.status === 'ready' && stateForTurn.items.length > 0) {
            items = mergeHybrid(stateForTurn.items, derived.local, HYBRID_LIMIT)
          } else {
            items = derived.local.slice(0, HYBRID_LIMIT)
          }
        }
      }

      if (turnNumber !== latestTurn) return null
      if (items.length === 0 && !loading) return null

      const onPick = (text) => {
        try {
          if (!inputActions || typeof inputActions.setDraft !== 'function') return
          inputActions.setDraft(text)
          try { if (typeof inputActions.persistDraft === 'function') inputActions.persistDraft() } catch (_error) { /* optional */ }
          if (preferences.click === 'send' && typeof inputActions.submit === 'function') {
            setTimeout(() => {
              try { inputActions.submit() } catch (_error) { /* surface stays usable */ }
            }, 0)
          }
        } catch (_error) { /* the composer is not ready: do nothing */ }
      }

      const vertical = preferences.layout === 'vertical'
      const ct = resolveColor(preferences.color)
      return h(
        'div',
        {
          className: 'dsh-followup-chips',
          role: 'group',
          'aria-label': runtime.t('nav'),
          'data-mode': preferences.mode,
          'data-layout': preferences.layout,
          'data-style': preferences.style,
          style: {
            display: 'flex',
            flexDirection: vertical ? 'column' : 'row',
            flexWrap: vertical ? 'nowrap' : 'wrap',
            gap: '8px',
            alignItems: vertical ? 'flex-start' : 'center',
            margin: '2px 0 2px',
            maxWidth: '100%',
            '--dsh-followup-font-size': preferences.fontSize + 'px',
            '--dsh-followup-font-family': FONT_FAMILIES[preferences.font] || FONT_FAMILIES.system,
            '--dsh-followup-color': ct.text,
            '--dsh-followup-color-border': ct.border,
            '--dsh-followup-color-hover': ct.hoverBg,
            '--dsh-followup-hue': ct.hue,
            '--dsh-followup-sat': ct.sat,
            '--dsh-followup-light': ct.light,
          },
        },
        items.map((text, index) => h(
          'button',
          {
            key: String(index) + ':' + text,
            type: 'button',
            className: 'dsh-followup-chip',
            title: preferences.click === 'send' ? text + '  ↵' : text,
            onClick: () => onPick(text),
          },
          h('span', { className: 'dsh-followup-chip-label' }, text),
          CHIP_ICON,
        )),
        loading
          ? h('span', { className: 'dsh-followup-chip dsh-followup-chip-loading', role: 'status', 'aria-live': 'polite' }, runtime.t('loading'))
          : null,
      )
    }

    function Dropdown(props) {
      const { value, options, onChange } = props
      const [open, setOpen] = useState(false)
      const rootRef = useRef(null)
      useEffect(() => {
        if (!open) return undefined
        const onDoc = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
        }
        document.addEventListener('mousedown', onDoc)
        return () => document.removeEventListener('mousedown', onDoc)
      }, [open])
      const current = options.find((option) => option.value === value) || options[0]
      return h(
        'div',
        { className: 'dsh-followup-dropdown', ref: rootRef },
        h('button', {
          type: 'button',
          className: 'dsh-followup-dropdown-trigger',
          onClick: () => setOpen((v) => !v),
          'aria-haspopup': 'listbox',
          'aria-expanded': open,
        },
          h('span', { className: 'dsh-followup-dropdown-value' }, current.label),
          h('span', { className: 'dsh-followup-dropdown-arrow', 'aria-hidden': 'true' }, open ? '▲' : '▼'),
        ),
        open
          ? h('div', { className: 'dsh-followup-dropdown-menu', role: 'listbox' }, options.map((option) => h('button', {
            key: option.value,
            type: 'button',
            role: 'option',
            'aria-selected': option.value === value,
            className: 'dsh-followup-dropdown-item' + (option.value === value ? ' dsh-followup-dropdown-item-active' : ''),
            onClick: () => { onChange(option.value); setOpen(false) },
          },
            h('span', { className: 'dsh-followup-dropdown-item-label' }, option.label),
            option.description ? h('span', { className: 'dsh-followup-dropdown-item-desc' }, option.description) : null,
          )))
          : null,
      )
    }

    function FontSizeSlider(props) {
      const { value, onChange, font } = props
      const size = parseFloat(value) || 13
      const fill = ((size - FONT_SIZE_MIN) / (FONT_SIZE_MAX - FONT_SIZE_MIN)) * 100
      const label = (Math.round(size * 10) / 10) + ' px'
      return h(
        'div',
        { className: 'dsh-followup-slider' },
        h('div', {
          className: 'dsh-followup-slider-preview',
          style: { fontSize: size + 'px', fontFamily: FONT_FAMILIES[font] || FONT_FAMILIES.system },
        }, runtime.t('preview')),
        h('input', {
          type: 'range',
          className: 'dsh-followup-slider-input',
          min: FONT_SIZE_MIN,
          max: FONT_SIZE_MAX,
          step: FONT_SIZE_STEP,
          value: size,
          style: { '--fill': fill + '%' },
          onChange: (event) => onChange(String(event.target.value)),
          'aria-label': runtime.t('fontSizeLabel'),
        }),
        h('div', { className: 'dsh-followup-slider-scale' },
          h('span', null, runtime.t('fontSizeSmall')),
          h('span', null, label),
          h('span', null, runtime.t('fontSizeLarge')),
        ),
      )
    }

    function HueSlider(props) {
      const { value, onChange } = props
      const tokens = resolveColor(value)
      const hue = tokens.hue
      return h(
        'div',
        { className: 'dsh-followup-hue' },
        h('div', {
          className: 'dsh-followup-hue-preview',
          style: { color: tokens.text },
        }, runtime.t('preview')),
        h('input', {
          type: 'range',
          className: 'dsh-followup-hue-input',
          min: HUE_MIN,
          max: HUE_MAX,
          step: 1,
          value: hue,
          onChange: (event) => onChange(String(event.target.value)),
          'aria-label': runtime.t('colorLabel'),
        }),
        h('div', { className: 'dsh-followup-presets' },
          h('span', { className: 'dsh-followup-presets-label' }, runtime.t('presetLabel')),
          PRESET_COLORS.map((preset) => {
            const presetValue = preset.value || String(preset.hue)
            const active = value === presetValue
            return h('button', {
              key: preset.key,
              type: 'button',
              className: 'dsh-followup-preset' + (active ? ' dsh-followup-preset-active' : ''),
              style: { background: preset.hex },
              title: runtime.t('color' + preset.key.charAt(0).toUpperCase() + preset.key.slice(1)),
              'aria-label': runtime.t('color' + preset.key.charAt(0).toUpperCase() + preset.key.slice(1)),
              'aria-pressed': active,
              onClick: () => onChange(presetValue),
            })
          }),
        ),
      )
    }

    function SettingsSection() {
      const preferences = usePrefs()
      const status = useLastStatus()
      const t = runtime.t
      const statusLine = status.kind === 'idle'
        ? t('statusIdle')
        : status.kind === 'ok'
          ? t('statusOk') + (status.model ? ' · ' + status.model : '')
          : t('statusError') + (status.message ? ' · ' + status.message : '')
      return h(
        'div',
        { className: 'dsh-followup-settings' },
        h('p', { className: 'dsh-followup-settings-desc' }, t('desc')),
        h(
          'div',
          { className: 'dsh-followup-field' },
          h('div', { className: 'dsh-followup-field-label' }, t('modeLabel')),
          h(Dropdown, {
            value: preferences.mode,
            onChange: (mode) => setPref('mode', mode),
            options: MODES.map((mode) => ({
              value: mode,
              label: t(mode === 'hybrid' ? 'modeHybrid' : mode === 'heuristic' ? 'modeHeuristic' : 'modeLlm'),
              description: t(mode === 'hybrid' ? 'modeHybridDesc' : mode === 'heuristic' ? 'modeHeuristicDesc' : 'modeLlmDesc'),
            })),
          }),
        ),
        h(
          'div',
          { className: 'dsh-followup-field' },
          h('div', { className: 'dsh-followup-field-label' }, t('clickLabel')),
          h(Dropdown, {
            value: preferences.click,
            onChange: (click) => setPref('click', click),
            options: CLICKS.map((click) => ({
              value: click,
              label: t(click === 'fill' ? 'clickFill' : 'clickSend'),
              description: t(click === 'fill' ? 'clickFillDesc' : 'clickSendDesc'),
            })),
          }),
        ),
        h(
          'div',
          { className: 'dsh-followup-field' },
          h('div', { className: 'dsh-followup-field-label' }, t('layoutLabel')),
          h(Dropdown, {
            value: preferences.layout,
            onChange: (layout) => setPref('layout', layout),
            options: LAYOUTS.map((layout) => ({
              value: layout,
              label: t(layout === 'horizontal' ? 'layoutHorizontal' : 'layoutVertical'),
              description: t(layout === 'horizontal' ? 'layoutHorizontalDesc' : 'layoutVerticalDesc'),
            })),
          }),
        ),
        h(
          'div',
          { className: 'dsh-followup-field' },
          h('div', { className: 'dsh-followup-field-label' }, t('fontSizeLabel')),
          h(FontSizeSlider, {
            value: preferences.fontSize,
            font: preferences.font,
            onChange: (size) => setPref('fontSize', size),
          }),
        ),
        h(
          'div',
          { className: 'dsh-followup-field' },
          h('div', { className: 'dsh-followup-field-label' }, t('fontLabel')),
          h(Dropdown, {
            value: preferences.font,
            onChange: (font) => setPref('font', font),
            options: FONTS.map((font) => ({
              value: font,
              label: t(font === 'system' ? 'fontSystem' : font === 'serif' ? 'fontSerif' : 'fontMono'),
              description: t(font === 'system' ? 'fontSystemDesc' : font === 'serif' ? 'fontSerifDesc' : 'fontMonoDesc'),
            })),
          }),
        ),
        h(
          'div',
          { className: 'dsh-followup-field' },
          h('div', { className: 'dsh-followup-field-label' }, t('colorLabel')),
          h(HueSlider, {
            value: preferences.color,
            onChange: (color) => setPref('color', color),
          }),
        ),
        h(
          'div',
          { className: 'dsh-followup-field' },
          h('div', { className: 'dsh-followup-field-label' }, t('styleLabel')),
          h(Dropdown, {
            value: preferences.style,
            onChange: (style) => setPref('style', style),
            options: STYLES.map((style) => ({
              value: style,
              label: t(style === 'default' ? 'styleDefault' : style === 'liquid' ? 'styleLiquid' : 'styleFrosted'),
              description: t(style === 'default' ? 'styleDefaultDesc' : style === 'liquid' ? 'styleLiquidDesc' : 'styleFrostedDesc'),
            })),
          }),
        ),
        h('p', { className: 'dsh-followup-settings-note' }, t('note')),
        h(
          'div',
          { className: 'dsh-followup-field' },
          h('div', { className: 'dsh-followup-field-label' }, t('statusTitle')),
          h(
            'div',
            { className: 'dsh-followup-status dsh-followup-status-' + status.kind },
            h('span', { className: 'dsh-followup-status-text', title: status.message || undefined }, statusLine),
            status.kind !== 'idle'
              ? h('button', { type: 'button', className: 'dsh-followup-status-clear', onClick: clearLastStatus }, t('statusClear'))
              : null,
          ),
        ),
        h(
          'div',
          { className: 'dsh-followup-field' },
          h('button', { type: 'button', className: 'dsh-followup-reset', onClick: resetPrefs }, t('resetDefaults')),
        ),
      )
    }

    // ------------------------------------------------------------------
    // Styles (scoped by class name; colours follow the active DSH theme)
    // ------------------------------------------------------------------

    const STYLE_ID = 'dsh-followup-chips-style'
    const CSS = [
      '.dsh-followup-chip{display:inline-flex;align-items:center;gap:0.5em;max-width:100%;margin:0;padding:0.45em 0.9em;border:1px solid var(--dsh-followup-color-border, transparent);border-radius:999px;background:var(--dsw-alias-card-tile-fill, rgba(127,127,127,.10));color:var(--dsh-followup-color, inherit);font-family:var(--dsh-followup-font-family, inherit);font-size:var(--dsh-followup-font-size, 13px);line-height:1.45;text-align:left;cursor:pointer;transition:background .15s ease, border-color .15s ease, transform .15s ease, box-shadow .15s ease;}',
      '.dsh-followup-chip:hover{background:var(--dsh-followup-color-hover, rgba(127,127,127,.12));transform:translateY(-1px);box-shadow:0 2px 8px rgba(0,0,0,.10);}',
      '.dsh-followup-chip:active{transform:scale(0.97);box-shadow:none;}',
      '.dsh-followup-chip:focus-visible{outline:2px solid var(--dsw-focus-ring-color, #4f7cff);outline-offset:2px;}',
      '.dsh-followup-chip-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.dsh-followup-chip-loading{cursor:default;color:var(--dsw-alias-label-tertiary, inherit);background:transparent;border-color:var(--dsw-alias-border-l1, rgba(127,127,127,.25));}',
      '.dsh-followup-chip-loading:hover{background:transparent;}',
      '.dsh-followup-settings{display:flex;flex-direction:column;gap:20px;max-width:680px;padding:4px 0 8px;color:var(--dsw-alias-label-primary, inherit);font-size:14px;line-height:1.55;}',
      '.dsh-followup-settings-desc{margin:0;color:var(--dsw-alias-label-secondary, inherit);}',
      '.dsh-followup-field{display:flex;flex-direction:column;gap:8px;}',
      '.dsh-followup-field-label{font-weight:600;font-size:14px;}',
      '.dsh-followup-options{display:flex;flex-direction:column;gap:8px;}',
      '.dsh-followup-option{display:flex;align-items:flex-start;gap:10px;padding:11px 13px;border-radius:12px;border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.22));background:var(--dsw-alias-card-tile-fill, rgba(127,127,127,.06));cursor:pointer;transition:border-color .15s ease, background .15s ease;}',
      '.dsh-followup-option:hover{background:var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12));}',
      '.dsh-followup-option-checked{border-color:var(--dsw-alias-link, #4f7cff);}',
      '.dsh-followup-radio{margin:3px 0 0;accent-color:var(--dsw-alias-link, #4f7cff);flex:0 0 auto;}',
      '.dsh-followup-option-body{display:flex;flex-direction:column;gap:2px;min-width:0;}',
      '.dsh-followup-option-title{font-weight:600;font-size:14px;}',
      '.dsh-followup-option-desc{font-size:13px;color:var(--dsw-alias-label-secondary, inherit);}',
      '.dsh-followup-settings-note{margin:0;font-size:12.5px;color:var(--dsw-alias-label-tertiary, inherit);}',
      '.dsh-followup-status{display:flex;align-items:center;gap:10px;padding:10px 13px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.22));background:var(--dsw-alias-card-tile-fill, rgba(127,127,127,.06));}',
      '.dsh-followup-status-text{flex:1 1 auto;min-width:0;overflow-wrap:anywhere;word-break:break-word;font-size:13px;color:var(--dsw-alias-label-secondary, inherit);}',
      '.dsh-followup-status-ok{border-color:var(--dsw-alias-state-success-primary, #2ea26a);}',
      '.dsh-followup-status-ok .dsh-followup-status-text{color:var(--dsw-alias-state-success-primary, #2ea26a);}',
      '.dsh-followup-status-error{border-color:var(--dsw-alias-state-error-primary, #e5484d);}',
      '.dsh-followup-status-error .dsh-followup-status-text{color:var(--dsw-alias-label-error, #e5484d);}',
      '.dsh-followup-status-clear{flex:0 0 auto;margin:0;padding:4px 10px;border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.22));border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary, inherit);font:inherit;font-size:12.5px;cursor:pointer;}',
      '.dsh-followup-status-clear:hover{background:var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12));}',
      '.dsh-followup-reset{margin:0;padding:7px 14px;border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.22));border-radius:8px;background:var(--dsw-alias-card-tile-fill, rgba(127,127,127,.06));color:var(--dsw-alias-label-primary, inherit);font:inherit;font-size:13px;cursor:pointer;}',
      '.dsh-followup-reset:hover{background:var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12));}',
      '.dsh-followup-dropdown{position:relative;}',
      '.dsh-followup-dropdown-trigger{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:9px 13px;border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.22));border-radius:10px;background:var(--dsw-alias-card-tile-fill, rgba(127,127,127,.06));color:var(--dsw-alias-label-primary, inherit);font:inherit;font-size:14px;cursor:pointer;text-align:left;}',
      '.dsh-followup-dropdown-trigger:hover{background:var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12));}',
      '.dsh-followup-dropdown-arrow{flex:0 0 auto;font-size:10px;opacity:.6;}',
      '.dsh-followup-dropdown-menu{position:absolute;z-index:20;top:calc(100% + 4px);left:0;right:0;display:flex;flex-direction:column;gap:4px;padding:6px;border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.22));border-radius:10px;background:var(--dsw-alias-bg-elevated, #ffffff);box-shadow:0 8px 24px rgba(0,0,0,.14);}',
      '.dsh-followup-dropdown-item{display:flex;flex-direction:column;gap:2px;width:100%;padding:8px 10px;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary, inherit);font:inherit;text-align:left;cursor:pointer;}',
      '.dsh-followup-dropdown-item:hover{background:var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12));}',
      '.dsh-followup-dropdown-item-active{background:var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.16));}',
      '.dsh-followup-dropdown-item-label{font-weight:600;font-size:14px;}',
      '.dsh-followup-dropdown-item-desc{font-size:12.5px;color:var(--dsw-alias-label-secondary, inherit);}',
      '.dsh-followup-slider{display:flex;flex-direction:column;gap:14px;}',
      '.dsh-followup-slider-preview{display:flex;align-items:center;min-height:2.6em;padding:2px 4px;color:var(--dsw-alias-label-primary, inherit);line-height:1.4;overflow:hidden;white-space:nowrap;}',
      '.dsh-followup-slider-input{-webkit-appearance:none;appearance:none;width:100%;height:5px;margin:10px 0;border-radius:999px;background:linear-gradient(to right, var(--dsw-alias-link, #4f7cff) 0%, var(--dsw-alias-link, #4f7cff) var(--fill, 50%), var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.22)) var(--fill, 50%));outline:none;cursor:pointer;}',
      '.dsh-followup-slider-input::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:22px;height:22px;border-radius:50%;background:#ffffff;border:none;box-shadow:0 1px 4px rgba(0,0,0,.28), 0 0 0 0.5px rgba(0,0,0,.06);transition:transform .12s ease;}',
      '.dsh-followup-slider-input::-webkit-slider-thumb:hover{transform:scale(1.1);}',
      '.dsh-followup-slider-input::-webkit-slider-thumb:active{transform:scale(1.2);}',
      '.dsh-followup-slider-input:focus-visible{box-shadow:0 0 0 3px var(--dsw-focus-ring-color, rgba(79,124,255,.4));}',
      '.dsh-followup-slider-scale{display:flex;justify-content:space-between;font-size:12px;color:var(--dsw-alias-label-tertiary, inherit);}',
      '.dsh-followup-swatches{display:flex;flex-wrap:wrap;gap:12px;align-items:center;}',
      '.dsh-followup-swatch{width:32px;height:32px;border-radius:50%;border:2px solid transparent;cursor:pointer;padding:0;transition:transform .12s ease, border-color .12s ease;}',
      '.dsh-followup-swatch:hover{transform:scale(1.1);}',
      '.dsh-followup-swatch-active{border-color:var(--dsw-alias-label-primary, #333);box-shadow:0 0 0 2px var(--dsw-alias-bg-elevated, #fff) inset;}',
      '.dsh-followup-hue{display:flex;flex-direction:column;gap:14px;}',
      '.dsh-followup-hue-preview{display:flex;align-items:center;min-height:2.6em;padding:2px 4px;line-height:1.4;overflow:hidden;white-space:nowrap;}',
      '.dsh-followup-hue-input{-webkit-appearance:none;appearance:none;width:100%;height:10px;margin:6px 0;border-radius:999px;background:linear-gradient(to right, hsl(0,85%,55%), hsl(60,85%,55%), hsl(120,85%,55%), hsl(180,85%,55%), hsl(240,85%,55%), hsl(300,85%,55%), hsl(360,85%,55%));outline:none;cursor:pointer;}',
      '.dsh-followup-hue-input::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:22px;height:22px;border-radius:50%;background:#ffffff;border:2px solid #ffffff;box-shadow:0 1px 4px rgba(0,0,0,.3);transition:transform .12s ease;}',
      '.dsh-followup-hue-input::-webkit-slider-thumb:hover{transform:scale(1.1);}',
      '.dsh-followup-hue-input::-webkit-slider-thumb:active{transform:scale(1.2);}',
      '.dsh-followup-hue-input:focus-visible{box-shadow:0 0 0 3px var(--dsw-focus-ring-color, rgba(79,124,255,.4));}',
      '.dsh-followup-presets{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}',
      '.dsh-followup-presets-label{font-size:12.5px;color:var(--dsw-alias-label-tertiary, inherit);}',
      '.dsh-followup-preset{width:24px;height:24px;border-radius:50%;border:2px solid transparent;cursor:pointer;padding:0;transition:transform .12s ease, box-shadow .12s ease;}',
      '.dsh-followup-preset:hover{transform:scale(1.12);}',
      '.dsh-followup-preset-active{box-shadow:0 0 0 2px var(--dsw-alias-bg-elevated, #fff), 0 0 0 4px rgba(0,0,0,.35);}',
      '.dsh-followup-chips[data-style="liquid"] .dsh-followup-chip{background:linear-gradient(135deg, hsla(var(--dsh-followup-hue,220), var(--dsh-followup-sat,85%), var(--dsh-followup-light,55%), .32), hsla(var(--dsh-followup-hue,220), var(--dsh-followup-sat,85%), var(--dsh-followup-light,55%), .12));backdrop-filter:blur(20px) saturate(180%);box-shadow:inset 0 1px 0 hsla(0,0%,100%,.55), 0 8px 28px hsla(var(--dsh-followup-hue,220), var(--dsh-followup-sat,85%), var(--dsh-followup-light,55%), .18);}',
      '.dsh-followup-chips[data-style="liquid"] .dsh-followup-chip:hover{background:linear-gradient(135deg, hsla(var(--dsh-followup-hue,220), var(--dsh-followup-sat,85%), var(--dsh-followup-light,55%), .40), hsla(var(--dsh-followup-hue,220), var(--dsh-followup-sat,85%), var(--dsh-followup-light,55%), .18));}',
      '.dsh-followup-chips[data-style="frosted"] .dsh-followup-chip{background:hsla(var(--dsh-followup-hue,220), var(--dsh-followup-sat,75%), var(--dsh-followup-light,55%), .14);backdrop-filter:blur(12px) saturate(120%);box-shadow:inset 0 1px 0 hsla(0,0%,100%,.25);}',
      '.dsh-followup-chips[data-style="frosted"] .dsh-followup-chip:hover{background:hsla(var(--dsh-followup-hue,220), var(--dsh-followup-sat,75%), var(--dsh-followup-light,55%), .22);}',
    ].join('\n')

    function ensureStyles() {
      try {
        let style = document.getElementById(STYLE_ID)
        if (!style) {
          style = document.createElement('style')
          style.id = STYLE_ID
          document.head.appendChild(style)
        }
        // Always refresh the text: a stale tag from a previous load would keep
        // the old CSS (and drop newly added rules like colors/font sizes).
        style.textContent = CSS
      } catch (_error) { /* head unavailable */ }
    }

    // Test seam: only active when a harness explicitly opts in before loading.
    if (typeof globalThis !== 'undefined' && globalThis.__FOLLOWUP_CHIPS_TEST__ === true) {
      globalThis.__FOLLOWUP_CHIPS_TEST_API__ = {
        buildLocalSuggestions,
        mergeHybrid,
        cleanSuggestion,
        extractTopics,
        extractFiles,
        detectLanguage,
        extractReply,
        extractPrompt,
        similarSuggestion,
      }
    }

    // ------------------------------------------------------------------
    // Client plugin entry
    // ------------------------------------------------------------------

    return {
      inject: ['slots', 'locale', 'remote'],
      apply(ctx) {
        runtime.ctx = ctx
        ensureStyles()

        ctx.effect(() => ctx.locale.register(NS, { zh: MESSAGES.zh, en: MESSAGES.en }), 'followup-chips: dictionaries')
        runtime.t = ctx.locale.bind(NS)

        ctx.slots.inject('conversation.chat.turnTail', () => ctx.slots.register({
          name: 'conversation.chat.turnTail',
          id: PACKAGE,
          order: 5,
          locale: NS,
        }, TurnTailChips))

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'followup-chips',
          order: 60,
          label: () => runtime.t('nav'),
          locale: NS,
        }, SettingsSection))
      },
    }
  },
})

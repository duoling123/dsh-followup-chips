'use strict'

/**
 * Smoke test for the @local/followup-chips client engine.
 *
 * Loads client.js inside a minimal VM sandbox (window + React mock), opts into
 * the test seam, then exercises the local heuristic engine, dedupe, file
 * extraction and conversation-snapshot readers.
 *
 * Run with the DSH Electron binary as Node (no PATH `node` needed):
 *   ELECTRON_RUN_AS_NODE=1 "C:\...\DeepSeek Harness.exe" test/run-smoke.cjs
 */

const fs = require('fs')
const path = require('path')
const vm = require('vm')

const clientPath = path.join(__dirname, '..', 'client.js')
const source = fs.readFileSync(clientPath, 'utf8')

// The factory only needs `createElement` and the hooks during top-level
// evaluation; hooks are actually invoked inside components, never here.
const mockReact = {
  createElement: () => null,
  useEffect: () => {},
  useMemo: (fn) => fn(),
  useState: (init) => [init, () => {}],
}

function mockRequire(name) {
  if (name === 'react') return mockReact
  throw new Error('unexpected require in smoke test: ' + name)
}

const sandbox = {
  console,
  setTimeout,
  clearTimeout,
  AbortController,
  window: {
    __ModuleLoader__: {
      load: (spec) => { spec.factory(mockRequire) },
    },
    localStorage: {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    },
    addEventListener: () => {},
  },
}
sandbox.__FOLLOWUP_CHIPS_TEST__ = true

vm.createContext(sandbox)
vm.runInContext(source, sandbox, { filename: 'client.js' })

const api = sandbox.__FOLLOWUP_CHIPS_TEST_API__
if (!api) {
  console.error('FAIL: test API was not exposed')
  process.exit(1)
}

let failures = 0
function check(name, actual, expected) {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a === e) {
    console.log('  ok  ' + name)
  } else {
    failures += 1
    console.error('FAIL  ' + name + '\n      expected: ' + e + '\n      actual:   ' + a)
  }
}

console.log('detectLanguage')
check('zh', api.detectLanguage('你好，帮我看看', '这是回复'), 'zh')
check('en', api.detectLanguage('hello', 'world'), 'en')

console.log('cleanSuggestion')
check('strip bullet', api.cleanSuggestion(' - 你好 '), '你好')
check('strip quotes', api.cleanSuggestion('"help me"'), 'help me')
check('too short', api.cleanSuggestion('x'), '')

console.log('buildLocalSuggestions (zh error)')
const zhErr = api.buildLocalSuggestions('我的代码报错了', '出现 SyntaxError: unexpected token', 'zh', 3)
check('non-empty', zhErr.length > 0, true)
check('mentions error', zhErr.some((s) => s.includes('报错')), true)

console.log('buildLocalSuggestions (no false error trigger)')
const noErr = api.buildLocalSuggestions('这个说法对吗', '这个理解是错误的，因为实际上不是这样', 'zh', 3)
check('no error chips', noErr.some((s) => s.includes('报错')), false)

console.log('buildLocalSuggestions (capability intro, no false search)')
const intro = api.buildLocalSuggestions('你能做什么', '我可以联网搜索、汇总资料、读写文档、生成图片。想写小说还是别的事？直接说需求。', 'zh', 4)
check('no source chips', intro.some((s) => s.includes('出处') || s.includes('相反的观点')), false)
check('single fallback', intro.includes('接下来我该做什么？'), true)

console.log('extractTopics')
check('quoted', api.extractTopics('用「登录表单」测试'), ['登录表单'])
check('camel', api.extractTopics('run NextJs and MyComponent'), ['NextJs', 'MyComponent'])

console.log('buildLocalSuggestions (zh files)')
const zhFile = api.buildLocalSuggestions('生成报告', '已生成 report.pdf', 'zh', 3)
check('has file', zhFile.some((s) => s.includes('report.pdf')), true)

console.log('buildLocalSuggestions (en email)')
const enMail = api.buildLocalSuggestions('send the email', 'The email was sent successfully', 'en', 3)
check('has mail', enMail.some((s) => /spam|sent|email/i.test(s)), true)

console.log('mergeHybrid')
check('dedupe', api.mergeHybrid(['帮我修复这个报错', '打开文件看看'], ['帮我修复', '查一下状态'], 4).length, 3)
check('limit', api.mergeHybrid(['open the file', 'run the tests', 'check the status', 'summarize it'], [], 3).length, 3)

console.log('similarSuggestion')
check('substring', api.similarSuggestion('帮我修复', '帮我修复这个报错'), true)
check('distinct', api.similarSuggestion('打开文件', '查一下状态'), false)

console.log('extractFiles')
check('pdf + py', api.extractFiles('已生成 report.pdf，见 src/main.py'), ['report.pdf', 'main.py'])

console.log('extractReply')
const replySnapshot = {
  nodes: new Map([
    ['tail', {
      kind: 'turn-tail',
      data: {
        turn: 1,
        closing: {
          blocks: [{ kind: 'text', text: '这是助手回复' }],
          finalNode: { blocks: [{ kind: 'text', text: '这是助手回复' }] },
        },
      },
    }],
  ]),
  order: ['tail'],
  locations: { getTurn: (turn) => (turn === 1 ? ['tail'] : []) },
}
check('reply text', api.extractReply(replySnapshot, 1), '这是助手回复')

console.log('extractPrompt')
const promptSnapshot = {
  nodes: new Map([
    ['u1', { kind: 'user', data: { text: '你好' } }],
    ['tail', { kind: 'turn-tail', data: { turn: 1 } }],
  ]),
  order: ['u1', 'tail'],
  locations: { getTurn: (turn) => (turn === 1 ? ['tail'] : []) },
}
check('prompt text', api.extractPrompt(promptSnapshot, 1), '你好')

console.log('')
if (failures > 0) {
  console.error('SMOKE TEST FAILED: ' + failures + ' assertion(s)')
  process.exit(1)
}
console.log('SMOKE TEST PASSED')

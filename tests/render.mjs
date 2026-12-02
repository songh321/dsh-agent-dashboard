// 渲染冒烟：用迷你 React 运行时真实跑一遍面板，验证每个格子都渲染出官方 conversation.content。
import { createRuntime } from './mini-react.mjs'

const rt = createRuntime()
const jsx = (type, props) => ({ type, props })

let captured = null
globalThis.window = {
  __ModuleLoader__: {
    load(spec) {
      captured = spec
      const out = spec.factory((id) => {
        if (id === 'react') return rt
        if (id === 'react/jsx-runtime') return { jsx, jsxs: jsx, Fragment: Symbol('Fragment') }
        throw new Error('unexpected require: ' + id)
      })
      captured.exports = out
      return out
    },
  },
  navigator: { language: 'zh-CN' },
}
globalThis.document = { getElementById: () => null, createElement: () => ({ id: '', set textContent(v) {} }), head: { appendChild() {} } }
let stored = null
globalThis.localStorage = { getItem: () => stored, setItem: (k, v) => { stored = v } }

await import(new URL('../lib/client.js', import.meta.url).href)

const regs = []
captured.exports.apply({
  sessions: { retain: (id) => ({ sessionId: id, ready: Promise.resolve(), release() {} }), create: async () => 'x', list: { getSnapshot: () => ({ ids: [], byId: {} }) } },
  sidebarRight: { openResource() {} },
  get: () => undefined,
  effect: (fn) => fn(),
  slots: { register: (o, C) => { regs.push({ o, C }); return () => {} }, inject() {} },
})
const main = regs.find((r) => r.o.name === 'main')

const factoryCalls = []
const slotCalls = []
const props = (ids, byId) => ({
  dash: {
    retain: (id) => ({ sessionId: id, ready: Promise.resolve(), release() {} }),
    createSession: async () => 'x',
    listDir: async () => ({ entries: [], path: '.' }),
    openFile() {},
  },
  renderSlot: (k, p) => { slotCalls.push(k); return { type: 'slot:' + k, props: p || {} } },
  renderFactorySlot: (name, input, opts) => {
    factoryCalls.push({ name, input, slots: Object.keys((opts && opts.slots) || {}) })
    const views = opts && opts.slots && opts.slots.views
    const inner = typeof views === 'function'
      ? views({ renderSlot: (k, p) => { slotCalls.push(k); return { type: 'slot:' + k, props: p || {} } } })
      : null
    return { type: 'factory:' + name, props: { children: inner } }
  },
  SessionProvider: Object.assign(
    function SessionProvider(p) { return { type: 'SessionProvider', props: { children: p.children } } },
    { __stub: true },
  ),
  useSessions: (sel) => sel({ ids, byId }),
})

// 场景 1：空布局
stored = null
const empty = await rt.renderAsync(jsx(main.C, props([], {})))
const emptyText = empty.text.join('')
if (!emptyText.includes('还没有接入会话')) throw new Error('empty state missing: ' + emptyText)
console.log('[empty] text =', empty.text.join(' / '))

// 场景 2：两个会话已接入
stored = JSON.stringify({ cells: [{ sessionId: 'aaa' }, { sessionId: 'bbb' }], cols: 2 })
rt.reset()
factoryCalls.length = 0
slotCalls.length = 0
const two = await rt.renderAsync(jsx(main.C, props(['aaa', 'bbb'], { aaa: { title: 'A' }, bbb: { title: 'B', running: true } })))
const n = two.tags.filter((t) => t === 'factory:conversation.content').length
if (n !== 2) throw new Error('expected 2 embedded conversations, got ' + n)
if (factoryCalls[0].input.variant !== 'embedded') throw new Error('variant must be embedded')
if (!factoryCalls[0].slots.includes('views')) throw new Error('views override missing')
if (!slotCalls.includes('conversation.session')) throw new Error('conversation.session not rendered')
console.log('[two]   conversations =', n, '| slots =', JSON.stringify(slotCalls))
console.log('RENDER_OK')

// 场景 3：指挥模式——一个主会话 + 两个它派出的 worker
stored = JSON.stringify({ cells: [], cols: 2, mode: 'leader', leader: 'lead-1' })
rt.reset()
factoryCalls.length = 0
slotCalls.length = 0
const board = {
  'lead-1': { id: 'lead-1', displayTitle: '主会话', running: true },
  'w-1': { id: 'w-1', displayTitle: 'impl-api', running: true, parentId: 'lead-1', origin: 'subagent' },
  'w-2': { id: 'w-2', displayTitle: 'reviewer', running: false, parentId: 'lead-1', origin: 'subagent' },
  'other': { id: 'other', displayTitle: '无关会话', running: true },
}
const leader = await rt.renderAsync(jsx(main.C, props(['lead-1', 'w-1', 'w-2', 'other'], board)))
const leaderText = leader.text.join('')
if (!leaderText.includes('任务板')) throw new Error('board title missing: ' + leaderText)
if (!leaderText.includes('2 个 worker')) throw new Error('worker count wrong: ' + leaderText)
if (!leaderText.includes('impl-api') || !leaderText.includes('reviewer')) throw new Error('worker rows missing: ' + leaderText)
if (leaderText.includes('无关会话')) throw new Error('non-child session leaked into board: ' + leaderText)
if (!leader.tags.includes('SessionProvider')) throw new Error('leader session not mounted')
const mainVariant = factoryCalls.filter((c) => c.input.variant === 'main')
if (mainVariant.length !== 1) throw new Error('leader must render one main conversation, got ' + mainVariant.length)
console.log('[leader] text =', leader.text.join(' / '))
console.log('LEADER_OK')


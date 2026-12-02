// 离线冒烟：桩掉 __ModuleLoader__ / react / document，验证插件注册了两个槽位且 key 对应。
import { readFileSync } from 'node:fs'

const clientPath = new URL('../lib/client.js', import.meta.url)
const jsx = (type, props) => ({ type, props })
const reactStub = {
  useState: (v) => [typeof v === 'function' ? v() : v, () => {}],
  useEffect: () => {}, useMemo: (f) => f(), useCallback: (f) => f,
  useRef: (v) => ({ current: v }), createElement: jsx,
}
let captured = null
globalThis.window = {
  __ModuleLoader__: {
    load(spec) {
      captured = spec
      const out = spec.factory((id) => {
        if (id === 'react') return reactStub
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
globalThis.localStorage = { getItem: () => null, setItem: () => {} }

readFileSync(clientPath, 'utf8')
await import(clientPath.href)

if (!captured) throw new Error('module loader was never called')
const regs = []
const ctx = {
  sessions: { retain: (id) => ({ sessionId: id, ready: Promise.resolve(), release() {} }), create: async () => 'x', list: { getSnapshot: () => ({ ids: [], byId: {} }) } },
  sidebarRight: { openResource() {} },
  get: () => undefined,
  effect: (fn) => fn(),
  slots: { register: (o, C) => { regs.push({ o, C }); return () => {} }, inject() {} },
}
captured.exports.apply(ctx)

const names = regs.map((r) => r.o.name).sort().join(',')
if (names !== 'main,sidebar.panellist') throw new Error('unexpected slots: ' + names)
const main = regs.find((r) => r.o.name === 'main')
const nav = regs.find((r) => r.o.name === 'sidebar.panellist')
if (main.o.key !== nav.o.id) throw new Error('main key must equal sidebar.panellist id')
if (!main.o.children || !main.o.children['conversation.session']) throw new Error('missing session child')
if (main.o.children['conversation.session'].scope !== 'session') throw new Error('session child must be session scope')
console.log('loader id  :', captured.id)
console.log('inject     :', JSON.stringify(captured.exports.inject))
console.log('slots      :', names, '| key =', main.o.key)
console.log('SMOKE_OK')

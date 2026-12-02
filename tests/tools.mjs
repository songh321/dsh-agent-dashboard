// Host 侧工具单测：用假的 subagents 服务跑通派活/查状态/取结果/停止。
// 任务板会落盘，这里把 DSH_HOME 指到临时目录，绝不碰用户真实数据。
import os from 'node:os'
import fs from 'node:fs'
import path from 'node:path'
const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'oad-test-'))
process.env.DSH_HOME = tmpHome

const { apply } = await import('../lib/index.js')

const registered = new Map()
const ctx = {
  get: (k) => (k === 'subagents' ? fake : undefined),
  effect: (fn) => { const d = fn(); return typeof d === 'function' ? d : () => {} },
  tools: {
    register(def) {
      if (registered.has(def.name)) throw new Error('duplicate tool ' + def.name)
      registered.set(def.name, def)
      return () => registered.delete(def.name)
    },
  },
}

let childSeq = 0
const started = []
const fake = {
  getProvider: (n) => (n === 'spawn' ? { name: 'spawn' } : undefined),
  // 真实语义：rootOf 返回该 agent 所在子代理树的根；子会话的根永远是 lead。
  rootOf: (agent) => ({ id: agent.id === 'lead-1' ? 'lead-1' : 'lead-1' }),
  startActivation: async (spec) => {
    childSeq += 1
    const childId = 'child-' + childSeq
    let settle
    const result = new Promise((resolve) => { settle = resolve })
    const activation = {
      childId,
      name: spec.name || 'agent-' + childSeq,
      result,
      dispose: async () => { settle({ output: [], stopReason: 'aborted' }) },
      __settle: settle,
    }
    started.push({ spec, activation })
    return activation
  },
  sendMessage: async () => 'msg-1',
}

apply(ctx)

const names = [...registered.keys()].sort()
const expected = ['leader_dispatch', 'leader_result', 'leader_send', 'leader_status', 'leader_stop']
if (JSON.stringify(names) !== JSON.stringify(expected)) throw new Error('tools mismatch: ' + names)

const lead = { id: 'lead-1' }
const dispatch = registered.get('leader_dispatch')
const out = await dispatch.execute({ name: 'impl-api', task: '把 API 改完' }, { agent: lead, signal: undefined })
if (out.state !== 'running') throw new Error('dispatch state: ' + out.state)
if (started.length !== 1) throw new Error('activation not started')
const spec = started[0].spec
if (spec.provider !== 'spawn') throw new Error('provider: ' + spec.provider)
if (spec.delivery !== 'caller') throw new Error('delivery must be caller, got ' + spec.delivery)
if (spec.prompt[0].text !== '把 API 改完') throw new Error('prompt not forwarded')
console.log('[dispatch]', out.taskId, out.name, out.sessionId)

// 状态
const status = registered.get('leader_status')
const s1 = await status.execute({}, {})
if (s1.tasks.length !== 1 || s1.running !== 1) throw new Error('status wrong: ' + JSON.stringify(s1))

// 非根会话派活必须被拒
let refused = false
try { await dispatch.execute({ name: 'nested', task: 'x' }, { agent: { id: 'child-1' }, signal: undefined }) }
catch (e) { refused = String(e.message).includes('只有主会话'); }
if (!refused) throw new Error('worker was allowed to dispatch')

// 并发上限
const capped = []
for (let i = 0; i < 10; i++) {
  try { await dispatch.execute({ name: 'w' + i, task: 't' }, { agent: lead, signal: undefined }) }
  catch (e) { capped.push(String(e.message)) }
}
if (capped.length === 0 || !capped[0].includes('并发已达上限')) throw new Error('concurrency cap not enforced: ' + capped)
console.log('[cap]', capped.length, 'rejected, first =', capped[0].slice(0, 40))

// 追加指令
const send = registered.get('leader_send')
const sent = await send.execute({ taskId: out.taskId, message: '再加个测试' }, { agent: lead })
if (!sent.delivered) throw new Error('send failed')

// 收结果：先结束第一个 worker
started[0].activation.__settle({ output: [{ type: 'text', text: '改完了，跑了 3 个测试' }], stopReason: 'completed' })
await new Promise((r) => setTimeout(r, 10))
const result = registered.get('leader_result')
const r1 = await result.execute({ taskId: out.taskId }, {})
if (r1.state !== 'done') throw new Error('state after settle: ' + r1.state)
if (!r1.summary.includes('改完了')) throw new Error('summary not captured: ' + r1.summary)
console.log('[result]', r1.state, '|', r1.summary)

// 停止
const stop = registered.get('leader_stop')
const stopped = await stop.execute({ taskId: 'w1' })
if (!stopped.stopped) throw new Error('stop failed')

console.log('TOOLS_OK')

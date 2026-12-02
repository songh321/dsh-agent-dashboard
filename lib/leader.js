// dsh-agent-dashboard · Leader 派活引擎（Host 侧）
// 设计目标（对应 m01182）：一个主会话接收用户指令，由它自己建立子会话分发任务。
// 与 Orca BOT 的差别：不 spawn 任何 CLI 控制台进程，全部走 DSH 内置 subagent + 内置模型。
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const MAX_WORKERS_DEFAULT = 6
const RESULT_TEXT_LIMIT = 8000

/** DSH 配置根：优先 DSH_HOME，其次 ~/.dsh */
export function dshHome() {
  const fromEnv = process.env.DSH_HOME
  if (typeof fromEnv === 'string' && fromEnv.length > 0) return fromEnv
  return path.join(os.homedir(), '.dsh')
}

function boardFile() {
  return path.join(dshHome(), 'agent-dashboard', 'leader-tasks.json')
}

/** 从 ContentBlock[] 里抽纯文本 */
export function blocksToText(blocks) {
  if (!Array.isArray(blocks)) return ''
  const parts = []
  for (const b of blocks) {
    if (b && b.type === 'text' && typeof b.text === 'string') parts.push(b.text)
  }
  return parts.join('\n')
}

function clip(text, limit = RESULT_TEXT_LIMIT) {
  const s = typeof text === 'string' ? text : ''
  return s.length <= limit ? s : s.slice(0, limit) + '\n…（已截断，共 ' + s.length + ' 字符）'
}

/** 任务板：内存为准，落盘做冷恢复 */
export function createBoard(options = {}) {
  const maxWorkers = Number.isInteger(options.maxWorkers) && options.maxWorkers > 0
    ? options.maxWorkers
    : MAX_WORKERS_DEFAULT
  /** @type {Map<string, any>} */
  const tasks = new Map()
  /** @type {Map<string, any>} taskId -> activation */
  const live = new Map()

  function load() {
    try {
      const raw = fs.readFileSync(boardFile(), 'utf8')
      const data = JSON.parse(raw)
      if (data && Array.isArray(data.tasks)) {
        for (const t of data.tasks) {
          if (t && typeof t.id === 'string') {
            tasks.set(t.id, { ...t, state: t.state === 'running' ? 'interrupted' : t.state })
          }
        }
      }
    } catch {
      /* 首次运行没有文件，忽略 */
    }
  }

  function save() {
    try {
      const file = boardFile()
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, JSON.stringify({ version: 1, tasks: [...tasks.values()] }, null, 2), 'utf8')
    } catch {
      /* 落盘失败不影响主流程 */
    }
  }

  function activeCount() {
    let n = 0
    for (const t of tasks.values()) if (t.state === 'running') n += 1
    return n
  }

  function createTask(fields) {
    const id = fields.id
    const task = {
      id,
      name: fields.name,
      label: fields.label,
      goal: fields.goal,
      cwd: fields.cwd ?? null,
      sessionId: null,
      state: 'pending',
      createdAt: Date.now(),
      startedAt: null,
      finishedAt: null,
      stopReason: null,
      summary: '',
      error: '',
      attempts: 0,
      tries: [],
    }
    tasks.set(id, task)
    save()
    return task
  }

  function update(id, patch) {
    const t = tasks.get(id)
    if (t === undefined) return undefined
    Object.assign(t, patch)
    save()
    return t
  }

  function snapshot(id) {
    const t = tasks.get(id)
    if (t === undefined) return undefined
    return {
      taskId: t.id,
      name: t.name,
      label: t.label,
      goal: t.goal,
      state: t.state,
      sessionId: t.sessionId,
      stopReason: t.stopReason,
      summary: t.summary,
      error: t.error,
      attempts: t.attempts,
      createdAt: t.createdAt,
      startedAt: t.startedAt,
      finishedAt: t.finishedAt,
    }
  }

  function list() {
    return [...tasks.values()]
      .sort((a, b) => a.createdAt - b.createdAt)
      .map(t => snapshot(t.id))
  }

  function register(id, activation) {
    live.set(id, activation)
  }

  function unregister(id) {
    live.delete(id)
  }

  function activationOf(id) {
    return live.get(id)
  }

  function clearFinished() {
    for (const t of [...tasks.values()]) {
      if (t.state !== 'running' && t.state !== 'pending') tasks.delete(t.id)
    }
    save()
  }

  load()

  return {
    maxWorkers,
    tasks,
    live,
    load,
    save,
    activeCount,
    createTask,
    update,
    snapshot,
    list,
    register,
    unregister,
    activationOf,
    clearFinished,
  }
}

/** 选一个可用的本地 subagent provider（spawn 优先，fork 兜底） */
export function pickProvider(subagents) {
  if (subagents === undefined || subagents === null) return undefined
  const candidates = ['spawn', 'fork', 'local', 'dsh', 'acp']
  for (const name of candidates) {
    try {
      const p = typeof subagents.getProvider === 'function' ? subagents.getProvider(name) : undefined
      if (p !== undefined && p !== null) return name
    } catch {
      /* 探测失败继续下一个 */
    }
  }
  return undefined
}

export { clip, RESULT_TEXT_LIMIT, MAX_WORKERS_DEFAULT }

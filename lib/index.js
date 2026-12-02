// dsh-agent-dashboard · Host 半边
// 给 Leader 会话提供「自己建立子会话派活」的模型可调用工具。
// 全程走 DSH 内置 subagent + 内置模型，不启动任何 CLI 控制台进程。
import { createBoard, pickProvider, blocksToText, clip } from './leader.js'

export const name = 'dsh-agent-dashboard'
export const inject = ['tools', 'subagents']

const T = (en, zh) => zh

const DESC_DISPATCH = T(
  'Create a worker sub-session and hand it one task. Returns immediately with a task id; the worker runs in the background and reports back.',
  '创建一个 worker 子会话并把一个任务交给它。立即返回任务 id；worker 在后台跑，完成后回报。',
)

function textOut(text) {
  return [{ type: 'text', text }]
}

function jsonSchema(props, required) {
  return { type: 'object', properties: props, required, additionalProperties: false }
}

export function apply(ctx) {
  const board = createBoard({})
  let seq = 0

  function nextTaskId() {
    seq += 1
    return 'task-' + Date.now().toString(36) + '-' + seq
  }

  function subagents() {
    return ctx.get('subagents')
  }

  function providerName() {
    const name = pickProvider(subagents())
    if (name === undefined) {
      throw new Error('没有可用的 subagent provider。请确认已挂载 @deepseek-ai/dsh-subagent 与至少一个本地 provider（如 spawn）。')
    }
    return name
  }

  async function dispatch(args, exec) {
    const parent = exec.agent
    if (parent === undefined) throw new Error('leader_dispatch 必须由某个会话调用。')
    // 只有树根（lead）能派活。worker 自己再派活会让并发失控，也让任务板失去「谁派的」语义。
    const runtime = subagents()
    if (typeof runtime.rootOf === 'function') {
      let root
      try { root = runtime.rootOf(parent) } catch { root = undefined }
      if (root !== undefined && root !== null && root.id !== parent.id) {
        throw new Error('只有主会话可以派活；worker（' + parent.id + '）请把需要协作的部分写进报告交回主会话。')
      }
    }
    const running = board.activeCount()
    if (running >= board.maxWorkers) {
      throw new Error('并发已达上限 ' + board.maxWorkers + '，先收一个结果或停一个任务再派。')
    }
    const taskId = nextTaskId()
    const provider = providerName()
    const task = board.createTask({
      id: taskId,
      name: args.name,
      label: args.label ?? args.name,
      goal: args.task,
      cwd: args.cwd ?? null,
    })
    board.update(taskId, { state: 'running', startedAt: Date.now(), attempts: 1 })

    let activation
    try {
      activation = await subagents().startActivation({
        provider,
        label: task.label,
        name: args.name,
        prompt: [{ type: 'text', text: args.task }],
        parent,
        signal: exec.signal,
        delivery: 'caller',
        ...(args.cwd === undefined ? {} : { cwd: args.cwd }),
      })
    } catch (error) {
      board.update(taskId, { state: 'failed', error: String(error && error.message || error), finishedAt: Date.now() })
      throw error
    }

    board.register(taskId, activation)
    board.update(taskId, { sessionId: activation.childId, name: activation.name })

    activation.result.then((result) => {
      board.unregister(taskId)
      board.update(taskId, {
        state: result.stopReason === 'completed' ? 'done' : 'failed',
        stopReason: result.stopReason,
        summary: clip(blocksToText(result.output)),
        error: result.diagnostic ?? '',
        finishedAt: Date.now(),
      })
    }, (error) => {
      board.unregister(taskId)
      board.update(taskId, {
        state: 'failed',
        error: String(error && error.message || error),
        finishedAt: Date.now(),
      })
    })

    return {
      taskId,
      name: activation.name,
      sessionId: activation.childId,
      provider,
      state: 'running',
      note: 'worker 已在后台启动。用 leader_status 查进度，用 leader_result 取结果。',
    }
  }

  ctx.tools.register({
    name: 'leader_dispatch',
    description: DESC_DISPATCH,
    parameters: jsonSchema({
      name: { type: 'string', description: 'worker 名字，1-32 位小写字母/数字/连字符，字母开头。例如 reviewer、impl-api。' },
      task: { type: 'string', description: '交给 worker 的完整任务说明：要改什么、不许碰什么、怎么验收、报告里要包含什么。' },
      label: { type: 'string', description: '任务短标签，显示在任务板上。省略用 name。' },
      cwd: { type: 'string', description: 'worker 的工作目录。省略则继承当前会话目录。' },
    }, ['name', 'task']),
    output: {
      schema: jsonSchema({
        taskId: { type: 'string' },
        name: { type: 'string' },
        sessionId: { type: 'string' },
        provider: { type: 'string' },
        state: { type: 'string' },
        note: { type: 'string' },
      }, ['taskId', 'name', 'state']),
      render: (_args, value) => textOut('已派活 ' + value.name + '（' + value.taskId + '），worker 在后台跑。'),
    },
    isConcurrencySafe: true,
    async execute(args, exec) {
      return await dispatch(args, exec)
    },
  })

  ctx.tools.register({
    name: 'leader_status',
    description: T('List the worker task board: state, session id, attempts, error.', '查看 worker 任务板：状态、会话 id、尝试次数、错误。'),
    parameters: jsonSchema({
      taskId: { type: 'string', description: '只看某个任务。省略则列全部。' },
    }, []),
    output: {
      schema: jsonSchema({
        tasks: { type: 'array', items: { type: 'object' } },
        running: { type: 'number' },
        limit: { type: 'number' },
      }, ['tasks']),
      render: (_a, v) => textOut('任务板：' + v.tasks.length + ' 条，运行中 ' + v.running + ' / 上限 ' + v.limit),
    },
    isConcurrencySafe: true,
    async execute(args) {
      const rows = args.taskId === undefined ? board.list() : [board.snapshot(args.taskId)].filter(Boolean)
      return { tasks: rows, running: board.activeCount(), limit: board.maxWorkers }
    },
  })

  ctx.tools.register({
    name: 'leader_send',
    description: T('Send a follow-up instruction to a running worker.', '给正在跑的 worker 追加一条指令。'),
    parameters: jsonSchema({
      taskId: { type: 'string', description: '任务 id 或 worker 名字。' },
      message: { type: 'string', description: '要追加的指令正文。' },
      steer: { type: 'boolean', description: 'true = 立刻打断当前步骤插入（steer）；省略 = 排到下一轮（queue）。' },
    }, ['taskId', 'message']),
    output: {
      schema: jsonSchema({ taskId: { type: 'string' }, delivered: { type: 'boolean' }, messageId: { type: 'string' } }, ['taskId', 'delivered']),
      render: (_a, v) => textOut(v.delivered ? '指令已送达 ' + v.taskId : '指令未送达 ' + v.taskId),
    },
    async execute(args, exec) {
      const task = resolveTask(board, args.taskId)
      if (task === undefined) throw new Error('找不到任务：' + args.taskId)
      const activation = board.activationOf(task.taskId)
      const parent = exec.agent
      if (parent === undefined) throw new Error('leader_send 必须由某个会话调用。')
      const targetId = activation === undefined ? task.sessionId : activation.childId
      if (targetId === null || targetId === undefined) throw new Error('该任务还没有会话 id，可能尚未启动完成。')
      const messageId = await subagents().sendMessage(
        parent,
        targetId,
        [{ type: 'text', text: args.message }],
        { delivery: args.steer === true ? 'steer' : 'queue' },
      )
      return { taskId: task.taskId, delivered: true, messageId: String(messageId) }
    },
  })

  ctx.tools.register({
    name: 'leader_result',
    description: T('Read a worker result, optionally waiting for it to finish.', '取 worker 的结果，可等待它跑完。'),
    parameters: jsonSchema({
      taskId: { type: 'string', description: '任务 id。' },
      wait: { type: 'boolean', description: 'true = 等到该 worker 结束再返回。' },
      timeoutSec: { type: 'number', description: '等待上限秒数，默认 300。' },
    }, ['taskId']),
    output: {
      schema: jsonSchema({
        taskId: { type: 'string' },
        state: { type: 'string' },
        stopReason: { type: 'string' },
        summary: { type: 'string' },
        error: { type: 'string' },
      }, ['taskId', 'state']),
      render: (_a, v) => textOut('[' + v.state + '] ' + v.taskId + '\n' + (v.summary || v.error || '')),
    },
    async execute(args, exec) {
      const task = resolveTask(board, args.taskId)
      if (task === undefined) throw new Error('找不到任务：' + args.taskId)
      if (args.wait === true && task.state === 'running') {
        const activation = board.activationOf(task.taskId)
        if (activation !== undefined) {
          const budget = (Number.isFinite(args.timeoutSec) ? args.timeoutSec : 300) * 1000
          let timer
          const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve('timeout'), budget) })
          const outcome = await Promise.race([activation.result.then(() => 'settled', () => 'settled'), timeout])
          clearTimeout(timer)
          if (outcome === 'timeout') {
            const current = board.snapshot(task.taskId)
            return { ...current, summary: '（等待超时，worker 仍在运行）' + (current.summary || '') }
          }
        }
      }
      const snap = board.snapshot(task.taskId)
      return {
        taskId: snap.taskId,
        state: snap.state,
        stopReason: snap.stopReason ?? '',
        summary: snap.summary ?? '',
        error: snap.error ?? '',
      }
    },
  })

  ctx.tools.register({
    name: 'leader_stop',
    description: T('Stop one running worker.', '停掉一个正在跑的 worker。'),
    parameters: jsonSchema({ taskId: { type: 'string', description: '任务 id 或 worker 名字。' } }, ['taskId']),
    output: {
      schema: jsonSchema({ taskId: { type: 'string' }, stopped: { type: 'boolean' } }, ['taskId', 'stopped']),
      render: (_a, v) => textOut('已停止 ' + v.taskId),
    },
    async execute(args) {
      const task = resolveTask(board, args.taskId)
      if (task === undefined) throw new Error('找不到任务：' + args.taskId)
      const activation = board.activationOf(task.taskId)
      if (activation === undefined) return { taskId: task.taskId, stopped: false }
      await activation.dispose()
      board.unregister(task.taskId)
      board.update(task.taskId, { state: 'stopped', finishedAt: Date.now() })
      return { taskId: task.taskId, stopped: true }
    },
  })

  ctx.effect(() => () => {
    for (const [, activation] of board.live) {
      try { activation.dispose() } catch { /* 卸载时忽略 */ }
    }
  }, 'dsh-agent-dashboard:dispose-workers')
}

function resolveTask(board, key) {
  const direct = board.snapshot(key)
  if (direct !== undefined) return direct
  for (const t of board.list()) {
    if (t.name === key || t.label === key) return t
  }
  return undefined
}

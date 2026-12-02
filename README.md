# dsh-agent-dashboard · 智能体仪表盘

在 DeepSeek Harness 里开两种协作形态：

- **指挥模式（Leader）**：一个主会话接收你的指令，由它自己拆活、派给多个子会话（worker），
  右侧任务板实时显示每个 worker 的状态与结果。你只跟主会话说话。
- **并排模式（Grid）**：多个内置模型会话并排放进一个窗口同时观察和对话，每个格子是真实 DSH 会话；
  右侧文件面板可浏览该会话工作区，并把文件**独占**到右侧栏或独立浮层打开。

对标 Orca 的 Agent Dashboard / BOT 指挥官，但**不启动 claude / codex 之类的控制台进程**：
全部走 DSH 自己的 `ctx.sessions`、`ctx.subagents` 与内置模型，Host 侧不 spawn 任何子进程。

## 安装

插件包是纯静态目录，解压后放进本地插件目录即可：

```
%USERPROFILE%\.dsh\local-plugins\dsh-agent-dashboard\
  package.json
  cordis.patch.yml
  lib\index.js       (Host 侧：5 个模型可调用工具 + 任务板)
  lib\leader.js      (任务板引擎)
  lib\client.js      (Web 客户端 UI)
  tests\             (离线自检脚本)
```

然后在 profile 里登记（**这一步需要你自己做，插件包不会自动改配置**）：

1. `%USERPROFILE%\.dsh\profiles\desktop\package.json` 的 `dependencies` 增加一行：

```json
"dsh-agent-dashboard": "link:C:/Users/34862/.dsh/local-plugins/dsh-agent-dashboard"
```

2. 同目录 `cordis.patch.yml` 追加一条：

```yaml
- id: agent-dashboard
  name: dsh-agent-dashboard
```

3. 重启 DSH（或重新加载 profile）。左侧栏出现「智能体仪表盘」入口。

## 指挥模式：主会话派活

顶栏切到 **指挥**，点「创建主会话」。这个主会话就是你的指挥官——你在它的对话框里下指令，
它通过下面 5 个工具自己建 worker、发指令、收结果。

| 工具 | 谁调 | 作用 |
|---|---|---|
| `leader_dispatch` | 主会话 | 派一个 worker：`{ name, task, label?, cwd? }`。name 是 worker 名（1–32 位小写字母/数字/连字符），task 是完整任务描述 |
| `leader_status` | 主会话 | 看任务板：`{ taskId? }`，返回全部任务或单个任务的快照 + 运行中数量 + 并发上限 |
| `leader_send` | 主会话 | 给运行中的 worker 追加指令：`{ taskId, message, steer? }`。`steer: true` 立即打断当前步骤，否则排队 |
| `leader_result` | 主会话 | 取结果：`{ taskId, wait?, timeoutSec? }`。`wait: true` 阻塞等它跑完（默认最多 300 秒） |
| `leader_stop` | 主会话 | 停掉一个 worker：`{ taskId }` |

**你为什么只需要跟主会话说话**：派活、等结果、汇总都由主会话自己编排。它会在回复里告诉你
「派了 3 个 worker，其中 2 个完成、1 个失败，失败原因是什么」。

### 任务板

右侧任务板显示所有 worker（会话列表里 `parentId === 主会话` 且 `origin === 'subagent'` 的行），
带运行状态圆点；点一行可以跳到并排模式看那个 worker 的完整对话。

任务板数据同时落盘在：

```
%USERPROFILE%\.dsh\agent-dashboard\leader-tasks.json
```

格式 `{ version: 1, tasks: [...] }`。DSH 重启后，上次还在 `running` 的任务会被标成 `interrupted`——
worker 进程已经没了，这个标记告诉你「它没跑完，需要重新派」。

### 两条硬约束（故意加的）

1. **只有主会话能派活**。worker 自己再调 `leader_dispatch` 会被拒：
   `只有主会话可以派活；worker（<id>）请把需要协作的部分写进报告交回主会话。`
   原因：允许递归派活会让并发失控，任务板也失去「谁派的」这个语义。
2. **并发上限 6 个 worker**。超了报 `并发已达上限 6，先收一个结果或停一个任务再派。`
   上限在 `lib/leader.js` 的 `MAX_WORKERS_DEFAULT`，改这个常量即可。

## 并排模式：多会话同屏

| 操作 | 说明 |
|---|---|
| 左侧栏「智能体仪表盘」 | 打开主面板 |
| **+ 新建会话** | 用 DSH 内置模型新建一个会话，立刻占一个格子 |
| **接入已有** | 从当前所有会话里挑一个接入格子 |
| **N 列** | 在 1 / 2 / 3 列之间循环 |
| 格子标题栏 **文件** | 右侧打开该会话的文件面板 |
| 文件行 **↡** | 把该文件在独立浮层打开（独占页） |
| 文件行点击 | 在右侧栏打开该文件 |
| 格子 **×** | 从仪表盘移除（会话本身不删除） |

界面状态（模式、接了哪些会话、几列、主会话 id）记在 `localStorage` 的 `dsh.agent-dashboard.v1`，刷新后自动恢复。

## 实现要点

- 面板注册两个槽位：`sidebar.panellist`（左侧栏入口，id `agent-dashboard`）与 `main`（主区页面，key 必须同 id）。
- `main` 声明了 `children: { 'conversation.session': { kind: 'single', scope: 'session' } }`，
  框架因此注入 `SessionProvider` 与 `renderSlot`；只要 children 里有非 root 作用域，两者都会到齐。
- 每个格子/主会话用 `renderFactorySlot('conversation.content', { variant, phase: 'active', hero: false }, { slots: { views: FixedChatView } })`
  渲染官方完整对话体（正文 + 输入框 + 附件）；格子用 `variant: 'embedded'`，主会话用 `'main'`。
  `views` 覆盖成固定 Chat，避免嵌在格子里还显示 View 切换条。
- 派活走 `ctx.subagents.startActivation({ provider: 'spawn', prompt, parent: exec.agent, delivery: 'caller', ... })`。
  `delivery: 'caller'` 表示结果只回给调用方、不额外发完成通知——主会话用 `leader_result` 主动收。
  provider 按 `spawn → fork → local → dsh → acp` 顺序探测 `subagents.getProvider()`。
- 会话来源：`sessions.create({})` 新建（Host 走默认 workspace 与默认模型），
  `sessions.retain(id, { source: 'agentDashboard' })` 接入，卸载时 `release()`。
- 文件面板走 `ctx.get('remote').workspaceFiles.list(sessionId, path)`；打开文件用
  `sidebarRight.openResource('dsh-resource://file/session/<sid>/<path>', { destination, preferNewPane })`。

## 自检

包内带三个离线脚本，不依赖 DSH 运行时：

```
node tests/smoke.mjs    # 槽位注册：main.key 必须等于 sidebar.panellist.id，且声明 session 作用域子槽位
node tests/render.mjs   # 渲染：空布局 / 两会话并排 / 指挥模式任务板
node tests/tools.mjs    # Host 工具：派活、状态、上限、非根拒绝、追加指令、收结果、停止
```

`tests/tools.mjs` 会把 `DSH_HOME` 指到临时目录，不碰你真实的 `leader-tasks.json`。

## 限制

- 只读文件面板：`workspaceFiles` 服务本身没有写操作。
- 格子内是 embedded 变体的对话体，某些仅在 main 变体出现的控件（宽度控制等）不会显示。
- 会话本身不受仪表盘管理：移除格子不等于结束会话。
- 主会话的编排质量取决于模型本身；工具只负责把「派活 / 收结果」变成可靠的原子操作。
- `interrupted` 任务不会自动重跑，需要主会话重新 `leader_dispatch`。

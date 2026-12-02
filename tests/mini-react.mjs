// 极简 React 运行时桩：支持 useState/useEffect/useMemo/useCallback，带重渲染循环
export function createRuntime() {
  let hooks = []
  let cursor = 0
  let effects = []
  let pending = false
  let current = null

  const api = {
    useState(init) {
      const arr = hooks
      const i = cursor++
      if (!(i in arr)) arr[i] = typeof init === 'function' ? init() : init
      const set = (v) => {
        const next = typeof v === 'function' ? v(arr[i]) : v
        if (next !== arr[i]) { arr[i] = next; pending = true }
      }
      return [arr[i], set]
    },
    useReducer(reducer, init) {
      const arr = hooks
      const i = cursor++
      if (!(i in arr)) arr[i] = init
      const dispatch = (action) => { arr[i] = reducer(arr[i], action); pending = true }
      return [arr[i], dispatch]
    },
    useEffect(fn, deps) {
      const arr = hooks
      const i = cursor++
      const prev = arr[i]
      const changed = !prev || !deps || deps.length !== prev.deps.length || deps.some((d, k) => d !== prev.deps[k])
      if (changed) { arr[i] = { deps: deps || [] }; effects.push(fn) }
    },
    useLayoutEffect(fn, deps) { api.useEffect(fn, deps) },
    useMemo(fn, deps) {
      const arr = hooks
      const i = cursor++
      const prev = arr[i]
      const changed = !prev || !deps || deps.length !== prev.deps.length || deps.some((d, k) => d !== prev.deps[k])
      if (changed) arr[i] = { deps: deps || [], value: fn() }
      return arr[i].value
    },
    useCallback(fn, deps) { return api.useMemo(() => fn, deps) },
    useRef(v) { const arr = hooks; const i = cursor++; if (!(i in arr)) arr[i] = { current: v }; return arr[i] },
    createElement: (type, props) => ({ type, props }),
  }

  // 每个函数组件实例有独立的 hook 槽：用 key 路径标识
  const store = new Map()

  function renderComponent(fn, props, path) {
    const saved = { hooks, cursor, effects }
    hooks = store.get(path) || []
    cursor = 0
    effects = []
    let out
    try { out = fn(props) } finally {
      store.set(path, hooks)
      const localEffects = effects
      hooks = saved.hooks; cursor = saved.cursor; effects = saved.effects
      for (const e of localEffects) queue.push(e)
      void localEffects
    }
    return out
  }

  const queue = []

  function walk(node, path, acc) {
    if (node === null || node === undefined || node === false) return acc
    if (typeof node !== 'object') { acc.text.push(String(node)); return acc }
    if (Array.isArray(node)) { node.forEach((n, i) => walk(n, path + '/' + i, acc)); return acc }
    const t = node.type
    const p = node.props || {}
    if (typeof t === 'function') {
      const name = t.name || 'Component'
      acc.tags.push(name)
      const rendered = renderComponent(t, p, path + ':' + name)
      walk(rendered, path + ':' + name, acc)
      return acc
    }
    acc.tags.push(String(t))
    if (p.children !== undefined) walk(p.children, path + '/c', acc)
    return acc
  }

  api.render = (element) => {
    for (let pass = 0; pass < 12; pass++) {
      pending = false
      queue.length = 0
      const acc = { tags: [], text: [] }
      walk(element, 'root', acc)
      // 执行本轮收集的 effect
      for (const e of queue) { const c = e(); if (typeof c === 'function') cleanup.push(c) }
      queue.length = 0
      if (!pending) return acc
    }
    const acc = { tags: [], text: [] }
    walk(element, 'root', acc)
    return acc
  }
  /** 清空所有组件实例的 hook 槽，用于在同一运行时里跑多个独立场景。 */
  api.reset = () => { store.clear(); cleanup.splice(0) }

  const cleanup = []
  api.dispose = () => { for (const c of cleanup.splice(0)) { try { c() } catch {} } }
  /** 异步渲染：每轮 effect 后让出微任务队列，使 Promise.then 里的 setState 生效。 */
  api.renderAsync = async (element) => {
    let acc = { tags: [], text: [] }
    for (let pass = 0; pass < 10; pass++) {
      pending = false
      queue.length = 0
      acc = { tags: [], text: [] }
      walk(element, 'root', acc)
      for (const e of queue) { const c = e(); if (typeof c === 'function') cleanup.push(c) }
      queue.length = 0
      await new Promise((r) => setTimeout(r, 0))
      if (!pending) return acc
    }
    return acc
  }
  return api
}
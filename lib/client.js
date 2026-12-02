
window.__ModuleLoader__.load({
  id: 'dsh-agent-dashboard',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });

    const react = require('react');
    const { jsx, jsxs, Fragment } = require('react/jsx-runtime');

    const PANEL_ID = 'agent-dashboard';
    const NS = 'agent-dashboard';
    const STORE_KEY = 'dsh.agent-dashboard.v1';
    const SOURCE = 'agentDashboard';
    const BS = String.fromCharCode(92);

    const zh = (() => {
      try { return String(navigator.language || '').toLowerCase().indexOf('zh') === 0; } catch { return true; }
    })();
    const tr = (a, b) => (zh ? a : b);
    const norm = (p) => String(p == null ? '' : p).split(BS).join('/');
    const stripDot = (p) => { const q = norm(p); return q.slice(0, 2) === './' ? q.slice(2) : q; };
    const baseName = (p) => { const q = norm(p); const i = q.lastIndexOf('/'); return i < 0 ? q : q.slice(i + 1); };


    const CSS = "\n.oad-root{display:flex;flex-direction:column;height:100%;min-height:0;font:inherit;color:inherit;background:transparent}\n.oad-bar{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid color-mix(in srgb,currentColor 12%,transparent);flex:0 0 auto}\n.oad-title{font-weight:600;font-size:13px}\n.oad-count{font-size:11px;opacity:.55}\n.oad-actions{margin-left:auto;display:flex;gap:6px;align-items:center}\n.oad-btn{appearance:none;border:1px solid color-mix(in srgb,currentColor 18%,transparent);background:color-mix(in srgb,currentColor 6%,transparent);color:inherit;font:inherit;font-size:11.5px;padding:4px 9px;border-radius:7px;cursor:pointer;white-space:nowrap}\n.oad-btn:hover{background:color-mix(in srgb,currentColor 13%,transparent)}\n.oad-btn[data-on=\"1\"]{background:color-mix(in srgb,currentColor 20%,transparent)}\n.oad-btn[data-primary=\"1\"]{border-color:transparent;background:#3b82f6;color:#fff}\n.oad-body{display:flex;flex:1 1 auto;min-height:0;position:relative}\n.oad-grid{display:grid;gap:10px;padding:10px;flex:1 1 auto;min-height:0;align-content:stretch;overflow:auto}\n.oad-cell{display:flex;flex-direction:column;min-height:0;min-width:0;border:1px solid color-mix(in srgb,currentColor 14%,transparent);border-radius:10px;overflow:hidden;background:color-mix(in srgb,currentColor 3%,transparent)}\n.oad-cell[data-focus=\"1\"]{border-color:color-mix(in srgb,#3b82f6 60%,transparent)}\n.oad-cell-head{display:flex;align-items:center;gap:6px;padding:5px 8px;border-bottom:1px solid color-mix(in srgb,currentColor 10%,transparent);flex:0 0 auto;min-width:0}\n.oad-dot{width:6px;height:6px;border-radius:50%;background:color-mix(in srgb,currentColor 30%,transparent);flex:0 0 auto}\n.oad-dot[data-running=\"1\"]{background:#22c55e}\n.oad-cell-title{font-size:11.5px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1 1 auto;min-width:0}\n.oad-cell-body{flex:1 1 auto;min-height:0;overflow:auto;position:relative}\n.oad-empty{display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;height:100%;opacity:.7;font-size:12.5px}\n.oad-files{width:290px;flex:0 0 290px;border-left:1px solid color-mix(in srgb,currentColor 12%,transparent);display:flex;flex-direction:column;min-height:0}\n.oad-files-head{display:flex;align-items:center;gap:6px;padding:7px 9px;border-bottom:1px solid color-mix(in srgb,currentColor 10%,transparent);font-size:11.5px}\n.oad-crumb{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.7;font-family:ui-monospace,monospace;font-size:10.5px}\n.oad-list{flex:1 1 auto;overflow:auto;padding:4px}\n.oad-row{display:flex;align-items:center;gap:6px;padding:3px 6px;border-radius:6px;cursor:pointer;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.oad-row:hover{background:color-mix(in srgb,currentColor 9%,transparent)}\n.oad-row[data-dir=\"1\"]{font-weight:500}\n.oad-row-icon{opacity:.6;flex:0 0 auto;width:12px;text-align:center}\n.oad-picker{position:absolute;z-index:20;top:44px;left:12px;right:12px;max-height:60%;overflow:auto;border:1px solid color-mix(in srgb,currentColor 18%,transparent);border-radius:10px;background:Canvas;color:CanvasText;box-shadow:0 10px 30px rgba(0,0,0,.28);padding:6px}\n.oad-picker-row{display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:7px;cursor:pointer;font-size:12px}\n.oad-row-name{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.oad-row-open{appearance:none;border:0;background:transparent;color:inherit;opacity:0;cursor:pointer;font-size:11px;padding:0 3px;border-radius:4px;flex:0 0 auto}.oad-row:hover .oad-row-open{opacity:.6}.oad-row-open:hover{opacity:1;background:color-mix(in srgb,currentColor 14%,transparent)}.oad-picker-row:hover{background:color-mix(in srgb,currentColor 10%,transparent)}\n"


    const CSS2 = '.oad-modes{display:flex;gap:2px;padding:2px;border-radius:8px;background:color-mix(in srgb,currentColor 8%,transparent)}.oad-mode{appearance:none;border:0;background:transparent;color:inherit;font:inherit;font-size:11.5px;padding:3px 9px;border-radius:6px;cursor:pointer;opacity:.7}.oad-mode[data-on="1"]{background:color-mix(in srgb,currentColor 16%,transparent);opacity:1}.oad-leader{display:flex;flex:1 1 auto;min-height:0}.oad-leader-main{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;min-height:0;position:relative}.oad-board{width:300px;flex:0 0 300px;border-left:1px solid color-mix(in srgb,currentColor 12%,transparent);display:flex;flex-direction:column;min-height:0}.oad-board-head{display:flex;align-items:center;gap:6px;padding:7px 10px;border-bottom:1px solid color-mix(in srgb,currentColor 10%,transparent);font-size:11.5px}.oad-board-title{font-weight:600}.oad-board-list{flex:1 1 auto;overflow:auto;padding:5px}.oad-task{display:flex;align-items:center;gap:7px;padding:6px 8px;border-radius:8px;cursor:pointer;min-width:0}.oad-task:hover{background:color-mix(in srgb,currentColor 9%,transparent)}.oad-task-name{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}.oad-task-meta{font-size:10.5px;opacity:.5;flex:0 0 auto}.oad-board-empty{padding:14px 10px;font-size:11.5px;opacity:.6;line-height:1.6}';

    function ensureCss() {
      try {
        if (document.getElementById('oad-style')) return;
        const el = document.createElement('style');
        el.id = 'oad-style';
        el.textContent = CSS + CSS2;
        document.head.appendChild(el);
      } catch (e) { /* ignore */ }
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORE_KEY);
        if (!raw) return { cells: [], cols: 2, mode: 'grid', leader: null };
        const v = JSON.parse(raw);
        const cells = Array.isArray(v.cells) ? v.cells.filter((c) => c && c.sessionId) : [];
        return { cells, cols: v.cols || 2, mode: v.mode === 'leader' ? 'leader' : 'grid', leader: v.leader || null };
      } catch (e) { return { cells: [], cols: 2, mode: 'grid', leader: null }; }
    }
    function saveState(s) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
    }

    function makeApi(ctx) {
      const sessions = ctx.sessions;
      const sidebarRight = ctx.sidebarRight;

      const remoteFiles = () => {
        const remote = ctx.get('remote');
        if (!remote) return undefined;
        return remote.workspaceFiles;
      };

      return {
        retain(sessionId) { return sessions.retain(sessionId, { source: SOURCE }); },
        createSession() { return sessions.create({}); },
        listState() { try { return sessions.list.getSnapshot(); } catch (e) { return { ids: [], byId: {} }; } },
        listDir(sessionId, path) {
          const files = remoteFiles();
          if (!files || !files.list) return Promise.resolve({ entries: [], path, error: 'workspace files unavailable' });
          return files.list(sessionId, path).then((r) => {
            const v = r && r.ok === false ? undefined : (r && r.value !== undefined ? r.value : r);
            if (!v) return { entries: [], path, error: String((r && r.error && r.error.message) || 'list failed') };
            return { path: v.path || path, entries: Array.isArray(v.entries) ? v.entries : [], truncated: !!v.truncated };
          }, (e) => ({ entries: [], path, error: String((e && e.message) || e) }));
        },
        openFile(sessionId, path, opts) {
          const address = 'dsh-resource://file/session/' + sessionId + '/' + stripDot(path);
          const destination = (opts && opts.destination) || 'sidebar';
          const options = destination === 'sidebar' ? { destination: 'sidebar', preferNewPane: true } : { destination };
          try { sidebarRight.openResource(address, options); return address; } catch (e) { return String((e && e.message) || e); }
        },
      };
    }


    function DashboardIcon(props) {
      const size = (props && props.size) || 16;
      return jsx('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true',
        children: jsxs(Fragment, { children: [
          jsx('rect', { x: 1.6, y: 2.2, width: 5.2, height: 11.6, rx: 1.3 }),
          jsx('rect', { x: 9.2, y: 2.2, width: 5.2, height: 5.2, rx: 1.3 }),
          jsx('rect', { x: 9.2, y: 8.6, width: 5.2, height: 5.2, rx: 1.3 }),
        ] }),
      });
    }

    function FilePane(props) {
      const dash = props.dash;
      const sessionId = props.sessionId;
      const onClose = props.onClose;
      const state = react.useState({ path: '.', listing: { entries: [], path: '.' }, busy: true });
      const view = state[0];
      const setView = state[1];

      react.useEffect(() => {
        let alive = true;
        setView((prev) => ({ path: prev.path, listing: prev.listing, busy: true }));
        dash.listDir(sessionId, view.path).then((r) => {
          if (alive) setView({ path: view.path, listing: r, busy: false });
        });
        return () => { alive = false; };
      }, [dash, sessionId, view.path]);

      const goUp = () => {
        const segs = stripDot(view.path).split('/').filter(Boolean);
        segs.pop();
        setView((prev) => ({ path: segs.length ? segs.join('/') : '.', listing: prev.listing, busy: true }));
      };

      const entries = (view.listing.entries || []).slice().sort((a, b) => {
        const da = a.kind === 'directory' || a.type === 'directory' ? 0 : 1;
        const db = b.kind === 'directory' || b.type === 'directory' ? 0 : 1;
        if (da !== db) return da - db;
        return String(a.name || '').localeCompare(String(b.name || ''));
      });

      const rows = entries.map((e, i) => {
        const name = e.name || baseName(e.path || '');
        const isDir = e.kind === 'directory' || e.type === 'directory' || e.isDirectory === true;
        const rel = stripDot(e.path || (view.path === '.' ? name : stripDot(view.path) + '/' + name));
        return jsxs('div', {
          className: 'oad-row',
          'data-dir': isDir ? '1' : '0',
          title: rel,
          onClick: () => {
            if (isDir) setView((prev) => ({ path: rel, listing: prev.listing, busy: true }));
            else dash.openFile(sessionId, rel, { destination: 'sidebar' });
          },
          children: [
            jsx('span', { className: 'oad-row-icon', children: isDir ? '\u25B8' : '\u00B7' }),
            jsx('span', { className: 'oad-row-name', children: name }),
            isDir ? null : jsx('button', {
              className: 'oad-row-open',
              title: tr('在独立浮层打开', 'Open in a floating pane'),
              onClick: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); dash.openFile(sessionId, rel, { destination: 'float' }); },
              children: '\u2921',
            }),
          ],
        }, String(i) + ':' + rel);
      });

      return jsxs('aside', { className: 'oad-files', children: [
        jsxs('div', { className: 'oad-files-head', children: [
          jsx('button', { className: 'oad-btn', onClick: goUp, title: tr('上一级', 'Up'), children: '↑' }),
          jsx('span', { className: 'oad-crumb', title: view.listing.path || view.path, children: view.listing.path || view.path }),
          jsx('button', { className: 'oad-btn', onClick: onClose, title: tr('关闭', 'Close'), children: '×' }),
        ] }),
        jsx('div', { className: 'oad-list', children:
          view.busy && rows.length === 0
            ? jsx('div', { className: 'oad-row', children: tr('加载中…', 'Loading…') })
            : rows.length === 0
              ? jsx('div', { className: 'oad-row', children: view.listing.error ? String(view.listing.error) : tr('空目录', 'Empty') })
              : rows }),
      ] });
    }


    /** 固定 Chat 视图：嵌进仪表盘格子时不显示 View 切换条。 */
    function FixedChatView(props) {
      return props.renderSlot('conversation.session', { view: 'chat' });
    }

    function SessionCell(props) {
      const cell = props.cell;
      const dash = props.dash;
      const renderSlot = props.renderSlot;
      const renderFactorySlot = props.renderFactorySlot;
      const SessionProvider = props.SessionProvider;
      const useSessions = props.useSessions;
      const state = react.useState({ ref: null, error: null });
      const view = state[0];
      const setView = state[1];

      react.useEffect(() => {
        let alive = true;
        let reference;
        try {
          reference = dash.retain(cell.sessionId);
        } catch (e) {
          setView({ ref: null, error: String((e && e.message) || e) });
          return undefined;
        }
        reference.ready.then(
          () => { if (alive) setView({ ref: reference, error: null }); },
          (e) => { if (alive) setView({ ref: null, error: String((e && e.message) || e) }); },
        );
        return () => { alive = false; try { reference.release(); } catch (e) { /* ignore */ } };
      }, [dash, cell.sessionId]);

      const title = useSessions((s) => {
        const row = s && s.byId ? s.byId[cell.sessionId] : undefined;
        return (row && (row.title || row.name)) || String(cell.sessionId).slice(0, 8);
      });
      const running = useSessions((s) => {
        const row = s && s.byId ? s.byId[cell.sessionId] : undefined;
        return !!(row && row.running);
      });

      // 优先走官方 conversation.content 工厂：一次拿到对话正文 + 输入框 + 附件等完整能力。
      const body = () => {
        if (typeof renderFactorySlot === 'function') {
          return renderFactorySlot('conversation.content',
            { variant: 'embedded', phase: 'active', hero: false },
            { slots: { views: FixedChatView } });
        }
        return renderSlot('conversation.session', {});
      };

      return jsxs('section', {
        className: 'oad-cell',
        'data-focus': props.focused ? '1' : '0',
        onMouseDown: props.onFocus,
        children: [
          jsxs('header', { className: 'oad-cell-head', children: [
            jsx('span', { className: 'oad-dot', 'data-running': running ? '1' : '0' }),
            jsx('span', { className: 'oad-cell-title', title: title, children: title }),
            jsx('button', { className: 'oad-btn', onClick: props.onOpenFiles, title: tr('文件', 'Files'), children: tr('文件', 'Files') }),
            jsx('button', { className: 'oad-btn', onClick: props.onClose, title: tr('关闭', 'Close'), children: '×' }),
          ] }),
          jsx('div', { className: 'oad-cell-body', children:
            view.error
              ? jsx('div', { className: 'oad-empty', children: view.error })
              : view.ref
                ? jsx(SessionProvider, { session: view.ref, children: body() })
                : jsx('div', { className: 'oad-empty', children: tr('正在接入会话…', 'Attaching…') }) }),
        ],
      });
    }


    function DashboardPanel(props) {
      const dash = props.dash;
      const renderSlot = props.renderSlot;
      const renderFactorySlot = props.renderFactorySlot;
      const SessionProvider = props.SessionProvider;
      const useSessions = props.useSessions;

      const boot = react.useMemo(loadState, []);
      const modeState = react.useState(boot.mode === 'leader' ? 'leader' : 'grid');
      const mode = modeState[0];
      const setMode = modeState[1];
      const leaderState = react.useState(boot.leader || null);
      const leaderId = leaderState[0];
      const setLeaderId = leaderState[1];
      const cellsState = react.useState(boot.cells.map((c, i) => ({ key: 'c' + i + '-' + c.sessionId, sessionId: c.sessionId })));
      const cells = cellsState[0];
      const setCells = cellsState[1];
      const colsState = react.useState(boot.cols || 2);
      const cols = colsState[0];
      const setCols = colsState[1];
      const focusState = react.useState(cells.length ? cells[0].key : null);
      const focused = focusState[0];
      const setFocused = focusState[1];
      const filesState = react.useState(null);
      const filesFor = filesState[0];
      const setFilesFor = filesState[1];
      const pickerState = react.useState(false);
      const picker = pickerState[0];
      const setPicker = pickerState[1];
      const busyState = react.useState(false);
      const busy = busyState[0];
      const setBusy = busyState[1];

      react.useEffect(() => { ensureCss(); }, []);
      react.useEffect(() => {
        saveState({ cells: cells.map((c) => ({ sessionId: c.sessionId })), cols, mode, leader: leaderId });
      }, [cells, cols, mode, leaderId]);

      const addSession = react.useCallback(() => {
        if (busy) return;
        setBusy(true);
        dash.createSession().then((id) => {
          setCells((prev) => prev.concat([{ key: 'c-' + id, sessionId: id }]));
          setFocused('c-' + id);
        }, (e) => {
          console.warn('[agent-dashboard] create session failed', e);
        }).then(() => setBusy(false));
      }, [busy, dash]);

      const attach = react.useCallback((sessionId) => {
        setCells((prev) => prev.some((c) => c.sessionId === sessionId)
          ? prev
          : prev.concat([{ key: 'c-' + sessionId + '-' + Date.now(), sessionId }]));
        setPicker(false);
      }, []);

      const closeCell = react.useCallback((key) => {
        setCells((prev) => prev.filter((c) => c.key !== key));
        setFocused((f) => (f === key ? null : f));
      }, []);

      const createLeader = react.useCallback(() => {
        if (busy) return;
        setBusy(true);
        dash.createSession().then((id) => {
          setLeaderId(id);
          setMode('leader');
        }, (e) => {
          console.warn('[agent-dashboard] create leader failed', e);
        }).then(() => setBusy(false));
      }, [busy, dash]);

      const openWorker = react.useCallback((sessionId) => {
        setCells((prev) => prev.some((c) => c.sessionId === sessionId)
          ? prev
          : prev.concat([{ key: 'w-' + sessionId, sessionId }]));
        setFocused('w-' + sessionId);
        setMode('grid');
      }, []);

      const allIds = useSessions((s) => (s && Array.isArray(s.ids) ? s.ids : []));
      const byId = useSessions((s) => (s && s.byId ? s.byId : {}));
      const focusedCell = cells.filter((c) => c.key === focused)[0] || cells[0];

      const pickerRows = allIds.map((id) => jsx('div', {
        className: 'oad-picker-row',
        onClick: () => attach(id),
        children: (byId[id] && (byId[id].title || byId[id].name)) || String(id).slice(0, 8),
      }, String(id)));

      const gridChildren = cells.length === 0
        ? jsxs('div', { className: 'oad-empty', children: [
            jsx('div', { children: tr('还没有接入会话', 'No sessions attached') }),
            jsx('button', { className: 'oad-btn', 'data-primary': '1', onClick: addSession, children: tr('新建一个内置模型会话', 'Create a built-in model session') }),
          ] })
        : cells.map((cell) => jsx(SessionCell, {
            cell,
            dash,
            renderSlot,
            renderFactorySlot,
            SessionProvider,
            useSessions,
            focused: focusedCell && focusedCell.key === cell.key,
            onFocus: () => setFocused(cell.key),
            onClose: () => closeCell(cell.key),
            onOpenFiles: () => setFilesFor(cell.sessionId),
          }, cell.key));

      return jsxs('div', { className: 'oad-root', children: [
        jsxs('header', { className: 'oad-bar', children: [
          jsx('span', { className: 'oad-title', children: tr('智能体仪表盘', 'Agent Dashboard') }),
          jsx('span', { className: 'oad-count', children: cells.length + tr(' 个会话', ' sessions') }),
          jsxs('div', { className: 'oad-actions', children: [
            jsxs('div', { className: 'oad-modes', children: [
              jsx('button', { className: 'oad-mode', 'data-on': mode === 'leader' ? '1' : '0', onClick: () => setMode('leader'), title: tr('一个主会话下指令，它自己派活', 'One leader session delegates'), children: tr('指挥', 'Lead') }),
              jsx('button', { className: 'oad-mode', 'data-on': mode === 'grid' ? '1' : '0', onClick: () => setMode('grid'), title: tr('并排看多个会话', 'Watch sessions side by side'), children: tr('并排', 'Grid') }),
            ] }),
            mode === 'grid'
              ? jsxs(Fragment, { children: [
                  jsx('button', { className: 'oad-btn', 'data-primary': '1', onClick: addSession, disabled: busy, children: busy ? tr('新建中…', 'Creating…') : tr('+ 新建会话', '+ New session') }),
                  jsx('button', { className: 'oad-btn', 'data-on': picker ? '1' : '0', onClick: () => setPicker((v) => !v), children: tr('接入已有', 'Attach') }),
                  jsx('button', { className: 'oad-btn', onClick: () => setCols((c) => (c >= 3 ? 1 : c + 1)), title: tr('列数', 'Columns'), children: cols + tr(' 列', ' col') }),
                  jsx('button', { className: 'oad-btn', 'data-on': filesFor ? '1' : '0', onClick: () => setFilesFor((v) => (v ? null : (focusedCell && focusedCell.sessionId) || null)), children: tr('文件', 'Files') }),
                ] })
              : null,
          ] }),
        ] }),
        mode === 'leader'
          ? jsx(LeaderPane, { dash, renderSlot, renderFactorySlot, SessionProvider, useSessions, leaderId, onCreate: createLeader, onOpenWorker: openWorker, busy })
          : jsxs('div', { className: 'oad-body', children: [
          jsx('div', {
            className: 'oad-grid',
            style: { gridTemplateColumns: 'repeat(' + Math.max(1, Math.min(cols, 3)) + ',minmax(0,1fr))' },
            children: gridChildren,
          }),
          picker
            ? jsxs('div', { className: 'oad-picker', children: [
                jsx('div', { className: 'oad-picker-row', style: { opacity: 0.6, cursor: 'default' }, children: tr('选择一个已有会话接入仪表盘', 'Pick a session to attach') }),
                allIds.length === 0 ? jsx('div', { className: 'oad-picker-row', children: tr('暂无会话', 'No sessions') }) : pickerRows,
              ] })
            : null,
          filesFor ? jsx(FilePane, { dash, sessionId: filesFor, onClose: () => setFilesFor(null) }) : null,
        ] }),
      ] });
    }


    /** 指挥模式：左边主会话，右边任务板。任务板直接读会话列表里的 subagent 行。 */
    function LeaderPane(props) {
      const dash = props.dash;
      const renderSlot = props.renderSlot;
      const renderFactorySlot = props.renderFactorySlot;
      const SessionProvider = props.SessionProvider;
      const useSessions = props.useSessions;
      const leaderId = props.leaderId;
      const onOpenWorker = props.onOpenWorker;
      const onCreate = props.onCreate;
      const busy = props.busy;

      const state = react.useState({ ref: null, error: null });
      const view = state[0];
      const setView = state[1];

      react.useEffect(() => {
        if (!leaderId) return undefined;
        let alive = true;
        let reference;
        try { reference = dash.retain(leaderId); }
        catch (e) { setView({ ref: null, error: String((e && e.message) || e) }); return undefined; }
        reference.ready.then(
          () => { if (alive) setView({ ref: reference, error: null }); },
          (e) => { if (alive) setView({ ref: null, error: String((e && e.message) || e) }); },
        );
        return () => { alive = false; try { reference.release(); } catch (e) { /* ignore */ } };
      }, [dash, leaderId]);

      const byId = useSessions((s) => (s && s.byId ? s.byId : {}));
      const workers = Object.keys(byId)
        .map((k) => byId[k])
        .filter((r) => r && r.parentId === leaderId && r.origin === 'subagent')
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

      const body = () => {
        if (typeof renderFactorySlot === 'function') {
          return renderFactorySlot('conversation.content',
            { variant: 'main', phase: 'active', hero: false },
            { slots: { views: FixedChatView } });
        }
        return renderSlot('conversation.session', {});
      };

      const main = !leaderId
        ? jsxs('div', { className: 'oad-empty', children: [
            jsx('div', { children: tr('还没有主会话', 'No leader session yet') }),
            jsx('div', {
              style: { fontSize: '11.5px', opacity: 0.6, maxWidth: '360px', textAlign: 'center', lineHeight: 1.7 },
              children: tr('主会话是你下指令的地方。它带着 leader_dispatch / leader_status / leader_result 这几个工具，会自己创建 worker 子会话去干活。',
                'The leader is where you give orders. Holding leader_dispatch / leader_status / leader_result, it creates worker sub-sessions on its own.'),
            }),
            jsx('button', {
              className: 'oad-btn', 'data-primary': '1', disabled: busy, onClick: onCreate,
              children: busy ? tr('创建中…', 'Creating…') : tr('创建主会话', 'Create leader'),
            }),
          ] })
        : view.error
          ? jsx('div', { className: 'oad-empty', children: view.error })
          : view.ref
            ? jsx(SessionProvider, { session: view.ref, children: body() })
            : jsx('div', { className: 'oad-empty', children: tr('正在接入主会话…', 'Attaching leader…') });

      const rows = workers.map((w) => jsxs('div', {
        className: 'oad-task',
        title: w.displayTitle || w.id,
        onClick: () => onOpenWorker(w.id),
        children: [
          jsx('span', { className: 'oad-dot', 'data-running': w.running ? '1' : '0' }),
          jsx('span', { className: 'oad-task-name', children: w.displayTitle || String(w.id).slice(0, 8) }),
          jsx('span', { className: 'oad-task-meta', children: w.running ? tr('跑', 'run') : tr('闲', 'idle') }),
        ],
      }, String(w.id)));

      return jsxs('div', { className: 'oad-leader', children: [
        jsx('div', { className: 'oad-leader-main', children: main }),
        jsxs('aside', { className: 'oad-board', children: [
          jsxs('div', { className: 'oad-board-head', children: [
            jsx('span', { className: 'oad-board-title', children: tr('任务板', 'Task board') }),
            jsx('span', { className: 'oad-count', children: workers.length + tr(' 个 worker', ' workers') }),
          ] }),
          jsx('div', { className: 'oad-board-list', children:
            workers.length === 0
              ? jsx('div', { className: 'oad-board-empty', children: tr('还没有 worker。在左边跟主会话说要做什么，它会自己派活。', 'No workers yet. Tell the leader what to do; it delegates by itself.') })
              : rows }),
        ] }),
      ] });
    }


    function apply(ctx) {
      ensureCss();
      const dash = makeApi(ctx);

      ctx.effect(() => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 4,
        label: () => tr('智能体仪表盘', 'Agent Dashboard'),
      }, DashboardIcon), 'agent-dashboard: sidebar entry');

      ctx.effect(() => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        children: {
          'conversation.session': { kind: 'single', scope: 'session' },
        },
        inject: () => ({ dash }),
      }, DashboardPanel), 'agent-dashboard: main panel');
    }

    exports.name = 'dsh-agent-dashboard';
    exports.apply = apply;
    exports.inject = ['sessions', 'slots', 'sidebarRight'];
    return module.exports;
  },
});

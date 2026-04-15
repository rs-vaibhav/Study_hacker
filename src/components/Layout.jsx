import { useApp } from '../contexts/AppContext';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: '📊' },
  { key: 'deadlines', label: 'Deadlines', icon: '📅' },
  { key: 'tasks', label: 'Tasks', icon: '✅' },
  { key: 'planner', label: 'AI Planner', icon: '🧠' },
  { key: 'focus', label: 'Focus', icon: '🎯' },
  { key: 'panic', label: 'Panic Mode', icon: '🚨' },
  { key: 'report', label: 'Report', icon: '📈' },
];

export function Topbar({ page, setPage, onOpenSettings }) {
  return (
    <header className="topbar glass">
      <div className="brand">
        <div className="brand-icon">D0</div>
        <h1>DeadlineZero</h1>
      </div>
      <div className="topbar-actions">
        <button className="btn btn-primary btn-sm" onClick={() => setPage('tasks')}>
          ＋ New Task
        </button>
        <button className="btn-icon" onClick={onOpenSettings} title="Settings">
          ⚙️
        </button>
      </div>
    </header>
  );
}

export function Sidebar({ page, setPage }) {
  const { state } = useApp();
  const hasKey = Boolean(state.user.apiKey);

  return (
    <aside className="sidebar glass">
      <nav className="nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            className={`nav-btn ${page === item.key ? 'active' : ''}`}
            onClick={() => setPage(item.key)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="row" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <span style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: hasKey ? 'var(--success)' : 'var(--text-muted)',
            boxShadow: hasKey ? '0 0 8px var(--success-glow)' : 'none',
            display: 'inline-block',
          }} />
          {hasKey ? 'AI Connected' : 'AI Offline'}
        </div>
      </div>
    </aside>
  );
}
